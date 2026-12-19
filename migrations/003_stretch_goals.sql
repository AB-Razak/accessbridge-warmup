ALTER TABLE tasks ADD COLUMN IF NOT EXISTS due_date DATE;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS position INTEGER NOT NULL DEFAULT 0;

WITH ordered AS (
  SELECT id, row_number() OVER (PARTITION BY list_id ORDER BY created_at) AS row_number
  FROM tasks
)
UPDATE tasks SET position = ordered.row_number FROM ordered WHERE tasks.id = ordered.id AND tasks.position = 0;

CREATE INDEX IF NOT EXISTS tasks_list_position_idx ON tasks(list_id, position);
