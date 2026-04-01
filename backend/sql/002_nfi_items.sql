-- 4.1 Non-Food Items (NFI) Management System

CREATE TABLE IF NOT EXISTS items (
  item_id SERIAL PRIMARY KEY,
  item_code VARCHAR(50) UNIQUE NOT NULL,
  item_name VARCHAR(200) NOT NULL,
  category VARCHAR(100) NOT NULL,
  unit_type VARCHAR(50) NOT NULL,
  description TEXT,
  low_stock_threshold INTEGER DEFAULT 10,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS warehouses (
  warehouse_id SERIAL PRIMARY KEY,
  location_name VARCHAR(200) NOT NULL,
  province VARCHAR(100),
  contact_person VARCHAR(150)
);

CREATE TABLE IF NOT EXISTS stock (
  stock_id SERIAL PRIMARY KEY,
  item_id INTEGER REFERENCES items(item_id),
  warehouse_id INTEGER REFERENCES warehouses(warehouse_id),
  quantity_available INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (item_id, warehouse_id)
);

CREATE TABLE IF NOT EXISTS stock_movements (
  movement_id SERIAL PRIMARY KEY,
  item_id INTEGER REFERENCES items(item_id),
  warehouse_id INTEGER REFERENCES warehouses(warehouse_id),
  movement_type VARCHAR(20) CHECK (movement_type IN ('IN', 'OUT', 'TRANSFER')),
  quantity INTEGER NOT NULL,
  issue_request_id INTEGER REFERENCES issue_requests(request_id),
  recorded_by INTEGER REFERENCES users(user_id),
  approved_by INTEGER REFERENCES users(user_id),
  movement_date TIMESTAMP DEFAULT NOW(),
  notes TEXT
);

CREATE TABLE IF NOT EXISTS issue_requests (
  request_id SERIAL PRIMARY KEY,
  item_id INTEGER REFERENCES items(item_id),
  quantity INTEGER NOT NULL,
  requested_by INTEGER REFERENCES users(user_id),
  issued_to VARCHAR(200),
  department_id INTEGER REFERENCES departments(department_id),
  status VARCHAR(20) DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'APPROVED', 'ISSUED', 'REJECTED')),
  approved_by INTEGER REFERENCES users(user_id),
  request_date TIMESTAMP DEFAULT NOW(),
  issue_date TIMESTAMP
);


