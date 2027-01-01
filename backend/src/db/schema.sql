-- The server runs this file on every start (see db/index.ts).
-- "IF NOT EXISTS" makes that safe: existing tables and data are never touched.

-- Users who can log in
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,             -- primary key: unique id of each user
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,   -- unique: no two users with the same email
  password_hash TEXT NOT NULL,                  -- hashed with bcrypt, never plain text
  created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Notes, each owned by one user
CREATE TABLE IF NOT EXISTS notes (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- foreign key to users
  title      VARCHAR(200) NOT NULL,
  content    TEXT NOT NULL DEFAULT '',
  tag        VARCHAR(20) NOT NULL DEFAULT 'Personal',                 -- Work, Study, Personal or a name from "tags"
  summary    TEXT,                                                     -- saved AI summary (can be empty)
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Pinned notes stay at the top of the list
ALTER TABLE notes ADD COLUMN IF NOT EXISTS pinned BOOLEAN NOT NULL DEFAULT FALSE;

-- Tags a user made. Work, Study and Personal are not in here: every user always has them.
CREATE TABLE IF NOT EXISTS tags (
  id      SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name    VARCHAR(20) NOT NULL,
  color   VARCHAR(20) NOT NULL
);

-- "Gym" and "gym" are the same tag. Also makes "get all tags of a user" fast.
CREATE UNIQUE INDEX IF NOT EXISTS idx_tags_user_name ON tags(user_id, LOWER(name));

-- Older databases only allowed the 3 fixed tags
ALTER TABLE notes DROP CONSTRAINT IF EXISTS notes_tag_check;

-- Makes "get all notes of a user" fast
CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);

-- ===== Semantic search (search by meaning) =====
-- pgvector adds a "vector" column type and distance operators to PostgreSQL
CREATE EXTENSION IF NOT EXISTS vector;

-- The note's meaning as 768 numbers (an embedding). Empty until the AI has made it.
ALTER TABLE notes ADD COLUMN IF NOT EXISTS embedding vector(768);

-- HNSW index: finds the closest vectors fast, without comparing every row.
-- vector_cosine_ops = compare by cosine distance, the same as the search query (<=>)
CREATE INDEX IF NOT EXISTS idx_notes_embedding ON notes USING hnsw (embedding vector_cosine_ops);
