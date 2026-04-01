-- 4.6 Farm-to-Public Institution Food Supply Tracking System (FPIFSTS)

CREATE TABLE IF NOT EXISTS institutions (
  institution_id SERIAL PRIMARY KEY,
  institution_name VARCHAR(300) NOT NULL,
  institution_type VARCHAR(50)
    CHECK (institution_type IN ('SCHOOL','HOSPITAL','HEALTH_CENTRE','CORRECTIONAL','BOARDING','DISASTER_RELIEF')),
  location VARCHAR(200),
  province VARCHAR(100),
  population_size INTEGER,
  contact_person VARCHAR(150),
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS food_items (
  food_id SERIAL PRIMARY KEY,
  food_name VARCHAR(200) NOT NULL,
  category VARCHAR(50)
    CHECK (category IN ('PROTEIN','FRUIT','VEGETABLE','STAPLE','OTHER')),
  unit_type VARCHAR(30)
    CHECK (unit_type IN ('KG','PIECES','CARTONS','LITRES'))
);

CREATE TABLE IF NOT EXISTS suppliers (
  supplier_id SERIAL PRIMARY KEY,
  supplier_name VARCHAR(200) NOT NULL,
  supplier_type VARCHAR(50)
    CHECK (supplier_type IN ('LOCAL_FARMER','COOPERATIVE','MARKET','DISTRIBUTOR')),
  province VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS purchase_records (
  purchase_id SERIAL PRIMARY KEY,
  institution_id INTEGER REFERENCES institutions(institution_id),
  food_id INTEGER REFERENCES food_items(food_id),
  supplier_id INTEGER REFERENCES suppliers(supplier_id),
  quantity NUMERIC(12,4) NOT NULL,
  unit_price NUMERIC(12,2) NOT NULL,
  total_cost NUMERIC(15,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  purchase_date DATE NOT NULL,
  delivery_location VARCHAR(200),
  recorded_by INTEGER REFERENCES users(user_id),
  remarks TEXT
);

