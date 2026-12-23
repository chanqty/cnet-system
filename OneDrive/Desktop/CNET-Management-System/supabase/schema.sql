-- ============================================================================
-- C-NET MANAGEMENT SYSTEM - SUPABASE POSTGRESQL MASTER SCHEMA
-- Currency: Philippine Peso (₱) | Timezone: Asia/Manila
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ROLES & PERMISSIONS
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL, -- ADMIN, OWNER, HR, OFFICE_STAFF, TECHNICIAN
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role_id UUID REFERENCES roles(id),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- EMPLOYEES (22 Official Personnel including Christian Saruna)
CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    full_name VARCHAR(100) NOT NULL,
    position VARCHAR(100) NOT NULL, -- Admin, Owner, HR, Office Staff, Installer/Technician
    department VARCHAR(50) NOT NULL, -- Management, HR, Operations, Field
    base_salary NUMERIC(12, 2) DEFAULT 0.00,
    hourly_rate_default NUMERIC(8, 2) DEFAULT 80.00,
    contact_number VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- CLIENTS & ACCOUNTS
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_number VARCHAR(50) UNIQUE NOT NULL,
    client_name VARCHAR(150) NOT NULL,
    address TEXT NOT NULL,
    contact_number VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- REPAIR JOBS & 20-MINUTE COMPLIANCE RULE
CREATE TABLE repair_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_reference VARCHAR(50) UNIQUE NOT NULL,
    client_id UUID REFERENCES clients(id),
    problem_details TEXT NOT NULL,
    priority VARCHAR(20) DEFAULT 'NORMAL', -- NORMAL, PRIORITY (Mainline/Child Nap)
    is_mainline_or_child_nap BOOLEAN DEFAULT FALSE,
    num_technicians_needed INT DEFAULT 1,
    assigned_technician_id UUID REFERENCES employees(id),
    status VARCHAR(30) DEFAULT 'PENDING', -- PENDING, ASSIGNED, IN_PROGRESS, RAISE_OPEN, COMPLETED, CANCELLED
    assigned_at TIMESTAMP WITH TIME ZONE,
    compliance_deadline TIMESTAMP WITH TIME ZONE, -- 20-minute rule
    raise_opened_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- INSTALLATION JOBS (Team Rotation)
CREATE TABLE installation_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_reference VARCHAR(50) UNIQUE NOT NULL,
    client_id UUID REFERENCES clients(id),
    status VARCHAR(30) DEFAULT 'INQUIRE_ONLY', -- INQUIRE_ONLY, FOR_INSTALLATION, RESCHEDULED, CANCELLED
    scheduled_date TIMESTAMP WITH TIME ZONE,
    team_id UUID,
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- TECHNICIAN ASSIGNMENTS & RAISE
CREATE TABLE technician_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    repair_job_id UUID REFERENCES repair_jobs(id),
    technician_id UUID REFERENCES employees(id),
    assignment_type VARCHAR(30) DEFAULT 'ROTATION', -- ROTATION, RAISE_ACCEPTED
    status VARCHAR(30) DEFAULT 'ACTIVE', -- ACTIVE, COMPLETED, REJECTED
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- JOB TIME LOGS (Time In / Time Out & Hourly Rate Splitting: 9-11am @ ₱90, 11:01am+ @ ₱80)
CREATE TABLE job_time_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    technician_id UUID REFERENCES employees(id) NOT NULL,
    repair_job_id UUID REFERENCES repair_jobs(id),
    work_date DATE NOT NULL,
    time_in TIMESTAMP WITH TIME ZONE NOT NULL,
    time_out TIMESTAMP WITH TIME ZONE,
    total_hours NUMERIC(6, 2) DEFAULT 0.00,
    hours_9_to_11 NUMERIC(6, 2) DEFAULT 0.00, -- @ ₱90
    hours_after_11 NUMERIC(6, 2) DEFAULT 0.00, -- @ ₱80
    calculated_salary NUMERIC(10, 2) DEFAULT 0.00,
    incentives NUMERIC(10, 2) DEFAULT 0.00,
    deductions NUMERIC(10, 2) DEFAULT 0.00,
    net_daily_salary NUMERIC(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ATTENDANCE & LEAVE / OT
CREATE TABLE attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id) NOT NULL,
    work_date DATE NOT NULL,
    time_in TIMESTAMP WITH TIME ZONE,
    time_out TIMESTAMP WITH TIME ZONE,
    status VARCHAR(30) DEFAULT 'PRESENT', -- PRESENT, LATE, ABSENT, UNDERTIME
    late_minutes INT DEFAULT 0,
    undertime_minutes INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE leave_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    leave_type VARCHAR(50) NOT NULL, -- SICK, VACATION, EMERGENCY
    reason TEXT NOT NULL,
    status VARCHAR(30) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED
    approved_by UUID REFERENCES employees(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE overtime_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id) NOT NULL,
    work_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    reason TEXT NOT NULL,
    expected_tasks TEXT NOT NULL,
    status VARCHAR(30) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED
    approved_by UUID REFERENCES employees(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- HOLIDAYS & PAYROLL
CREATE TABLE holidays (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    holiday_name VARCHAR(150) NOT NULL,
    holiday_date DATE NOT NULL,
    category VARCHAR(50) NOT NULL, -- REGULAR, SPECIAL_NON_WORKING, SPECIAL_WORKING, COMPANY
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE employee_benefits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id) NOT NULL,
    sss_number VARCHAR(50),
    philhealth_number VARCHAR(50),
    pagibig_number VARCHAR(50),
    thirteenth_month_pay NUMERIC(12, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE payroll (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id) NOT NULL,
    cutoff_start DATE NOT NULL,
    cutoff_end DATE NOT NULL,
    basic_salary NUMERIC(12, 2) DEFAULT 0.00,
    technician_earnings NUMERIC(12, 2) DEFAULT 0.00,
    overtime_pay NUMERIC(12, 2) DEFAULT 0.00,
    holiday_pay NUMERIC(12, 2) DEFAULT 0.00,
    incentives NUMERIC(12, 2) DEFAULT 0.00,
    statutory_deductions NUMERIC(12, 2) DEFAULT 0.00,
    adjustments NUMERIC(12, 2) DEFAULT 0.00,
    gross_pay NUMERIC(12, 2) DEFAULT 0.00,
    net_pay NUMERIC(12, 2) DEFAULT 0.00,
    payment_status VARCHAR(30) DEFAULT 'UNPAID', -- UNPAID, PAID
    payment_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- COLLECTIONS & XENDIT
CREATE TABLE collections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    collection_reference VARCHAR(50) UNIQUE NOT NULL,
    account_number VARCHAR(50) NOT NULL,
    client_name VARCHAR(150) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    collection_date DATE NOT NULL,
    payment_month VARCHAR(20) NOT NULL,
    payment_method VARCHAR(30) NOT NULL, -- CASH_WITH_OR, CASH_VOUCHER, XENDIT
    or_number VARCHAR(50),
    cash_voucher_number VARCHAR(50),
    xendit_reference VARCHAR(100),
    collected_by UUID REFERENCES employees(id) NOT NULL,
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE xendit_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    xendit_reference VARCHAR(100) UNIQUE NOT NULL,
    account_number VARCHAR(50) NOT NULL,
    client_name VARCHAR(150) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    transaction_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(30) DEFAULT 'PENDING', -- SUCCESSFUL, PENDING, FAILED, REFUNDED
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- CASH REMITTANCES & DENOMINATIONS
CREATE TABLE remittances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    remittance_reference VARCHAR(50) UNIQUE NOT NULL,
    remitted_by UUID REFERENCES employees(id) NOT NULL,
    received_by UUID REFERENCES employees(id),
    approved_by UUID REFERENCES employees(id),
    total_amount NUMERIC(12, 2) NOT NULL,
    actual_received_amount NUMERIC(12, 2) DEFAULT 0.00,
    status VARCHAR(30) DEFAULT 'PENDING', -- PENDING, RECEIVED, APPROVED, DISCREPANCY
    remittance_type VARCHAR(30) DEFAULT 'DAILY_STAFF', -- DAILY_STAFF, MAMA_CASH, WEEKLY_BEN
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE denominations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    remittance_id UUID REFERENCES remittances(id) ON DELETE CASCADE,
    bill_1000 INT DEFAULT 0,
    bill_500 INT DEFAULT 0,
    bill_200 INT DEFAULT 0,
    bill_100 INT DEFAULT 0,
    coin_50 INT DEFAULT 0,
    coin_20 INT DEFAULT 0,
    coin_10 INT DEFAULT 0,
    coin_5 INT DEFAULT 0,
    coin_1 INT DEFAULT 0,
    total_denomination_amount NUMERIC(12, 2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- EXPENSES & CASH LEDGER
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    expense_reference VARCHAR(50) UNIQUE NOT NULL,
    expense_date DATE NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    paid_by UUID REFERENCES employees(id) NOT NULL,
    approved_by UUID REFERENCES employees(id),
    receipt_proof_url TEXT,
    status VARCHAR(30) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- MAMA CASH & BEN CREDIT
CREATE TABLE mama_cash_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_reference VARCHAR(50) UNIQUE NOT NULL,
    account_number VARCHAR(50) NOT NULL,
    client_name VARCHAR(150) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    payment_month VARCHAR(20) NOT NULL,
    collection_date DATE NOT NULL,
    collected_by UUID REFERENCES employees(id) NOT NULL,
    or_number VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE ben_credit_ledger (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    previous_balance NUMERIC(12, 2) DEFAULT 0.00,
    additional_credit NUMERIC(12, 2) DEFAULT 0.00,
    credit_applied NUMERIC(12, 2) DEFAULT 0.00,
    updated_balance NUMERIC(12, 2) DEFAULT 0.00,
    transaction_date DATE NOT NULL,
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- AUDIT LOGS & NOTIFICATIONS
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    details TEXT,
    ip_address VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- INITIAL SEED DATA (ROLES & 22 OFFICIAL PERSONNEL)
-- ============================================================================

INSERT INTO roles (name, description) VALUES
('ADMIN', 'Full system access and management'),
('OWNER', 'Financial monitoring and final approval'),
('HR', 'Personnel, attendance, payroll, and cash verification'),
('OFFICE_STAFF', 'Client encoding, collections, and remittances'),
('TECHNICIAN', 'Field repair, installation, and time tracking');

-- Seed Official Personnel
-- Admin: Sarah
-- Owner: Ben
-- HR: Jenevieve Cayetona
-- Office Staff: Mc Loba, Jean Tacrutan
-- Technicians: 17 Personnel (including Christian Saruna)

INSERT INTO employees (full_name, position, department, base_salary) VALUES
('Sarah', 'Admin', 'Management', 45000.00),
('Ben', 'Owner', 'Management', 0.00),
('Jenevieve Cayetona', 'HR', 'HR', 30000.00),
('Mc Loba', 'Office Staff', 'Operations', 18000.00),
('Jean Tacrutan', 'Office Staff', 'Operations', 18000.00),
('Ranie Echaluce', 'Technician', 'Field', 15000.00),
('Jervis Bernardino', 'Technician', 'Field', 15000.00),
('Janjan Berania', 'Technician', 'Field', 15000.00),
('Kenchie Berania', 'Technician', 'Field', 15000.00),
('Edgar Echaluce', 'Technician', 'Field', 15000.00),
('Jayson Echaluce', 'Technician', 'Field', 15000.00),
('Jay Ar Echaluce', 'Technician', 'Field', 15000.00),
('Elmer Orosco', 'Technician', 'Field', 15000.00),
('Joel Cabanisan', 'Technician', 'Field', 15000.00),
('Joshua Barrientos', 'Technician', 'Field', 15000.00),
('Jayvee Barrientos', 'Technician', 'Field', 15000.00),
('Justin Saruna', 'Technician', 'Field', 15000.00),
('Louie Badiango', 'Technician', 'Field', 15000.00),
('Liu Badiango', 'Technician', 'Field', 15000.00),
('Kier Guevarra', 'Technician', 'Field', 15000.00),
('Carl James Echaluce', 'Technician', 'Field', 15000.00),
('Christian Saruna', 'Technician', 'Field', 15000.00);
