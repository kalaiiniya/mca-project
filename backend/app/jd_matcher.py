"""
Job Description Matcher
------------------------
Compares a resume's extracted skills against skills found in
a raw job description text, using the same SBERT model already
loaded in SkillExtractor.

Usage:
    matcher = JDMatcher(skill_extractor)          # reuses existing extractor
    result  = matcher.match(jd_text, resume_skills)
"""

import re


class JDMatcher:
    def __init__(self, skill_extractor):
        """
        Parameters
        ----------
        skill_extractor : SkillExtractor
            The already-initialised SkillExtractor singleton (so we don't
            reload the SBERT model a second time).
        """
        self.extractor = skill_extractor

    def match(self, jd_text: str, resume_skills: list[str]) -> dict:
        """
        Extract skills from ``jd_text`` and compare against ``resume_skills``.

        Returns
        -------
        dict with keys:
            jd_skills        : list[str]  skills found in the JD
            jd_matched       : list[str]  your skills that the JD requires
            jd_missing       : list[str]  JD skills you're missing
            jd_extra         : list[str]  your skills not in the JD (bonus)
            jd_match_score   : float      0-100 percentage match
            jd_grade         : str        A/B/C/D/F
            jd_word_count    : int        approximate JD length
        """
        if not jd_text or not jd_text.strip():
            return self._empty()

        # Extract skills from the JD using the same SBERT extractor
        jd_skills = self.extractor.extract(jd_text)

        resume_set = set(resume_skills)
        jd_set     = set(jd_skills)

        matched = sorted(jd_set & resume_set)
        missing = sorted(jd_set - resume_set)
        extra   = sorted(resume_set - jd_set)

        total = len(jd_set)
        score = round((len(matched) / total) * 100, 1) if total > 0 else 0.0

        return {
            "jd_skills":      jd_skills,
            "jd_matched":     matched,
            "jd_missing":     missing,
            "jd_extra":       extra,
            "jd_match_score": score,
            "jd_grade":       self._grade(score),
            "jd_word_count":  len(jd_text.split()),
        }

    # ── Helpers ────────────────────────────────────────────────────────────────
    @staticmethod
    def _grade(score: float) -> str:
        if score >= 80: return "A"
        if score >= 65: return "B"
        if score >= 50: return "C"
        if score >= 35: return "D"
        return "F"

    @staticmethod
    def _empty() -> dict:
        return {
            "jd_skills":      [],
            "jd_matched":     [],
            "jd_missing":     [],
            "jd_extra":       [],
            "jd_match_score": 0.0,
            "jd_grade":       "F",
            "jd_word_count":  0,
        }
