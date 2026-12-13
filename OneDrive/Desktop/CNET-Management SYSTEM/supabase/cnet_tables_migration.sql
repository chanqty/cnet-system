-- ============================================================================
-- C-NET MANAGEMENT SYSTEM - SUPABASE MIGRATION SQL
-- Copy and paste this script into your Supabase SQL Editor (SQL icon on the left sidebar)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. EMPLOYEES TABLE (Stores all 22 official personnel including Christian Saruna - Developer)
CREATE TABLE IF NOT EXISTS employees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(100) NOT NULL,
    position VARCHAR(100) NOT NULL,
    department VARCHAR(50) NOT NULL,
    role VARCHAR(30) NOT NULL, -- ADMIN, OWNER, HR, OFFICE_STAFF, TECHNICIAN
    base_salary NUMERIC(12, 2) DEFAULT 0.00,
    hourly_rate_default NUMERIC(8, 2) DEFAULT 80.00,
    contact_number VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. REPAIR JOBS TABLE (Operations & 20-Minute Compliance Rule)
CREATE TABLE IF NOT EXISTS repair_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_reference VARCHAR(50) UNIQUE NOT NULL,
    client_name VARCHAR(150) NOT NULL,
    problem_details TEXT NOT NULL,
    priority VARCHAR(20) DEFAULT 'NORMAL', -- NORMAL, PRIORITY
    status VARCHAR(30) DEFAULT 'ASSIGNED', -- ASSIGNED, IN_PROGRESS, COMPLETED
    assigned_technician VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. COLLECTIONS TABLE (Daily Client Payments, OR, Xendit)
CREATE TABLE IF NOT EXISTS collections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    collection_reference VARCHAR(50) UNIQUE NOT NULL,
    account_number VARCHAR(50) NOT NULL,
    client_name VARCHAR(150) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    collection_date DATE NOT NULL,
    payment_month VARCHAR(20) NOT NULL,
    payment_method VARCHAR(30) NOT NULL, -- CASH_WITH_OR, CASH_VOUCHER, XENDIT
    or_number VARCHAR(50),
    collected_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. REMITTANCES TABLE (Cash Turnover to HR & Ben)
CREATE TABLE IF NOT EXISTS remittances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    remittance_reference VARCHAR(50) UNIQUE NOT NULL,
    remitted_by VARCHAR(100) NOT NULL,
    total_amount NUMERIC(12, 2) NOT NULL,
    status VARCHAR(30) DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. EXPENSES TABLE
CREATE TABLE IF NOT EXISTS expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    expense_reference VARCHAR(50) UNIQUE NOT NULL,
    expense_date DATE NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    status VARCHAR(30) DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- SEED DATA: 22 OFFICIAL PERSONNEL (INCLUDING CHRISTIAN SARUNA - DEVELOPER)
-- ============================================================================

INSERT INTO employees (full_name, position, department, role, base_salary) VALUES
('Sarah', 'Admin', 'Management', 'ADMIN', 45000.00),
('Ben', 'Owner', 'Management', 'OWNER', 0.00),
('Jenevieve Cayetona', 'HR', 'HR', 'HR', 30000.00),
('Mc Loba', 'Office Staff', 'Operations', 'OFFICE_STAFF', 18000.00),
('Jean Tacrutan', 'Office Staff', 'Operations', 'OFFICE_STAFF', 18000.00),
('Ranie Echaluce', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Jervis Bernardino', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Janjan Berania', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Kenchie Berania', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Edgar Echaluce', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Jayson Echaluce', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Jay Ar Echaluce', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Elmer Orosco', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Joel Cabanisan', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Joshua Barrientos', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Jayvee Barrientos', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Justin Saruna', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Louie Badiango', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Liu Badiango', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Kier Guevarra', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Carl James Echaluce', 'Technician', 'Field', 'TECHNICIAN', 15000.00),
('Christian Saruna', 'Developer', 'Field', 'TECHNICIAN', 15000.00)
ON CONFLICT DO NOTHING;
