/*
  # Create family_budgets table for shared family budget data

  1. New Tables
    - `family_budgets`
      - `family_code` (text, primary key) - 4-digit PIN code for family access
      - `data_json` (jsonb, not null) - Complete app state as JSON
      - `updated_at` (timestamptz, not null) - Last update timestamp with auto-default
      - `created_at` (timestamptz, not null) - Creation timestamp with auto-default

  2. Security
    - RLS is intentionally NOT enabled for this simple PIN-based system
    - In a production environment with proper auth, RLS should be enabled

  3. Indexes
    - Primary key on family_code for fast lookups
    - Index on updated_at for potential cleanup/monitoring queries
*/

CREATE TABLE IF NOT EXISTS family_budgets (
  family_code text PRIMARY KEY,
  data_json jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_family_budgets_updated_at 
  ON family_budgets(updated_at);

COMMENT ON TABLE family_budgets IS 'Stores family budget data keyed by 4-digit PIN code';
COMMENT ON COLUMN family_budgets.family_code IS '4-digit PIN code used as family identifier';
COMMENT ON COLUMN family_budgets.data_json IS 'Complete AppData state serialized as JSON';
COMMENT ON COLUMN family_budgets.updated_at IS 'Last modification timestamp for sync tracking';