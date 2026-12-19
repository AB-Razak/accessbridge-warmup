CREATE TABLE IF NOT EXISTS list_shares (
  list_id UUID NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (list_id, user_id)
);
CREATE INDEX IF NOT EXISTS list_shares_user_id_idx ON list_shares(user_id);
