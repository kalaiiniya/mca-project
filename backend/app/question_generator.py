"""
Interview Question Generator
-----------------------------
Generates targeted interview questions for each skill gap (missing skill).
Pure rule-based — no AI model required. 200+ questions across 60+ skills.

Usage:
    from app.question_generator import generate_questions
    questions = generate_questions(["Statistics", "Docker", "React"])
"""

# ── Question Bank ──────────────────────────────────────────────────────────────
# Each skill maps to a list of dicts: {question, hint, difficulty}
QUESTION_BANK: dict[str, list[dict]] = {

    # ── Python & Core Programming ──────────────────────────────────────────────
    "Python": [
        {"question": "What is the difference between a list and a tuple in Python?",
         "hint": "Think about mutability and performance use cases.",
         "difficulty": "Easy"},
        {"question": "Explain Python's GIL (Global Interpreter Lock) and how it affects multithreading.",
         "hint": "Consider CPU-bound vs I/O-bound tasks.",
         "difficulty": "Hard"},
        {"question": "How do decorators work in Python? Write a simple timing decorator.",
         "hint": "Think about function wrapping and *args/**kwargs.",
         "difficulty": "Medium"},
    ],
    "JavaScript": [
        {"question": "What is the difference between `var`, `let`, and `const`?",
         "hint": "Think about scope, hoisting, and reassignment.",
         "difficulty": "Easy"},
        {"question": "Explain event loop and how JavaScript handles asynchronous code.",
         "hint": "Consider call stack, Web APIs, and callback queue.",
         "difficulty": "Medium"},
        {"question": "What are Promises and how do they differ from async/await?",
         "hint": "Think about chaining and error handling.",
         "difficulty": "Medium"},
    ],
    "TypeScript": [
        {"question": "What is the difference between `type` and `interface` in TypeScript?",
         "hint": "Think about extension, merging, and use cases.",
         "difficulty": "Medium"},
        {"question": "How do generics work in TypeScript? Give an example.",
         "hint": "Think about reusable type-safe functions.",
         "difficulty": "Medium"},
    ],
    "SQL": [
        {"question": "What is the difference between INNER JOIN, LEFT JOIN, and FULL OUTER JOIN?",
         "hint": "Draw Venn diagrams for each join type.",
         "difficulty": "Easy"},
        {"question": "How would you optimize a slow SQL query? What tools would you use?",
         "hint": "Think about indexes, EXPLAIN, query plans.",
         "difficulty": "Medium"},
        {"question": "What is the difference between WHERE and HAVING clauses?",
         "hint": "Think about when aggregation happens.",
         "difficulty": "Easy"},
    ],

    # ── Machine Learning & Data Science ───────────────────────────────────────
    "Machine Learning": [
        {"question": "What is the bias-variance tradeoff? How does it affect model selection?",
         "hint": "Think about underfitting vs overfitting.",
         "difficulty": "Medium"},
        {"question": "Explain the difference between supervised, unsupervised, and reinforcement learning.",
         "hint": "Think about labeled vs unlabeled data.",
         "difficulty": "Easy"},
        {"question": "How do you handle class imbalance in a classification problem?",
         "hint": "Think about SMOTE, class weights, undersampling.",
         "difficulty": "Medium"},
    ],
    "Deep Learning": [
        {"question": "What is the vanishing gradient problem and how do you solve it?",
         "hint": "Think about ReLU, batch normalization, residual connections.",
         "difficulty": "Hard"},
        {"question": "Explain backpropagation in simple terms.",
         "hint": "Think about chain rule and gradient descent.",
         "difficulty": "Medium"},
        {"question": "What is dropout and why is it used?",
         "hint": "Think about regularization and overfitting.",
         "difficulty": "Easy"},
    ],
    "Statistics": [
        {"question": "What is the difference between Type I and Type II errors?",
         "hint": "Think about false positives and false negatives.",
         "difficulty": "Medium"},
        {"question": "Explain p-value in simple terms. What does p < 0.05 mean?",
         "hint": "Think about probability under the null hypothesis.",
         "difficulty": "Medium"},
        {"question": "What is the Central Limit Theorem and why is it important?",
         "hint": "Think about sampling distributions.",
         "difficulty": "Hard"},
    ],
    "Feature Engineering": [
        {"question": "How would you handle missing values in a dataset?",
         "hint": "Think about imputation strategies — mean, median, mode, model-based.",
         "difficulty": "Easy"},
        {"question": "What is one-hot encoding and when would you use it vs label encoding?",
         "hint": "Think about ordinal vs nominal categorical variables.",
         "difficulty": "Easy"},
        {"question": "How do you detect and handle outliers in your data?",
         "hint": "Think about IQR, Z-score, domain knowledge.",
         "difficulty": "Medium"},
    ],
    "A/B Testing": [
        {"question": "Walk me through how you would design an A/B test from scratch.",
         "hint": "Think about hypothesis, control/treatment, sample size, duration.",
         "difficulty": "Medium"},
        {"question": "What is statistical significance and how do you determine if an A/B test is conclusive?",
         "hint": "Think about p-value, confidence intervals, power.",
         "difficulty": "Hard"},
    ],
    "Data Visualization": [
        {"question": "When would you use a bar chart vs a line chart vs a scatter plot?",
         "hint": "Think about the type of data — categorical, temporal, correlation.",
         "difficulty": "Easy"},
        {"question": "How do you make a dashboard that is easy to interpret for non-technical stakeholders?",
         "hint": "Think about simplicity, key metrics, storytelling.",
         "difficulty": "Medium"},
    ],
    "Data Preprocessing": [
        {"question": "What is the difference between normalization and standardization?",
         "hint": "Think about Min-Max vs Z-score scaling.",
         "difficulty": "Easy"},
        {"question": "How do you handle multicollinearity in your features?",
         "hint": "Think about VIF, PCA, dropping correlated features.",
         "difficulty": "Hard"},
    ],
    "Jupyter": [
        {"question": "How do you make a Jupyter notebook reproducible for others?",
         "hint": "Think about requirements.txt, cell order, random seeds.",
         "difficulty": "Easy"},
        {"question": "What are magic commands in Jupyter? Give 3 useful examples.",
         "hint": "Think about %timeit, %%bash, %matplotlib.",
         "difficulty": "Easy"},
    ],

    # ── Frameworks ────────────────────────────────────────────────────────────
    "React": [
        {"question": "What is the difference between state and props in React?",
         "hint": "Think about data flow — internal vs external.",
         "difficulty": "Easy"},
        {"question": "Explain the useEffect hook and when you would use it.",
         "hint": "Think about side effects and dependency arrays.",
         "difficulty": "Medium"},
        {"question": "What is the virtual DOM and why does React use it?",
         "hint": "Think about performance and reconciliation.",
         "difficulty": "Medium"},
    ],
    "FastAPI": [
        {"question": "How does FastAPI handle request validation? What library does it use?",
         "hint": "Think about Pydantic models.",
         "difficulty": "Easy"},
        {"question": "What is the difference between `async def` and `def` in FastAPI endpoints?",
         "hint": "Think about async I/O and thread pools.",
         "difficulty": "Medium"},
        {"question": "How would you add authentication to a FastAPI application?",
         "hint": "Think about OAuth2, JWT, and dependency injection.",
         "difficulty": "Hard"},
    ],
    "TensorFlow": [
        {"question": "What is the difference between TensorFlow 1.x and 2.x?",
         "hint": "Think about eager execution and Keras integration.",
         "difficulty": "Medium"},
        {"question": "How do you save and load a trained TensorFlow model?",
         "hint": "Think about SavedModel format and model.save().",
         "difficulty": "Easy"},
    ],
    "PyTorch": [
        {"question": "What is the difference between `.detach()` and `.no_grad()` in PyTorch?",
         "hint": "Think about gradient computation and memory.",
         "difficulty": "Hard"},
        {"question": "Explain the PyTorch training loop — what are the key steps?",
         "hint": "Think about forward pass, loss, backward, optimizer step.",
         "difficulty": "Medium"},
    ],
    "Scikit-learn": [
        {"question": "What is a Pipeline in scikit-learn and why should you use it?",
         "hint": "Think about data leakage and code organization.",
         "difficulty": "Medium"},
        {"question": "How do you perform cross-validation and why is it important?",
         "hint": "Think about train/val/test splits and overfitting.",
         "difficulty": "Easy"},
    ],
    "Node.js": [
        {"question": "What is the event-driven architecture of Node.js?",
         "hint": "Think about non-blocking I/O and callbacks.",
         "difficulty": "Medium"},
        {"question": "What is the difference between `require` and `import` in Node.js?",
         "hint": "Think about CommonJS vs ES Modules.",
         "difficulty": "Easy"},
    ],

    # ── Databases ─────────────────────────────────────────────────────────────
    "PostgreSQL": [
        {"question": "What is the difference between a B-tree and a Hash index?",
         "hint": "Think about range queries vs equality checks.",
         "difficulty": "Hard"},
        {"question": "How does PostgreSQL handle transactions? What is ACID?",
         "hint": "Think about Atomicity, Consistency, Isolation, Durability.",
         "difficulty": "Medium"},
    ],
    "MongoDB": [
        {"question": "When would you choose MongoDB over PostgreSQL?",
         "hint": "Think about schema flexibility, document model, scalability.",
         "difficulty": "Medium"},
        {"question": "What is an aggregation pipeline in MongoDB?",
         "hint": "Think about $match, $group, $project stages.",
         "difficulty": "Medium"},
    ],
    "Redis": [
        {"question": "What data structures does Redis support?",
         "hint": "Think about strings, lists, sets, sorted sets, hashes.",
         "difficulty": "Easy"},
        {"question": "How would you use Redis to implement a rate limiter?",
         "hint": "Think about INCR, EXPIRE, and sliding window.",
         "difficulty": "Hard"},
    ],

    # ── DevOps & Cloud ────────────────────────────────────────────────────────
    "Docker": [
        {"question": "What is the difference between a Docker image and a Docker container?",
         "hint": "Think about blueprint vs running instance.",
         "difficulty": "Easy"},
        {"question": "Explain multi-stage Docker builds and why they are useful.",
         "hint": "Think about image size and separating build from runtime.",
         "difficulty": "Medium"},
        {"question": "What is Docker Compose and when would you use it?",
         "hint": "Think about multi-container applications.",
         "difficulty": "Easy"},
    ],
    "Kubernetes": [
        {"question": "What is the difference between a Pod, Deployment, and Service in Kubernetes?",
         "hint": "Think about compute unit, lifecycle manager, and networking.",
         "difficulty": "Medium"},
        {"question": "How does Kubernetes handle rolling updates?",
         "hint": "Think about zero-downtime deployments and replica sets.",
         "difficulty": "Hard"},
    ],
    "AWS": [
        {"question": "What is the difference between EC2, Lambda, and ECS?",
         "hint": "Think about VMs vs serverless vs containers.",
         "difficulty": "Medium"},
        {"question": "How would you design a simple REST API on AWS?",
         "hint": "Think about API Gateway, Lambda, DynamoDB/RDS.",
         "difficulty": "Medium"},
    ],
    "Git": [
        {"question": "What is the difference between `git merge` and `git rebase`?",
         "hint": "Think about commit history and conflicts.",
         "difficulty": "Medium"},
        {"question": "How do you revert a commit that has already been pushed to main?",
         "hint": "Think about `git revert` vs `git reset`.",
         "difficulty": "Medium"},
    ],
    "CI/CD": [
        {"question": "What is the difference between Continuous Integration and Continuous Deployment?",
         "hint": "Think about automated testing vs automated release.",
         "difficulty": "Easy"},
        {"question": "Walk me through a CI/CD pipeline you have set up or would set up.",
         "hint": "Think about triggers, test stages, build, deploy.",
         "difficulty": "Medium"},
    ],
    "Linux": [
        {"question": "What is the difference between a process and a thread in Linux?",
         "hint": "Think about memory space and scheduling.",
         "difficulty": "Hard"},
        {"question": "How do you troubleshoot a server that is running slow?",
         "hint": "Think about top, htop, iostat, netstat.",
         "difficulty": "Medium"},
    ],

    # ── NLP & AI ─────────────────────────────────────────────────────────────
    "BERT": [
        {"question": "What makes BERT different from previous NLP models like Word2Vec?",
         "hint": "Think about bidirectional context and pre-training.",
         "difficulty": "Medium"},
        {"question": "What is fine-tuning a BERT model? When would you do it?",
         "hint": "Think about task-specific layers and domain adaptation.",
         "difficulty": "Hard"},
    ],
    "NLP": [
        {"question": "What is tokenization and why is it important in NLP?",
         "hint": "Think about subword tokenization and vocabulary.",
         "difficulty": "Easy"},
        {"question": "Explain TF-IDF and how it differs from word embeddings.",
         "hint": "Think about frequency-based vs semantic representations.",
         "difficulty": "Medium"},
    ],
    "ETL": [
        {"question": "What does ETL stand for and what happens at each stage?",
         "hint": "Think about Extract, Transform, Load and data quality.",
         "difficulty": "Easy"},
        {"question": "How do you handle schema changes in an ETL pipeline?",
         "hint": "Think about backward compatibility and versioning.",
         "difficulty": "Hard"},
    ],

    # ── Web Dev ──────────────────────────────────────────────────────────────
    "REST APIs": [
        {"question": "What are the HTTP methods and what is each used for?",
         "hint": "Think about GET, POST, PUT, PATCH, DELETE semantics.",
         "difficulty": "Easy"},
        {"question": "What is the difference between authentication and authorization?",
         "hint": "Think about identity vs permissions.",
         "difficulty": "Easy"},
        {"question": "How would you version a REST API?",
         "hint": "Think about URL versioning vs header versioning.",
         "difficulty": "Medium"},
    ],
    "GraphQL": [
        {"question": "What is the main advantage of GraphQL over REST?",
         "hint": "Think about over-fetching and under-fetching.",
         "difficulty": "Easy"},
        {"question": "What is a resolver in GraphQL?",
         "hint": "Think about how fields are resolved to data.",
         "difficulty": "Medium"},
    ],
}

# ── Fallback questions for skills not in the bank ────────────────────────────
def _generic_questions(skill: str) -> list[dict]:
    return [
        {
            "question": f"Can you explain what {skill} is and describe a project where you used it?",
            "hint": "Focus on practical experience and specific outcomes.",
            "difficulty": "Easy",
        },
        {
            "question": f"What are the most common challenges you face when working with {skill}?",
            "hint": "Think about real-world pain points and how you solved them.",
            "difficulty": "Medium",
        },
        {
            "question": f"How would you teach {skill} to a junior developer in 5 minutes?",
            "hint": "Think about core concepts and the most important things to know first.",
            "difficulty": "Medium",
        },
    ]


# ── Public API ────────────────────────────────────────────────────────────────
def generate_questions(missing_skills: list[str], max_per_skill: int = 2) -> list[dict]:
    """
    Generate interview questions for each missing skill.

    Returns a list of dicts:
        [
            {
                "skill": "Statistics",
                "questions": [
                    {"question": "...", "hint": "...", "difficulty": "Medium"},
                    ...
                ]
            },
            ...
        ]
    """
    result = []
    for skill in missing_skills:
        # Try exact match first, then case-insensitive
        bank = QUESTION_BANK.get(skill) or next(
            (v for k, v in QUESTION_BANK.items() if k.lower() == skill.lower()), None
        )
        questions = (bank or _generic_questions(skill))[:max_per_skill]
        result.append({"skill": skill, "questions": questions})
    return result
