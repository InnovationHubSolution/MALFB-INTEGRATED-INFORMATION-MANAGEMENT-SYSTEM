-- 4.4 Executive Meetings To-Do List Management System

CREATE TABLE IF NOT EXISTS meetings (
  meeting_id SERIAL PRIMARY KEY,
  meeting_title VARCHAR(300) NOT NULL,
  meeting_date TIMESTAMP NOT NULL,
  location VARCHAR(200),
  chaired_by INTEGER REFERENCES users(user_id),
  participants JSONB,
  agenda TEXT,
  minutes_url TEXT,
  created_by INTEGER REFERENCES users(user_id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tasks (
  task_id SERIAL PRIMARY KEY,
  meeting_id INTEGER REFERENCES meetings(meeting_id),
  task_title VARCHAR(300) NOT NULL,
  task_description TEXT NOT NULL,
  assigned_to INTEGER REFERENCES users(user_id),
  deadline DATE NOT NULL,
  priority VARCHAR(20) DEFAULT 'MEDIUM'
    CHECK (priority IN ('LOW','MEDIUM','HIGH','CRITICAL')),
  status VARCHAR(20) DEFAULT 'PENDING'
    CHECK (status IN ('PENDING','IN_PROGRESS','COMPLETED','OVERDUE')),
  completion_notes TEXT,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

