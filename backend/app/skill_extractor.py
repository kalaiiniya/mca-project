import re
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity


class SkillExtractor:
    SEMANTIC_THRESHOLD = 0.62

    def __init__(self, skills_db: list[str], nlp_processor=None):
        self.skills_db = skills_db
        self.skills_lower_map = {s.lower(): s for s in skills_db}
        self.nlp = nlp_processor
        print("[SkillExtractor] Loading Sentence-BERT model (all-MiniLM-L6-v2)...")
        self.model = SentenceTransformer("all-MiniLM-L6-v2")
        print("[SkillExtractor] Pre-encoding skill embeddings...")
        self.skill_embeddings = self.model.encode(skills_db, convert_to_numpy=True, show_progress_bar=False)
        print("[SkillExtractor] Ready.")

    def extract(self, raw_text: str) -> list[str]:
        matched: set[str] = set()

        # --- Stage 1: Keyword matching (case-insensitive word boundary) ---
        text_lower = raw_text.lower()
        for skill_lower, skill_original in self.skills_lower_map.items():
            # Use a more robust regex that handles skills like Node.js
            # \b at the end of Node.js won't match if followed by a space because '.' and 'js' 
            # are different. Actually \b works between \w and \W. 
            # 'js' ends with 's' (\w), followed by space (\W), so \b matches.
            pattern = r"\b" + re.escape(skill_lower) + r"\b"
            if re.search(pattern, text_lower):
                matched.add(skill_original)

        # --- Stage 2: Semantic matching via SBERT ---
        # Use NLPProcessor (spaCy) for sentence splitting if available, else fallback
        if self.nlp:
            chunks = self.nlp.get_sentences(raw_text)
        else:
            # Improved regex fallback: split by newline or semicolon, but NOT dot 
            # (to preserve Node.js, etc.) unless followed by space and capital letter.
            chunks = [
                c.strip()
                for c in re.split(r"[\n;]", raw_text)
                if len(c.strip()) > 8
            ]
        if chunks:
            chunk_embeddings = self.model.encode(chunks, convert_to_numpy=True, show_progress_bar=False)
            # sims shape: (num_skills, num_chunks)
            sims = cosine_similarity(self.skill_embeddings, chunk_embeddings)
            for i, skill in enumerate(self.skills_db):
                if float(np.max(sims[i])) >= self.SEMANTIC_THRESHOLD:
                    matched.add(skill)

        return sorted(matched)
