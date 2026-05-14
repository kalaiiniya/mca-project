class Recommender:
    def __init__(self, learning_resources: dict):
        self.resources = learning_resources

    def recommend(self, missing_skills: list[str]) -> dict:
        path = {}
        for skill in missing_skills:
            if skill in self.resources:
                path[skill] = self.resources[skill]
            else:
                query = skill.replace(" ", "+")
                path[skill] = [
                    {
                        "title": f"Learn {skill} — YouTube Search",
                        "url": f"https://www.youtube.com/results?search_query={query}+tutorial",
                        "platform": "YouTube",
                        "duration": "Varies",
                    }
                ]
        return path
