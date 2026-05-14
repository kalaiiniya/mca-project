import json
import os
import shutil
import tempfile
from collections import Counter
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Optional

from fastapi import Depends, FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.ats_scorer import score_ats
from app.database import (
    Analysis,
    create_tables,
    get_db,
    row_to_dict,
    save_analysis,
)
from app.email_sender import send_report_email
from app.gap_analyzer import GapAnalyzer
from app.jd_matcher import JDMatcher
from app.nlp_processor import NLPProcessor
from app.parser import parse_resume
from app.question_generator import generate_questions
from app.recommender import Recommender
from app.skill_extractor import SkillExtractor
from app.scraper import scrape_job_description

DATA_DIR = Path(__file__).parent / "data"

# Singletons populated at startup
nlp_processor: NLPProcessor | None = None
skill_extractor: SkillExtractor | None = None
gap_analyzer: GapAnalyzer | None = None
recommender: Recommender | None = None
jd_matcher: JDMatcher | None = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global nlp_processor, skill_extractor, gap_analyzer, recommender, jd_matcher

    create_tables()
    print("[Startup] Database tables ready.")

    with open(DATA_DIR / "skills_db.json") as f:
        skills_db = json.load(f)
    with open(DATA_DIR / "job_roles.json") as f:
        job_roles = json.load(f)
    with open(DATA_DIR / "learning_resources.json") as f:
        learning_resources = json.load(f)

    print("[Startup] Initialising NLP components...")
    nlp_processor = NLPProcessor()
    skill_extractor = SkillExtractor(skills_db, nlp_processor=nlp_processor)
    gap_analyzer = GapAnalyzer(job_roles)
    recommender = Recommender(learning_resources)
    jd_matcher = JDMatcher(skill_extractor)
    print("[Startup] All components ready.")
    yield


app = FastAPI(title="Resume Analyzer API", version="2.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Health ─────────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "version": "2.0.0"}


# ── Roles ──────────────────────────────────────────────────────────────────────
@app.get("/roles")
def get_roles():
    with open(DATA_DIR / "job_roles.json") as f:
        job_roles = json.load(f)
    return {"roles": list(job_roles.keys())}


# ── Analyze ────────────────────────────────────────────────────────────────────
@app.post("/analyze")
async def analyze_resume(
    file: UploadFile = File(...),
    role: str = Form(...),
    jd_text: str = Form(""),
    db: Session = Depends(get_db),
):
    filename = (file.filename or "").lower()
    if not (filename.endswith(".pdf") or filename.endswith(".docx")):
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported.")

    suffix = ".pdf" if filename.endswith(".pdf") else ".docx"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = tmp.name

    try:
        raw_text = parse_resume(tmp_path)
        if not raw_text.strip():
            raise HTTPException(status_code=422, detail="Could not extract text from file.")

        # ── Core skill analysis ────────────────────────────────────────────────
        extracted_skills = skill_extractor.extract(raw_text)
        gap_result = gap_analyzer.analyze(extracted_skills, role)
        learning_path = recommender.recommend(gap_result["missing_skills"])

        # ── ATS scoring ────────────────────────────────────────────────────────
        ats_result = score_ats(
            raw_text=raw_text,
            matched_skills=gap_result["matched_skills"],
            total_required=gap_result["total_required"],
        )

        # ── Interview questions ────────────────────────────────────────────────
        interview_questions = generate_questions(gap_result["missing_skills"], max_per_skill=2)

        result = {
            "role":                role,
            "extracted_skills":    extracted_skills,
            "matched_skills":      gap_result["matched_skills"],
            "missing_skills":      gap_result["missing_skills"],
            "resume_score":        gap_result["score"],
            "total_required":      gap_result["total_required"],
            "learning_path":       learning_path,
            "interview_questions": interview_questions,
            # ATS
            "ats_score":           ats_result["ats_score"],
            "ats_grade":           ats_result["ats_grade"],
            "ats_feedback":        ats_result["ats_feedback"],
            "ats_breakdown":       ats_result["ats_breakdown"],
        }

        # ── JD matching (optional) ─────────────────────────────────────────────
        if jd_text and jd_text.strip():
            jd_result = jd_matcher.match(jd_text, extracted_skills)
            result.update({
                "jd_skills":      jd_result["jd_skills"],
                "jd_matched":     jd_result["jd_matched"],
                "jd_missing":     jd_result["jd_missing"],
                "jd_extra":       jd_result["jd_extra"],
                "jd_match_score": jd_result["jd_match_score"],
                "jd_grade":       jd_result["jd_grade"],
                "jd_word_count":  jd_result["jd_word_count"],
            })

        # ── Persist ────────────────────────────────────────────────────────────
        saved = save_analysis(db, file.filename or "unknown", role, result)
        result["analysis_id"] = saved.id
        return result

    finally:
        os.unlink(tmp_path)


# ── History ────────────────────────────────────────────────────────────────────
@app.get("/history")
def get_history(
    limit: int = Query(default=20, ge=1, le=100),
    role: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Analysis).order_by(Analysis.created_at.desc())
    if role:
        query = query.filter(Analysis.role == role)
    rows = query.limit(limit).all()
    history = []
    for r in rows:
        d = row_to_dict(r)
        # Inject recommendations on the fly for history view
        d["learning_path"] = recommender.recommend(d["missing_skills"])
        history.append(d)
    return {"history": history}


@app.get("/history/{analysis_id}")
def get_analysis(analysis_id: int, db: Session = Depends(get_db)):
    row = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    d = row_to_dict(row)
    d["learning_path"] = recommender.recommend(d["missing_skills"])
    return d


@app.delete("/history/{analysis_id}")
def delete_analysis(analysis_id: int, db: Session = Depends(get_db)):
    row = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    db.delete(row)
    db.commit()
    return {"deleted": analysis_id}


# ── Trend (Feature 2) ──────────────────────────────────────────────────────────
@app.get("/trend")
def get_trend(
    limit: int = Query(default=10, ge=1, le=50),
    role: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    """Return the last N analyses for a score trend chart."""
    query = db.query(
        Analysis.id,
        Analysis.role,
        Analysis.resume_score,
        Analysis.ats_score,
        Analysis.created_at,
        Analysis.filename,
    ).order_by(Analysis.created_at.asc())
    if role:
        query = query.filter(Analysis.role == role)
    rows = query.limit(limit).all()
    return {
        "trend": [
            {
                "id":           r.id,
                "role":         r.role,
                "resume_score": r.resume_score,
                "ats_score":    r.ats_score,
                "date":         r.created_at.strftime("%b %d"),
                "filename":     r.filename,
            }
            for r in rows
        ]
    }


# ── Analytics (Feature 3) ──────────────────────────────────────────────────────
@app.get("/analytics")
def get_analytics(db: Session = Depends(get_db)):
    """Aggregate stats across all analyses for the analytics dashboard."""
    total = db.query(func.count(Analysis.id)).scalar() or 0

    if total == 0:
        return {
            "total_analyses": 0,
            "avg_resume_score": 0,
            "avg_ats_score": 0,
            "top_roles": [],
            "top_missing_skills": [],
            "grade_distribution": {},
        }

    avg_resume = round(db.query(func.avg(Analysis.resume_score)).scalar() or 0, 1)
    avg_ats    = round(db.query(func.avg(Analysis.ats_score)).scalar() or 0, 1)

    # Top roles
    role_rows = (
        db.query(Analysis.role, func.count(Analysis.role).label("count"))
        .group_by(Analysis.role)
        .order_by(func.count(Analysis.role).desc())
        .limit(6)
        .all()
    )
    top_roles = [{"role": r.role, "count": r.count} for r in role_rows]

    # Top missing skills (from all analyses)
    all_missing_rows = db.query(Analysis.missing_skills).all()
    skill_counter: Counter = Counter()
    for row in all_missing_rows:
        if row.missing_skills:
            for skill in row.missing_skills.split(","):
                s = skill.strip()
                if s:
                    skill_counter[s] += 1
    top_missing = [
        {"skill": s, "count": c}
        for s, c in skill_counter.most_common(10)
    ]

    # ATS grade distribution
    grade_rows = (
        db.query(Analysis.ats_grade, func.count(Analysis.ats_grade).label("count"))
        .filter(Analysis.ats_grade.isnot(None))
        .group_by(Analysis.ats_grade)
        .all()
    )
    grade_dist = {r.ats_grade: r.count for r in grade_rows}

    return {
        "total_analyses":    total,
        "avg_resume_score":  avg_resume,
        "avg_ats_score":     avg_ats,
        "top_roles":         top_roles,
        "top_missing_skills": top_missing,
        "grade_distribution": grade_dist,
    }


# ── Send Email Report (Feature 4) ─────────────────────────────────────────────
@app.post("/send-report")
async def send_report(
    analysis_id: int = Form(...),
    email: str = Form(...),
    db: Session = Depends(get_db),
):
    """Email the PDF analysis report to the given address."""
    row = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Analysis not found.")

    try:
        send_report_email(
            to_email=email,
            role=row.role,
            resume_score=row.resume_score,
            ats_score=row.ats_score,
            ats_grade=row.ats_grade,
            matched=len(row.matched_skills.split(",")) if row.matched_skills else 0,
            total=row.total_required,
        )
        return {"message": f"Report sent to {email}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to send email: {str(e)}")

# ── Battle Mode (Unique Feature) ───────────────────────────────────────────────
@app.post("/battle")
async def battle_resumes(
    file1: UploadFile = File(...),
    name1: str = Form("Player 1"),
    file2: UploadFile = File(...),
    name2: str = Form("Player 2"),
    role: str = Form(...),
):
    """Compare two resumes against the same role."""
    
    async def process_file(file: UploadFile, name: str):
        filename = (file.filename or "").lower()
        if not (filename.endswith(".pdf") or filename.endswith(".docx")):
            raise HTTPException(status_code=400, detail=f"Only PDF/DOCX supported for {name}.")
            
        suffix = ".pdf" if filename.endswith(".pdf") else ".docx"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            shutil.copyfileobj(file.file, tmp)
            tmp_path = tmp.name
            
        try:
            raw_text = parse_resume(tmp_path)
            if not raw_text.strip():
                raise HTTPException(status_code=422, detail=f"Could not extract text from {name}'s resume.")
                
            extracted_skills = skill_extractor.extract(raw_text)
            gap_result = gap_analyzer.analyze(extracted_skills, role)
            ats_result = score_ats(
                raw_text=raw_text,
                matched_skills=gap_result["matched_skills"],
                total_required=gap_result["total_required"],
            )
            
            return {
                "name": name,
                "filename": file.filename,
                "resume_score": gap_result["score"],
                "ats_score": ats_result["ats_score"] or 0,
                "ats_grade": ats_result["ats_grade"] or "F",
                "matched_count": len(gap_result["matched_skills"]),
                "missing_count": len(gap_result["missing_skills"]),
                "matched_skills": gap_result["matched_skills"],
                "total_required": gap_result["total_required"]
            }
        finally:
            os.unlink(tmp_path)

    p1 = await process_file(file1, name1)
    p2 = await process_file(file2, name2)
    
    # Determine winner based on total score (skill + ats)
    p1_total = p1["resume_score"] + p1["ats_score"]
    p2_total = p2["resume_score"] + p2["ats_score"]
    
    if p1_total > p2_total:
        winner = p1["name"]
    elif p2_total > p1_total:
        winner = p2["name"]
    else:
        winner = "Tie"
        
    return {
        "role": role,
        "winner": winner,
        "player1": p1,
        "player2": p2,
        "total_required": p1["total_required"]
    }

@app.post("/scrape")
async def scrape_job(url: str = Form(...)):
    """Scrape a job description from a URL."""
    if not url:
        raise HTTPException(status_code=400, detail="URL is required")
    
    text = scrape_job_description(url)
    if text.startswith("Error"):
        raise HTTPException(status_code=500, detail=text)
    
    return {"description": text}
