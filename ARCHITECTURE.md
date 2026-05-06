# Hybrid Local Listings Manager Architecture

## 1. Full Architecture Diagram

```mermaid
graph TD
    Client[Web Browser / React SPA]
    
    %% API Gateway / Backend
    subgraph Backend Server [Express.js Backend]
        API_Routes[API Routes]
        AuthService[Auth Service JWT]
        BusinessService[Business Service]
        ListingEngine[Hybrid Distribution Engine]
        TaskService[Manual Task Service]
        
        API_Routes --> AuthService
        API_Routes --> BusinessService
        API_Routes --> ListingEngine
        API_Routes --> TaskService
    end

    %% Database
    subgraph Database [PostgreSQL / Relational DB]
        DB[(SQL DB)]
    end

    %% External Systems
    subgraph External Platforms
        Google[Google Business API]
        Facebook[Facebook Graph API]
        Apple[Apple Maps]
        Manual[Manual Staff Workflows]
    end

    %% Flow
    Client -- "HTTPS / REST" --> API_Routes
    AuthService --> DB
    BusinessService --> DB
    ListingEngine --> DB
    TaskService --> DB

    ListingEngine -- "Automated API Calls" --> Google
    ListingEngine -- "Automated API Calls" --> Facebook
    ListingEngine -- "Queue / Trigger" --> Manual
    Manual -- "Staff Updates Task" --> TaskService
```

## 2. Database Schema (Relational / SQL)

```sql
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'owner', -- 'owner', 'admin', 'staff'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE businesses (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id),
    name TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    email TEXT,
    website TEXT,
    category TEXT,
    description TEXT,
    logo TEXT,   
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE listings (
    id TEXT PRIMARY KEY,
    business_id TEXT REFERENCES businesses(id),
    platform TEXT NOT NULL, -- 'google', 'facebook', 'apple', 'yelp'
    status TEXT DEFAULT 'pending', -- 'pending', 'live', 'failed'
    type TEXT, -- 'api', 'manual'
    external_id TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tasks (
    id TEXT PRIMARY KEY,
    listing_id TEXT REFERENCES listings(id),
    assigned_to_user_id TEXT REFERENCES users(id),
    status TEXT DEFAULT 'pending', -- 'pending', 'in_progress', 'completed'
    proof_url TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE api_logs (
    id TEXT PRIMARY KEY,
    listing_id TEXT REFERENCES listings(id),
    request_payload TEXT,
    response_payload TEXT,
    status_code INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE activity_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id),
    action TEXT NOT NULL,
    target_type TEXT,
    target_id TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 3. Core Distribution Engine Logic

The Hybrid Distribution Engine handles the routing of listings based on platform capabilities.

1. **Submission Event**: A user submits a new business.
2. **Platform Evaluation**: The engine iterates through the target platforms (Google, Facebook, Apple, Yelp).
3. **Routing**:
    - **API Available (e.g., Google Business)**: 
        - Creates a job in the automated queue.
        - Transforms business data to platform-specific schema.
        - Executes HTTP request to external API.
        - Parses response and updates `listing` status to `live` or `failed`.
        - Logs outcome in `api_logs`.
    - **API Unavailable / Constrained (e.g., Apple Maps, Niche Directories)**:
        - Creates a `task` record assigned to an internal staff member queue.
        - Sets listing status to `pending`.
    - **Semi-Automated (e.g., specific directories without CAPTCHA)**:
        - Creates a job for an internal scraper/headless browser.
4. **Task Completion Hook**: When a staff member completes a manual `task` (providing a proof URL), the associated `listing` status is automatically updated to `live`.

## 4. Deployment Guide

Since this environment leverages Vite + Express in a unified container, deployment outside this system usually involves splitting the layers or deploying the container as-is.

### Cloud Run / Docker (Recommended)
1. Write a `Dockerfile` that builds the Vite frontend and starts the Express backend.
2. Build the image: `docker build -t hybrid-listings-manager .`
3. Deploy to Google Cloud Run, AWS AppRunner, or similar container environments.
4. Ensure environment variables (`JWT_SECRET`, database credentials) are set in the cloud provider's secret manager.

### Vercel (Frontend) + Render/Supabase (Backend)
1. Ensure the API routes are split into serverless functions (if using Next.js instead of Express). 
2. Point the frontend build step to `npm run build` and publish the `dist/` block.
3. Host the database on an external Postgres provider like RDS or Supabase.
