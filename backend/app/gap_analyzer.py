class GapAnalyzer:
    def __init__(self, job_roles: dict):
        self.job_roles = job_roles

    SKILL_DEPENDENCIES = {
        # Data Science
        "Machine Learning": ["Python", "Statistics"],
        "Deep Learning": ["Machine Learning", "TensorFlow", "PyTorch"],
        "NLP": ["Python", "Machine Learning"],
        "TensorFlow": ["Python"],
        "PyTorch": ["Python"],
        "Pandas": ["Python"],
        "Scikit-learn": ["Python"],
        
        # Web Dev
        "FastAPI": ["Python"],
        "Django": ["Python"],
        "React": ["JavaScript"],
        "Node.js": ["JavaScript"],
        "TypeScript": ["JavaScript"],
        "Docker": ["Linux"],
        "Kubernetes": ["Docker"],
    }

    def analyze(self, extracted_skills: list[str], role: str) -> dict:
        if role not in self.job_roles:
            raise ValueError(f"Unknown role: {role}")

        required = self.job_roles[role]
        extracted_set = set(extracted_skills)
        required_set = set(required)

        matched = sorted(required_set & extracted_set)
        missing = sorted(required_set - extracted_set)
        total = len(required)
        score = round((len(matched) / total) * 100, 1) if total > 0 else 0.0

        return {
            "matched_skills": matched,
            "missing_skills": missing,
            "score": score,
            "total_required": total,
            "dependencies": self.SKILL_DEPENDENCIES
        }
