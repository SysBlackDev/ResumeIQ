# ResumeIQ
An app that automatically assesses resumes against job postings and provides structured, scored feedback.

## What it does

Users upload a PDF resume and optionally provide a job title and job description. The app then:

- Checks that the CV contains all required sections (contact info, education, work experience, skills, certifications, languages, and legal data-handling consent)
- Validates file naming conventions
- Assesses how well the CV matches the provided job posting
- Returns a scored report with pass/fail results per section and actionable improvement suggestions

The goal is to let candidates self-assess their CV before submitting it, getting structured feedback without needing a human recruiter.

## How it works

1. The user uploads a PDF through the web interface, optionally adding a job title and description
2. The backend converts each page of the PDF into an image
3. Each image is passed to a local LLM that extracts the text (OCR)
4. A second LLM pass analyzes the extracted text to detect which required CV sections are present
5. If a job posting was provided, the full CV text is compared to it and the model returns an affinity assessment along with improvement suggestions
6. Results are scored and displayed to the user in a structured report

All LLM inference runs locally, no data is sent to external services.

## Tech stack

- **Frontend**: Next.js, TypeScript, Tailwind CSS
- **Backend**: Java, Spring Boot
- **LLM runtime**: Ollama (local inference)
- **Containerization**: Docker, Docker Compose

## Getting started

**Prerequisites:**
- Docker
- Ollama running locally on port `11434`

**Start the app:**

```bash
docker compose up --build
```

The frontend will be available at `http://localhost:3000`.
