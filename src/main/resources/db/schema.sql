-- ========================================
-- AchieveHub Database Schema
-- ========================================
-- PostgreSQL database schema for AchieveHub
-- This file is for reference only - Hibernate will auto-create tables
-- You can also run this manually if needed

-- ========================================
-- Create Database (run as postgres user)
-- ========================================
CREATE DATABASE achievehub;
CREATE USER achievehub_user WITH PASSWORD 'achievehub123';
GRANT ALL PRIVILEGES ON DATABASE achievehub TO achievehub_user;

-- Connect to achievehub database
\c achievehub;

-- Grant schema privileges (PostgreSQL 15+)
GRANT ALL ON SCHEMA public TO achievehub_user;

-- ========================================
-- Users Table
-- ========================================
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,  -- BCrypt hash
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('STUDENT', 'TEACHER', 'ADMIN')),
    phone_number VARCHAR(15),
    class_or_department VARCHAR(50),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for faster queries
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_class_or_department ON users(class_or_department);

-- ========================================
-- Achievements Table
-- ========================================
CREATE TABLE achievements (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL CHECK (category IN (
        'ACADEMIC', 'SPORTS', 'CULTURAL', 'TECHNICAL', 'SOCIAL', 
        'LEADERSHIP', 'PROJECT', 'COMPETITION', 'CERTIFICATION', 'OTHER'
    )),
    achievement_date DATE NOT NULL,
    student_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    verified_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    awarding_organization VARCHAR(200),
    level VARCHAR(30) CHECK (level IN (
        'SCHOOL', 'INTER_SCHOOL', 'DISTRICT', 'STATE', 'NATIONAL', 'INTERNATIONAL', 'ONLINE'
    )),
    position VARCHAR(50),
    file_id BIGINT REFERENCES file_metadata(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for faster queries
CREATE INDEX idx_achievements_student_id ON achievements(student_id);
CREATE INDEX idx_achievements_category ON achievements(category);
CREATE INDEX idx_achievements_status ON achievements(status);
CREATE INDEX idx_achievements_achievement_date ON achievements(achievement_date);
CREATE INDEX idx_achievements_verified_by ON achievements(verified_by);
CREATE INDEX idx_achievements_level ON achievements(level);

-- ========================================
-- File Metadata Table
-- ========================================
CREATE TABLE file_metadata (
    id BIGSERIAL PRIMARY KEY,
    file_name VARCHAR(255) NOT NULL,
    stored_file_name VARCHAR(255) NOT NULL UNIQUE,
    file_path VARCHAR(500) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    storage_type VARCHAR(20) NOT NULL CHECK (storage_type IN ('LOCAL', 'S3')),
    s3_bucket_name VARCHAR(100),
    s3_region VARCHAR(50),
    uploaded_by BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    description TEXT,
    is_public BOOLEAN NOT NULL DEFAULT FALSE
);

-- Indexes
CREATE INDEX idx_file_metadata_uploaded_by ON file_metadata(uploaded_by);
CREATE INDEX idx_file_metadata_storage_type ON file_metadata(storage_type);
CREATE INDEX idx_file_metadata_content_type ON file_metadata(content_type);

-- ========================================
-- Sample Data for Testing
-- ========================================

-- Insert sample users (passwords are BCrypt hashed "password123")
INSERT INTO users (username, email, password, full_name, role, class_or_department, phone_number) VALUES
('student1', 'student1@school.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Riya Shah', 'STUDENT', '10th A', '9876543210'),
('student2', 'student2@school.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Amit Kumar', 'STUDENT', '10th B', '9876543211'),
('student3', 'student3@school.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Priya Patel', 'STUDENT', '10th A', '9876543212'),
('teacher1', 'teacher1@school.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Dr. Priya Sharma', 'TEACHER', 'Computer Science', '9876543213'),
('teacher2', 'teacher2@school.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Prof. Rajesh Kumar', 'TEACHER', 'Mathematics', '9876543214'),
('admin1', 'admin@school.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Principal Dr. Sharma', 'ADMIN', 'Administration', '9876543215');

-- Insert sample achievements
INSERT INTO achievements (title, description, category, achievement_date, student_id, status, awarding_organization, level, position) VALUES
('First Prize in Science Exhibition', 'Developed a solar-powered water purification system', 'ACADEMIC', '2025-03-15', 1, 'APPROVED', 'Mumbai Science Foundation', 'DISTRICT', 'First Prize'),
('Gold Medal in Swimming', '100m freestyle swimming competition', 'SPORTS', '2025-03-10', 1, 'APPROVED', 'Maharashtra State Sports Authority', 'STATE', 'Gold Medal'),
('Participated in Coding Competition', 'TCS CodeVita competition', 'TECHNICAL', '2025-03-20', 1, 'PENDING', 'TCS', 'NATIONAL', 'Participant'),
('Winner in Dance Competition', 'Classical Dance - Bharatanatyam', 'CULTURAL', '2025-03-05', 2, 'APPROVED', 'School Cultural Committee', 'SCHOOL', 'First Prize'),
('Best Project Award', 'AI-based attendance system using face recognition', 'PROJECT', '2025-02-28', 3, 'APPROVED', 'College of Engineering', 'SCHOOL', 'Best Project'),
('Participated in Hackathon', 'Smart India Hackathon 2025', 'TECHNICAL', '2025-03-18', 2, 'PENDING', 'AICTE', 'NATIONAL', 'Finalist');

-- ========================================
-- Useful Queries for Testing
-- ========================================

-- Find all students
SELECT id, username, full_name, class_or_department FROM users WHERE role = 'STUDENT';

-- Find all achievements by student
SELECT a.id, a.title, a.category, a.achievement_date, a.status, u.full_name as student_name
FROM achievements a
JOIN users u ON a.student_id = u.id
WHERE u.username = 'student1'
ORDER BY a.achievement_date DESC;

-- Find all achievements in March 2025
SELECT a.id, a.title, a.category, a.achievement_date, u.full_name as student_name
FROM achievements a
JOIN users u ON a.student_id = u.id
WHERE a.achievement_date BETWEEN '2025-03-01' AND '2025-03-31'
ORDER BY a.achievement_date DESC;

-- Find all sports achievements
SELECT a.id, a.title, a.achievement_date, u.full_name as student_name
FROM achievements a
JOIN users u ON a.student_id = u.id
WHERE a.category = 'SPORTS'
ORDER BY a.achievement_date DESC;

-- Find students with NO achievements in March 2025
SELECT u.id, u.full_name, u.class_or_department
FROM users u
WHERE u.role = 'STUDENT'
AND u.id NOT IN (
    SELECT a.student_id
    FROM achievements a
    WHERE a.achievement_date BETWEEN '2025-03-01' AND '2025-03-31'
)
ORDER BY u.full_name;

-- Find pending achievements (for teacher approval)
SELECT a.id, a.title, a.category, a.achievement_date, u.full_name as student_name
FROM achievements a
JOIN users u ON a.student_id = u.id
WHERE a.status = 'PENDING'
ORDER BY a.created_at ASC;

-- Achievement statistics by category
SELECT category, COUNT(*) as count
FROM achievements
GROUP BY category
ORDER BY count DESC;

-- Achievement statistics by level
SELECT level, COUNT(*) as count
FROM achievements
WHERE level IS NOT NULL
GROUP BY level
ORDER BY count DESC;

-- Top achievers (students with most achievements)
SELECT u.full_name, u.class_or_department, COUNT(a.id) as achievement_count
FROM users u
JOIN achievements a ON u.id = a.student_id
WHERE u.role = 'STUDENT'
GROUP BY u.id, u.full_name, u.class_or_department
ORDER BY achievement_count DESC
LIMIT 10;

-- Recent achievements (last 30 days)
SELECT a.id, a.title, a.category, a.achievement_date, u.full_name as student_name
FROM achievements a
JOIN users u ON a.student_id = u.id
WHERE a.achievement_date >= CURRENT_DATE - INTERVAL '30 days'
ORDER BY a.achievement_date DESC;

-- ========================================
-- Database Maintenance
-- ========================================

-- Update updated_at timestamp automatically (trigger)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_achievements_updated_at BEFORE UPDATE ON achievements
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- Backup Commands (Run from terminal)
-- ========================================

-- Backup database:
-- pg_dump -U achievehub_user -d achievehub -F c -f achievehub_backup.dump

-- Restore database:
-- pg_restore -U achievehub_user -d achievehub achievehub_backup.dump

-- Export to SQL file:
-- pg_dump -U achievehub_user -d achievehub > achievehub_backup.sql

-- Import from SQL file:
-- psql -U achievehub_user -d achievehub < achievehub_backup.sql
