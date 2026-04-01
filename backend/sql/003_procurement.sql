-- 4.2 Procurement Management System

CREATE TABLE IF NOT EXISTS procurement_requests (
  request_id SERIAL PRIMARY KEY,
  department_id INTEGER REFERENCES departments(department_id),
  requested_by INTEGER REFERENCES users(user_id),
  requested_date TIMESTAMP DEFAULT NOW(),
  justification TEXT NOT NULL,
  total_estimate NUMERIC(15,2),
  status VARCHAR(30) DEFAULT 'DRAFT'
    CHECK (status IN ('DRAFT','SUBMITTED','DEPT_APPROVED','PROC_REVIEW','DG_APPROVED','REJECTED','PO_ISSUED'))
);

CREATE TABLE IF NOT EXISTS procurement_items (
  item_id SERIAL PRIMARY KEY,
  request_id INTEGER REFERENCES procurement_requests(request_id),
  item_name VARCHAR(200) NOT NULL,
  unit_type VARCHAR(50) NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL,
  quantity NUMERIC(10,2) NOT NULL,
  total_price NUMERIC(15,2) GENERATED ALWAYS AS (quantity * unit_price) STORED
);

CREATE TABLE IF NOT EXISTS approval_steps (
  step_id SERIAL PRIMARY KEY,
  request_id INTEGER REFERENCES procurement_requests(request_id),
  step_order INTEGER NOT NULL,
  approver_role VARCHAR(50) NOT NULL,
  approver_id INTEGER REFERENCES users(user_id),
  decision VARCHAR(20) CHECK (decision IN ('PENDING','APPROVED','REJECTED')),
  comments TEXT,
  decided_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vendors (
  vendor_id SERIAL PRIMARY KEY,
  vendor_name VARCHAR(200) NOT NULL,
  contact_name VARCHAR(150),
  phone VARCHAR(50),
  email VARCHAR(160),
  address TEXT,
  tax_id VARCHAR(100),
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS purchase_orders (
  po_id SERIAL PRIMARY KEY,
  request_id INTEGER REFERENCES procurement_requests(request_id),
  vendor_id INTEGER REFERENCES vendors(vendor_id),
  po_number VARCHAR(50) UNIQUE NOT NULL,
  issue_date TIMESTAMP DEFAULT NOW(),
  deliver_date DATE,
  deliver_status VARCHAR(30) DEFAULT 'PENDING'
    CHECK (deliver_status IN ('PENDING','PARTIAL','DELIVERED')),
  payment_status VARCHAR(30) DEFAULT 'UNPAID'
    CHECK (payment_status IN ('UNPAID','PARTIAL','PAID')),
  total_amount NUMERIC(15,2)
);

