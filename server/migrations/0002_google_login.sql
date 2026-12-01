-- Googleログイン連携
-- google_sub: GoogleアカウントのID（メールアドレスなどの個人情報は保存しない）
ALTER TABLE players ADD COLUMN google_sub TEXT;
CREATE UNIQUE INDEX idx_players_google ON players (google_sub);

-- 別の端末からGoogleでログインしたときのログイン情報（トークンはハッシュのみ保存）
CREATE TABLE sessions (
    token_hash  TEXT PRIMARY KEY,
    player_id   TEXT NOT NULL,
    created_at  INTEGER NOT NULL
);
CREATE INDEX idx_sessions_player ON sessions (player_id);
