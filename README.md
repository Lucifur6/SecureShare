# SecureShare: Cloud-Native Secure Document Sharing Platform

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?style=flat&logo=FastAPI&logoColor=white)](https://fastapi.tiangolo.com)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11+-3776AB.svg?style=flat&logo=python&logoColor=white)](https://www.python.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB.svg?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%26%20Storage-3ECF8E.svg?style=flat&logo=supabase&logoColor=white)](https://supabase.com/)
[![DevSecOps](https://img.shields.io/badge/DevSecOps-Bandit%20%7C%20Semgrep%20%7C%20Safety-critical.svg)](https://github.com)

**SecureShare** is a cloud-native document sharing platform engineered for fine-grained access control, cryptographic file integrity, short-lived signed URL delivery, and proactive malware defense. Powered by a **FastAPI** backend, **React + Vite** single-page frontend, and **Supabase** (PostgreSQL + Private Object Storage), SecureShare protects sensitive files against unauthorized access, MIME spoofing, and link abuse.

---

## 1. System Architecture

```mermaid
flowchart TD
    Client["Web Client (React 19 + Vite SPA)"] -->|HTTPS + JWT Bearer| Ingress["FastAPI Application Gateway"]
    
    subgraph Security_Middleware["Security & Defense Layer"]
        Ingress --> RL["Rate Limiting Middleware\n(IP Sliding Window)"]
        RL --> SecHeaders["OWASP Security Headers\n(CSP, HSTS, X-Frame-Options)"]
        SecHeaders --> ReqLogger["Audit & Access Logger\n(X-Request-ID Correlation)"]
        ReqLogger --> JWTAuth["JWT Verification & Context"]
    end

    subgraph Core_Services["Validation & Threat Defense"]
        JWTAuth --> ValSvc["Multi-Layer File Validator\n- Filename Sanitization\n- Ext Whitelist: PDF, PNG, JPG, DOCX\n- Magic Bytes MIME Inspection\n- 25MB Hard Threshold"]
        ValSvc --> VirusScan["Malware & Heuristic Scanner\n(ClamAV + EICAR Signature Check)"]
        VirusScan --> HashEngine["SHA-256 Cryptographic Hasher"]
    end

    subgraph Cloud_Layer["Supabase Cloud & Storage Layer"]
        HashEngine -->|Private Bucket / UUID Keys| SupaStorage[("Supabase Storage\n'secure-files' Private Bucket\n(Short-Lived Signed URLs)")]
        HashEngine -->|Parameterized ORM Queries| SupaDB[("Supabase PostgreSQL 16\n(Users, Files, Shares, AuditLogs)")]
    end
```

---

## 2. Security Capabilities & Defense Controls

| Security Feature | Implementation Strategy | Threat Mitigated |
| :--- | :--- | :--- |
| **Private Cloud Storage** | Supabase Storage private bucket (`secure-files`) with time-limited signed URLs | Anonymous file enumeration & direct link scraping |
| **Granular Share Controls** | Recipient-scoped shares with configurable expiration timestamps, download quotas (`max_downloads`), and instant revocation | Unauthorized redistribution & persistent link exposure |
| **UUID Filename Masking** | Unpredictable UUID v4 object keys (`7c12d5ab-xxxx.pdf`), storing original display names in metadata | Path traversal & predictable object guessing |
| **MIME Spoofing Defense** | Deep Magic Byte inspection (`%PDF-`, `\x89PNG`, `\xFF\xD8\xFF`, OpenXML ZIP headers) | Malicious executables disguised as documents/images |
| **Hard Size Enforcement** | Streaming 25 MB upload limit enforced prior to storage persistence | Resource exhaustion & Denial of Service (DoS) |
| **Password Security** | Bcrypt password hashing (12 rounds) with strict complexity validation | Credential stuffing & rainbow table attacks |
| **JWT Session Isolation** | Dual-token architecture (short-lived Access + Refresh tokens) with `jti` replay tracking | Session hijacking & token replay |
| **Object-Level Access (IDOR)** | Strict owner and authorized-recipient verification on every metadata, download, share, and delete request | Insecure Direct Object References (BOLA/IDOR) |
| **Cryptographic Integrity** | SHA-256 file fingerprinting stored in PostgreSQL and logged on audit trails | Silent data corruption & tampering |
| **Malware Prevention** | Real-time ClamAV daemon socket integration with heuristic EICAR signature rejection | Malware & ransomware distribution |
| **SQL Injection Defense** | Strictly parameterized queries via SQLAlchemy 2.0 ORM expressions | SQL injection (SQLi) |
| **Tamper-Evident Auditing** | Persistent `audit_logs` table tracking registration, logins, uploads, shares, downloads, revocations, and deletions | Forensic investigation & compliance accountability |

---

## 3. Project Directory Structure

```text
SecureShare/
├── app/
│   ├── api/
│   │   ├── auth.py              # User registration, login, token refresh, logout
│   │   ├── upload.py            # POST /upload endpoint with full validation & scan pipeline
│   │   ├── files.py             # File listing, metadata, signed URL generation, deletion
│   │   ├── shares.py            # Share creation, quota enforcement, recipient access, revocation
│   │   └── users.py             # User profile management and personal audit log querying
│   ├── core/
│   │   ├── config.py            # Pydantic Settings loaded from environment variables
│   │   ├── security.py          # Bcrypt password hashing & JWT token utilities
│   │   └── exceptions.py        # Standardized HTTP error handlers (400–500)
│   ├── db/
│   │   ├── database.py          # SQLAlchemy engine, Session Pooler support, SQLite fallback
│   │   ├── models.py            # Declarative ORM models (User, FileRecord, Share, AuditLog)
│   │   └── crud.py              # Parameterized database access operations
│   ├── services/
│   │   ├── blob_service.py      # Supabase Storage client, signed URLs & local storage fallback
│   │   ├── encryption.py        # SHA-256 hashing & AES-256-GCM utilities
│   │   ├── validation.py        # Filename sanitization, extension & Magic Byte checks
│   │   └── virus_scan.py        # ClamAV daemon & heuristic malware scanning
│   ├── middleware/
│   │   ├── auth.py              # JWT authentication middleware & FastAPI dependencies
│   │   ├── logging.py           # Structured JSON access logging & OWASP security headers
│   │   └── rate_limit.py        # IP-based sliding window rate limiter
│   ├── schemas/
│   │   └── __init__.py          # Pydantic v2 request & response schemas
│   ├── utils/
│   │   ├── logger.py            # Audit and application logging configuration
│   │   └── helpers.py           # Shared helper utilities
│   └── main.py                  # FastAPI application entrypoint & lifespan initialization
│
├── frontend/                    # Single-Page Application (React 19 + Vite + TypeScript)
│   ├── src/                     # Components, auth context, dashboard, and API client
│   ├── package.json             # Frontend dependencies & npm scripts
│   └── vite.config.ts           # Vite bundler & dev server configuration
│
├── alembic/                     # Database schema migrations
│   ├── versions/                # Revision scripts
│   └── env.py                   # Alembic migration environment
│
├── tests/                       # Automated unit, integration & security test suite (75 tests)
│   ├── security/                # Auth bypass, IDOR, JWT tampering, SQLi, XSS, quota & rate limit tests
│   ├── conftest.py              # Isolated in-memory SQLite & local storage test fixtures
│   ├── test_api.py              # Core endpoint integration tests
│   ├── test_shares.py           # Sharing, download quota, and revocation tests
│   └── test_security.py         # Cryptographic & file validation security tests
│
├── .github/workflows/           # CI/CD DevSecOps workflows (SAST, SCA, Pytest)
├── Dockerfile                   # Multi-stage non-root production container
├── docker-compose.yml           # Containerized stack (FastAPI, PostgreSQL 16, ClamAV)
├── bandit.yaml                  # Bandit SAST configuration
├── .semgrep.yml                 # Semgrep static analysis rules
├── .safety-policy.yml           # Dependency vulnerability scanning policy
├── alembic.ini                  # Alembic CLI configuration
├── .env.example                 # Environment variable template
├── requirements.txt             # Locked Python dependencies
└── README.md                    # Project documentation
```

---

## 4. Local Development Setup

SecureShare runs as two decoupled services during local development: the **FastAPI backend** (`port 8000`) and the **React + Vite frontend** (`port 5173`).

### 4.1 Prerequisites
- **Python:** `3.11+` (`python --version`)
- **Node.js & npm:** `Node.js 18+` and `npm 9+` (`node -v`, `npm -v`)
- **Supabase Project:** Free-tier Supabase project with PostgreSQL enabled and a private Storage bucket named `secure-files` *(optional for offline testing—the backend automatically falls back to local SQLite and local disk storage if Supabase credentials are omitted)*

---

### 4.2 Terminal 1 — Start the FastAPI Backend

1. **Clone the repository and enter the root directory:**
   ```bash
   git clone https://github.com/Lucifur6/SecureShare.git
   cd SecureShare
   ```

2. **Create and activate a Python virtual environment:**
   ```bash
   # Linux / macOS:
   python3 -m venv .venv
   source .venv/bin/activate

   # Windows (PowerShell):
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

3. **Install dependencies:**
   ```bash
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

4. **Configure `.env`:**
   ```bash
   # Linux / macOS:
   cp .env.example .env

   # Windows (PowerShell):
   Copy-Item .env.example .env
   ```
   Update `.env` with a strong 64-character `SECRET_KEY` (`python -c "import secrets; print(secrets.token_hex(32))"`) and your Supabase credentials:
   ```env
   ENVIRONMENT=development
   SECRET_KEY=<your-64-char-hex-secret>
   AUTH_MODE=local

   # Supabase PostgreSQL (Session Pooler on port 5432)
   DATABASE_URL=postgresql+psycopg2://postgres.<project-ref>:<encoded-password>@<region>.pooler.supabase.com:5432/postgres?sslmode=require

   # Supabase Storage
   SUPABASE_URL=https://<project-ref>.supabase.co
   SUPABASE_ANON_KEY=<your-supabase-anon-key>
   SUPABASE_SERVICE_ROLE_KEY=<your-supabase-service-role-key>
   SUPABASE_STORAGE_BUCKET=secure-files

   CLAMAV_ENABLED=false
   ```

5. **Run the FastAPI server:**
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
   - Backend API: `http://localhost:8000`
   - Interactive Swagger UI: `http://localhost:8000/docs`
   - Health Probe: `http://localhost:8000/health`

---

### 4.3 Terminal 2 — Start the React Frontend

Open a **separate terminal window** while keeping Terminal 1 running:

```bash
cd frontend
npm install
npm run dev
```
- Web Application: `http://localhost:5173`

---

### 4.4 Containerized Execution (Docker Compose)

To run the backend, local PostgreSQL 16, and ClamAV antivirus daemon via Docker:

```bash
docker compose up --build -d
docker compose logs -f api
```

---

## 5. Cloud Deployment Architecture (Render + Netlify + Supabase)

SecureShare is designed for zero-cost full-stack cloud hosting:

| Layer | Platform | Configuration |
| :--- | :--- | :--- |
| **Frontend SPA** | **Netlify** | Base directory: `frontend` \| Build: `npm run build` \| Publish: `frontend/dist` |
| **Backend API** | **Render** | Runtime: Python 3 \| Build: `pip install -r requirements.txt` \| Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| **Database & Storage** | **Supabase** | Managed PostgreSQL 16 (Session Pooler, port `5432`) + Private Storage Bucket (`secure-files`) |

> **Note:** On Render's free tier, the backend service spins down after 15 minutes of inactivity and takes ~30–50 seconds to wake up on the initial request.

---

## 6. Testing & DevSecOps Verification

The test suite runs completely offline using an isolated in-memory SQLite database and local storage fallback (75 unit, integration, and security tests):

```bash
# Run full automated test suite
pytest -v

# Run SAST security scan (Bandit)
bandit -c bandit.yaml -r app/ -ll -v

# Run rule-based static analysis (Semgrep - Linux/macOS/WSL)
semgrep scan --config=.semgrep.yml app/

# Check dependencies for known CVEs
safety check -r requirements.txt
```
