"""
Email Sender — smtplib + Gmail SMTP (free)
------------------------------------------
Sends a summary email when a user requests their report.
Full PDF attachment is generated on the frontend (jsPDF),
so this sends a nicely formatted HTML summary email instead.

Setup: add to backend/.env
    SMTP_EMAIL=your.gmail@gmail.com
    SMTP_PASSWORD=your-app-password   ← Gmail App Password (not your login password)
"""

import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(dotenv_path=Path(__file__).parent.parent / ".env")

SMTP_EMAIL    = os.getenv("SMTP_EMAIL", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_HOST     = "smtp.gmail.com"
SMTP_PORT     = 587


def send_report_email(
    to_email: str,
    role: str,
    resume_score: float,
    ats_score: float | None,
    ats_grade: str | None,
    matched: int,
    total: int,
) -> None:
    """
    Send an HTML summary email with key analysis metrics.
    Raises an exception if SMTP credentials are not configured or sending fails.
    """
    if not SMTP_EMAIL or not SMTP_PASSWORD:
        raise ValueError(
            "SMTP_EMAIL and SMTP_PASSWORD must be set in .env to send emails. "
            "See backend/.env.example for instructions."
        )

    # ── Build grade colour ────────────────────────────────────────────────────
    grade_colors = {"A": "#10b981", "B": "#3b82f6", "C": "#f59e0b", "D": "#f97316", "F": "#ef4444"}
    grade_color = grade_colors.get(ats_grade or "F", "#6366f1")

    skill_pct = round((matched / total) * 100) if total else 0

    # ── HTML email body ───────────────────────────────────────────────────────
    html = f"""
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: 'Segoe UI', Arial, sans-serif; background:#0f172a; color:#e2e8f0; margin:0; padding:0;">
      <div style="max-width:600px; margin:40px auto; background:#1e293b; border-radius:16px; overflow:hidden; border:1px solid #334155;">

        <!-- Header -->
        <div style="background:linear-gradient(135deg,#6366f1,#06b6d4); padding:32px 24px; text-align:center;">
          <h1 style="margin:0; font-size:28px; color:#fff; font-weight:900;">🧠 ResumeAI</h1>
          <p style="margin:8px 0 0; color:rgba(255,255,255,0.85); font-size:14px;">Your Analysis Report is Ready</p>
        </div>

        <!-- Body -->
        <div style="padding:32px 24px;">
          <p style="color:#94a3b8; margin-top:0;">Here is a summary of your resume analysis for the <strong style="color:#a5b4fc">{role}</strong> role.</p>

          <!-- Score cards -->
          <div style="display:flex; gap:16px; margin:24px 0;">
            <!-- Skill Score -->
            <div style="flex:1; background:#0f172a; border-radius:12px; padding:20px; text-align:center; border:1px solid #334155;">
              <p style="margin:0 0 4px; font-size:12px; color:#64748b; text-transform:uppercase; letter-spacing:1px;">Skill Score</p>
              <p style="margin:0; font-size:36px; font-weight:900; color:#6366f1;">{resume_score}%</p>
              <p style="margin:4px 0 0; font-size:12px; color:#94a3b8;">{matched} / {total} skills matched</p>
            </div>
            <!-- ATS Score -->
            <div style="flex:1; background:#0f172a; border-radius:12px; padding:20px; text-align:center; border:1px solid #334155;">
              <p style="margin:0 0 4px; font-size:12px; color:#64748b; text-transform:uppercase; letter-spacing:1px;">ATS Score</p>
              <p style="margin:0; font-size:36px; font-weight:900; color:{grade_color};">{ats_score or 'N/A'}</p>
              <p style="margin:4px 0 0;">
                <span style="background:{grade_color}22; color:{grade_color}; border:1px solid {grade_color}44; border-radius:20px; padding:2px 12px; font-size:12px; font-weight:700;">Grade {ats_grade or 'N/A'}</span>
              </p>
            </div>
          </div>

          <!-- Skill bar -->
          <p style="color:#94a3b8; font-size:13px; margin-bottom:6px;">Skill Coverage</p>
          <div style="background:#334155; border-radius:8px; height:10px; overflow:hidden;">
            <div style="background:linear-gradient(90deg,#6366f1,#06b6d4); height:100%; width:{skill_pct}%; border-radius:8px;"></div>
          </div>
          <p style="color:#64748b; font-size:12px; margin-top:4px;">{skill_pct}% of required skills detected</p>

          <!-- CTA -->
          <div style="text-align:center; margin-top:32px;">
            <a href="http://localhost:5173" style="background:linear-gradient(135deg,#6366f1,#06b6d4); color:#fff; text-decoration:none; padding:14px 32px; border-radius:12px; font-weight:700; font-size:14px; display:inline-block;">
              View Full Report →
            </a>
          </div>

          <hr style="border:none; border-top:1px solid #334155; margin:32px 0;">
          <p style="color:#475569; font-size:12px; text-align:center; margin:0;">
            Sent by ResumeAI · Powered by Sentence-BERT + spaCy · 100% free &amp; open-source
          </p>
        </div>
      </div>
    </body>
    </html>
    """

    # ── Send via Gmail SMTP ────────────────────────────────────────────────────
    msg = MIMEMultipart("alternative")
    msg["Subject"] = f"ResumeAI Report — {role} ({resume_score}% Skill Match)"
    msg["From"]    = SMTP_EMAIL
    msg["To"]      = to_email
    msg.attach(MIMEText(html, "html"))

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
        server.ehlo()
        server.starttls()
        server.login(SMTP_EMAIL, SMTP_PASSWORD)
        server.sendmail(SMTP_EMAIL, to_email, msg.as_string())
