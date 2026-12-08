export interface SampleJD {
  id: string;
  label: string;
  roleFocus: "devops" | "backend" | "ai" | "fullstack" | "frontend";
  language: "en" | "fr";
  text: string;
}

export const SAMPLE_JDS: SampleJD[] = [
  {
    id: "devops-software-factory",
    label: "DevOps & Software Factory (Apprenticeship)",
    roleFocus: "devops",
    language: "en",
    text: `Role: DevOps & DevSecOps Engineer (Apprenticeship - Sept. 2026)
Location: Paris, France

About the Role:
Join our Software Factory team to build, automate, and secure CI/CD delivery pipelines for engineering squads across cloud environments.

Key Responsibilities:
- Design, maintain, and optimize GitLab CI and GitHub Actions YAML pipelines with standardized git flow strategies and automated PR review workflows.
- Implement automated code quality and security gates (SonarQube, static analysis / SAST, linting, branch protection).
- Containerize applications and manage Docker / Docker Compose lifecycles on Linux and AWS / GCP cloud infrastructure.
- Track and improve engineering delivery performance using DORA Metrics (deployment frequency, lead time, change failure rate, MTTR).
- Automate operational tasks using Shell/Bash and Python scripting.
- Collaborate in Agile/Scrum teams and leverage modern AI developer tools to improve productivity.

Required Skills:
- GitLab CI/CD, GitHub Actions, Git workflows
- Docker, Docker Compose, Linux, Nginx, AWS or GCP
- SonarQube, automated testing, code quality gates
- Python and Shell/Bash scripting
- Exposure to Kubernetes and Terraform is a plus
- Good English and French communication, autonomy, rigor`,
  },
  {
    id: "ai-fullstack-engineer",
    label: "Junior AI & Full-Stack Engineer (TypeScript / Python)",
    roleFocus: "ai",
    language: "en",
    text: `Role: Junior AI & Full-Stack Software Engineer (Alternance - Sept. 2026)
Location: Paris, France

We are building next-generation enterprise AI assistants and agentic workflows.

Responsibilities:
- Develop end-to-end product features using TypeScript (React / Vue 3) on the frontend and Python (FastAPI / Django) + PostgreSQL on the backend.
- Design and orchestrate multi-step LLM agent pipelines using LangGraph, LangChain, Anthropic Claude API, and OpenAI API, including RAG and prompt engineering.
- Write clean, maintainable, well-tested code (pytest, API testing with Postman, systematic code reviews) and deploy via Docker and GitLab CI / GitHub Actions.
- Maintain active technology watch on LLM frameworks and agentic engineering patterns.

Requirements:
- Strong experience in Python (FastAPI, Django, Pydantic) and TypeScript (React or Vue 3)
- Hands-on experience with LangGraph, LangChain, OpenAI API, or Anthropic Claude API
- PostgreSQL, REST APIs, WebSockets, JWT authentication
- Docker, Git, CI/CD, Agile/Scrum (Jira)
- Bonus: Kubernetes, GraphQL, Rust`,
  },
  {
    id: "backend-python-cloud",
    label: "Backend Software Engineer (Python, APIs, AWS)",
    roleFocus: "backend",
    language: "en",
    text: `Role: Backend Software Engineer – Apprenticeship (12 months, Sept. 2026)
Location: Paris, France

Mission:
Build scalable, secure, high-reliability RESTful APIs and backend services powering data-intensive web applications.

Key Responsibilities:
- Architect and maintain backend APIs in Python (Django REST Framework, FastAPI) and Node.js backed by PostgreSQL and Redis/NoSQL stores.
- Integrate third-party services (payment gateways like Stripe, LLM APIs) and background task processing (Celery).
- Containerize backend services with Docker and deploy reliably to AWS (EC2, S3, Lambda) with automated CI/CD pipelines.
- Ensure high automated test coverage (pytest, Postman) and clean technical documentation.
- Automate operational workflows with Python and Bash to maximize system reliability.

Skills:
- Python, Django, FastAPI, Node.js
- PostgreSQL, MongoDB, DynamoDB, Redis
- Docker, AWS, CI/CD (GitHub Actions / GitLab CI)
- REST APIs, JWT/RBAC security, Stripe, Agile/Scrum`,
  },
];
