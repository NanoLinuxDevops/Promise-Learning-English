-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  avatar TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  streak_count INT DEFAULT 0,
  total_xp INT DEFAULT 0,
  level INT DEFAULT 1,
  last_active_date DATE DEFAULT CURRENT_DATE
);

-- User progress (lesson completions)
CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INT NOT NULL,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  score INT CHECK (score >= 0 AND score <= 100),
  xp_earned INT DEFAULT 0,
  UNIQUE(user_id, lesson_id)
);

-- Word mastery (SM-2 spaced repetition)
CREATE TABLE word_mastery (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  word_id INT NOT NULL,
  ease_factor FLOAT DEFAULT 2.5 CHECK (ease_factor >= 1.3),
  interval_days INT DEFAULT 1,
  repetitions INT DEFAULT 0,
  next_review TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, word_id)
);

-- Badges
CREATE TABLE badges (
  id INT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_he TEXT NOT NULL,
  icon TEXT,
  requirement_type TEXT NOT NULL,
  requirement_value INT NOT NULL,
  description_en TEXT,
  description_he TEXT
);

-- User badges
CREATE TABLE user_badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_id INT NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);

-- Indexes
CREATE INDEX idx_user_progress_user ON user_progress(user_id);
CREATE INDEX idx_word_mastery_user ON word_mastery(user_id);
CREATE INDEX idx_word_mastery_review ON word_mastery(user_id, next_review);
CREATE INDEX idx_user_badges_user ON user_badges(user_id);
CREATE INDEX idx_users_xp ON users(total_xp DESC);

-- Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE word_mastery ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users read own data" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own data" ON users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users read own progress" ON user_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own progress" ON user_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own progress" ON user_progress FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users read own mastery" ON word_mastery FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users manage own mastery" ON word_mastery FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own mastery" ON word_mastery FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Anyone can read badges" ON badges FOR SELECT USING (true);

CREATE POLICY "Users read own user_badges" ON user_badges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users earn badges" ON user_badges FOR INSERT WITH CHECK (auth.uid() = user_id);
