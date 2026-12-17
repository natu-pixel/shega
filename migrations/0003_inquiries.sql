CREATE TABLE IF NOT EXISTS site_inquiries (
  reference TEXT PRIMARY KEY NOT NULL,
  experience_type TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  data TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS site_inquiries_created_order
  ON site_inquiries (created_at DESC);
