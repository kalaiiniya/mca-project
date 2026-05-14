"""
ATS (Applicant Tracking System) Scorer
---------------------------------------
Scores a resume on ATS-friendliness and returns:
  - ats_score   : 0-100 numeric score
  - ats_grade   : A / B / C / D / F letter grade
  - ats_feedback: list of actionable feedback strings
"""

import re


# ── Weights (must sum to 100) ──────────────────────────────────────────────────
WEIGHTS = {
    "keyword_density":    30,  # skills matched vs required
    "contact_info":       15,  # has email, phone, LinkedIn
    "sections_present":   20,  # has standard resume sections
    "formatting":         15,  # no tables, images, fancy chars
    "length":             10,  # reasonable length (300-900 words)
    "action_verbs":       10,  # starts bullets with strong verbs
}

# Standard ATS-friendly section headers
EXPECTED_SECTIONS = [
    r"\b(experience|work experience|employment)\b",
    r"\b(education|academic)\b",
    r"\b(skills|technical skills|core competencies)\b",
    r"\b(projects?|personal projects?)\b",
    r"\b(summary|objective|profile)\b",
]

# Strong action verbs that ATS and recruiters love
ACTION_VERBS = [
    "developed", "built", "designed", "implemented", "led", "managed",
    "created", "improved", "optimized", "deployed", "architected", "engineered",
    "automated", "analysed", "analyzed", "delivered", "launched", "scaled",
    "reduced", "increased", "collaborated", "maintained", "migrated", "integrated",
    "configured", "monitored", "resolved", "coordinated", "established", "streamlined",
]

# Patterns that confuse ATS parsers
BAD_FORMATTING_PATTERNS = [
    r"[│┃|]{3,}",          # table borders
    r"[▪▸►●•]{2,}",       # decorative bullets in clusters
    r"[^\x00-\x7F]{5,}",  # long non-ASCII runs (graphics, symbols)
    r"\t{3,}",             # excessive tabs (table layout)
]


def _score_keyword_density(matched: list[str], total_required: int) -> tuple[float, list[str]]:
    feedback = []
    if total_required == 0:
        return 100.0, feedback
    ratio = len(matched) / total_required
    score = min(ratio * 100, 100)
    if score < 50:
        feedback.append(f"Only {len(matched)}/{total_required} required skills found — add more role-specific keywords.")
    elif score < 75:
        feedback.append(f"Good keyword coverage ({len(matched)}/{total_required}), but room to improve.")
    return round(score, 1), feedback


def _score_contact_info(text: str) -> tuple[float, list[str]]:
    feedback = []
    score = 0
    text_lower = text.lower()

    if re.search(r"[\w.+-]+@[\w-]+\.[a-z]{2,}", text_lower):
        score += 40
    else:
        feedback.append("No email address detected — ATS requires a valid email.")

    if re.search(r"(\+?\d[\d\s\-().]{8,}\d)", text):
        score += 30
    else:
        feedback.append("No phone number detected — add your phone number.")

    if re.search(r"linkedin\.com/in/", text_lower):
        score += 30
    else:
        feedback.append("No LinkedIn URL found — add linkedin.com/in/yourname for credibility.")

    return float(score), feedback


def _score_sections(text: str) -> tuple[float, list[str]]:
    feedback = []
    text_lower = text.lower()
    found = sum(1 for pattern in EXPECTED_SECTIONS if re.search(pattern, text_lower))
    score = (found / len(EXPECTED_SECTIONS)) * 100
    if found < 3:
        feedback.append(f"Only {found}/{len(EXPECTED_SECTIONS)} standard sections detected — add Experience, Education, Skills, Projects.")
    elif found < len(EXPECTED_SECTIONS):
        feedback.append("Consider adding a Summary/Objective section at the top for ATS context.")
    return round(score, 1), feedback


def _score_formatting(text: str) -> tuple[float, list[str]]:
    feedback = []
    score = 100.0
    for pattern in BAD_FORMATTING_PATTERNS:
        if re.search(pattern, text):
            score -= 25
            feedback.append("Avoid tables, decorative symbols, or non-standard characters — ATS cannot parse them.")
            break  # one deduction is enough
    # Check for very short lines that suggest a multi-column layout
    lines = [l for l in text.split("\n") if l.strip()]
    short_lines = sum(1 for l in lines if 0 < len(l.strip()) < 20)
    if lines and short_lines / len(lines) > 0.5:
        score -= 20
        feedback.append("Possible multi-column layout detected — use a single-column format for ATS compatibility.")
    return max(score, 0.0), feedback


def _score_length(text: str) -> tuple[float, list[str]]:
    feedback = []
    word_count = len(text.split())
    if word_count < 200:
        feedback.append(f"Resume is very short ({word_count} words) — ATS expects 300-900 words for proper parsing.")
        return 40.0, feedback
    elif word_count > 1200:
        feedback.append(f"Resume is very long ({word_count} words) — keep it under 900 words for 0-5 years experience.")
        return 60.0, feedback
    elif 300 <= word_count <= 900:
        return 100.0, feedback
    else:
        return 80.0, feedback


def _score_action_verbs(text: str) -> tuple[float, list[str]]:
    feedback = []
    text_lower = text.lower()
    found_verbs = [v for v in ACTION_VERBS if re.search(r"\b" + v + r"\b", text_lower)]
    score = min((len(found_verbs) / 6) * 100, 100)  # expect at least 6 different verbs
    if score < 50:
        feedback.append("Use strong action verbs (e.g., 'Developed', 'Optimised', 'Led') to start bullet points.")
    return round(score, 1), feedback


def _grade(score: float) -> str:
    if score >= 85: return "A"
    if score >= 70: return "B"
    if score >= 55: return "C"
    if score >= 40: return "D"
    return "F"


# ── Public API ─────────────────────────────────────────────────────────────────

def score_ats(
    raw_text: str,
    matched_skills: list[str],
    total_required: int,
) -> dict:
    """
    Returns:
        {
            "ats_score": float,        # 0-100
            "ats_grade": str,          # A/B/C/D/F
            "ats_feedback": list[str], # actionable suggestions
            "ats_breakdown": dict,     # per-category scores
        }
    """
    breakdown: dict[str, float] = {}
    all_feedback: list[str] = []

    kw_score, kw_fb = _score_keyword_density(matched_skills, total_required)
    breakdown["keyword_density"] = kw_score
    all_feedback.extend(kw_fb)

    ci_score, ci_fb = _score_contact_info(raw_text)
    breakdown["contact_info"] = ci_score
    all_feedback.extend(ci_fb)

    sec_score, sec_fb = _score_sections(raw_text)
    breakdown["sections_present"] = sec_score
    all_feedback.extend(sec_fb)

    fmt_score, fmt_fb = _score_formatting(raw_text)
    breakdown["formatting"] = fmt_score
    all_feedback.extend(fmt_fb)

    len_score, len_fb = _score_length(raw_text)
    breakdown["length"] = len_score
    all_feedback.extend(len_fb)

    av_score, av_fb = _score_action_verbs(raw_text)
    breakdown["action_verbs"] = av_score
    all_feedback.extend(av_fb)

    # Weighted total
    total = sum(
        breakdown[k] * (WEIGHTS[k] / 100)
        for k in WEIGHTS
    )
    total = round(min(total, 100), 1)

    if not all_feedback:
        all_feedback.append("Excellent ATS compatibility! Your resume is well-structured.")

    return {
        "ats_score":     total,
        "ats_grade":     _grade(total),
        "ats_feedback":  all_feedback,
        "ats_breakdown": {k: round(v, 1) for k, v in breakdown.items()},
    }
