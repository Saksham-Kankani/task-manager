-- ============================================
-- Task Manager - Database Schema (Tier 3: Data)
-- ============================================

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(100)  NOT NULL,
    email         VARCHAR(255)  NOT NULL UNIQUE,
    password_hash VARCHAR(255)  NOT NULL,
    created_at    TIMESTAMP     NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_users_name_not_empty CHECK (LENGTH(TRIM(name)) > 0),
    CONSTRAINT chk_users_email_format  CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

-- Tasks table (every task belongs to exactly one user)
CREATE TABLE IF NOT EXISTS tasks (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       VARCHAR(200)  NOT NULL,
    description TEXT,
    status      VARCHAR(20)   NOT NULL DEFAULT 'pending',
    priority    VARCHAR(10)   NOT NULL DEFAULT 'medium',
    due_date    DATE,
    created_at  TIMESTAMP     NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP     NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_tasks_title_not_empty CHECK (LENGTH(TRIM(title)) > 0),
    CONSTRAINT chk_tasks_status   CHECK (status   IN ('pending', 'in_progress', 'completed')),
    CONSTRAINT chk_tasks_priority CHECK (priority IN ('low', 'medium', 'high'))
);

-- Indexes to make "my tasks" queries and filters fast
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_user_status ON tasks(user_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_user_priority ON tasks(user_id, priority);
