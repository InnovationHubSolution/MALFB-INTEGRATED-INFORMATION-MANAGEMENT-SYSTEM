-- 4.5 Annual Business Plan Performance Tracker

CREATE TABLE IF NOT EXISTS programs (
  program_id SERIAL PRIMARY KEY,
  program_name VARCHAR(300) NOT NULL,
  plan_year INTEGER NOT NULL,
  department_id INTEGER REFERENCES departments(department_id)
);

CREATE TABLE IF NOT EXISTS activities (
  activity_id SERIAL PRIMARY KEY,
  program_id INTEGER REFERENCES programs(program_id),
  activity_name VARCHAR(300) NOT NULL,
  activity_description TEXT,
  responsible_unit VARCHAR(200),
  reporting_frequency VARCHAR(30)
    CHECK (reporting_frequency IN ('MONTHLY','QUARTERLY','ANNUALLY'))
);

CREATE TABLE IF NOT EXISTS kpis (
  kpi_id SERIAL PRIMARY KEY,
  activity_id INTEGER REFERENCES activities(activity_id),
  kpi_name VARCHAR(300) NOT NULL,
  target_value NUMERIC(16,4) NOT NULL,
  unit VARCHAR(100),
  baseline_value NUMERIC(16,4)
);

CREATE TABLE IF NOT EXISTS performance_log (
  log_id SERIAL PRIMARY KEY,
  kpi_id INTEGER REFERENCES kpis(kpi_id),
  actual_value NUMERIC(15,4) NOT NULL,
  update_date DATE NOT NULL,
  completion_percentage NUMERIC(5,2)
    GENERATED ALWAYS AS (
      LEAST(
        CASE
          WHEN actual_value IS NULL THEN 0
          WHEN (SELECT target_value FROM kpis k WHERE k.kpi_id = performance_log.kpi_id) = 0
            THEN 0
          ELSE (actual_value /
            (SELECT target_value FROM kpis k WHERE k.kpi_id = performance_log.kpi_id)
          ) * 100
        END,
        100
      )
    ) STORED,
  updated_by INTEGER REFERENCES users(user_id),
  remarks TEXT
);

