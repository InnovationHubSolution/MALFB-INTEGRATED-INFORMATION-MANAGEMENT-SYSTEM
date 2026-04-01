-- 4.3 Project Management System

CREATE TABLE IF NOT EXISTS projects (
  project_id SERIAL PRIMARY KEY,
  project_title VARCHAR(300) NOT NULL,
  department_id INTEGER REFERENCES departments(department_id),
  project_manager INTEGER REFERENCES users(user_id),
  location VARCHAR(200),
  province VARCHAR(100),
  budget NUMERIC(15,2),
  funding_source VARCHAR(200),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(30) DEFAULT 'PLANNED'
    CHECK (status IN ('PLANNED','ACTIVE','DELAYED','COMPLETED','CANCELLED')),
  risk_flag BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS milestones (
  milestone_id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(project_id),
  milestone_name VARCHAR(200) NOT NULL,
  unit_type VARCHAR(50),
  target_date DATE NOT NULL,
  completion_status VARCHAR(20) DEFAULT 'PENDING'
    CHECK (completion_status IN ('PENDING','IN_PROGRESS','COMPLETED','OVERDUE')),
  completion_date DATE,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS project_funding (
  funding_id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(project_id),
  amount_allocated NUMERIC(15,2) NOT NULL,
  amount_disbursed NUMERIC(15,2) DEFAULT 0,
  balance NUMERIC(15,2) GENERATED ALWAYS AS (amount_allocated - amount_disbursed) STORED,
  last_updated TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS project_documents (
  document_id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(project_id),
  file_name VARCHAR(300) NOT NULL,
  file_url TEXT NOT NULL,
  uploaded_date TIMESTAMP DEFAULT NOW(),
  uploaded_by INTEGER REFERENCES users(user_id)
);

