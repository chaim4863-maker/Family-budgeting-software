/*
  # תקציב משפחתי - טבלאות מרכזיות
  
  1. טבלאות חדשות
    - `user_profiles` - פרופילי משתמשים
      - `id` (uuid, primary key) - מזהה המשתמש
      - `email` (text) - אימייל המשתמש
      - `family_id` (text) - מזהה משפחה משותף
      - `created_at` (timestamp) - תאריך יצירה
    
    - `categories` - קטגוריות תקציב
      - `id` (uuid, primary key) - מזהה ייחודי
      - `family_id` (text) - מזהה משפחה
      - `name` (text) - שם הקטגוריה
      - `budget` (numeric) - תקציב שנתי
      - `created_at` (timestamp) - תאריך יצירה
      - `updated_at` (timestamp) - תאריך עדכון
    
    - `budget_items` - פריטי הוצאות
      - `id` (uuid, primary key) - מזהה ייחודי
      - `family_id` (text) - מזהה משפחה
      - `category_id` (uuid) - מזהה קטגוריה
      - `name` (text) - שם הפריט
      - `amount` (numeric) - סכום
      - `frequency` (text) - תדירות (monthly/quarterly/annual/oneTime)
      - `month` (integer) - חודש (1-12, null עבור חודשי)
      - `notes` (text) - הערות
      - `created_at` (timestamp) - תאריך יצירה
      - `updated_at` (timestamp) - תאריך עדכון
  
  2. אבטחה
    - הפעלת RLS על כל הטבלאות
    - משתמשים יכולים לגשת רק לנתונים של המשפחה שלהם
    - נוצרות מדיניויות SELECT, INSERT, UPDATE, DELETE
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  family_id text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can view family members profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    family_id IN (
      SELECT family_id FROM user_profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id text NOT NULL,
  name text NOT NULL,
  budget numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view family categories"
  ON categories FOR SELECT
  TO authenticated
  USING (
    family_id IN (
      SELECT family_id FROM user_profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can insert family categories"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (
    family_id IN (
      SELECT family_id FROM user_profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update family categories"
  ON categories FOR UPDATE
  TO authenticated
  USING (
    family_id IN (
      SELECT family_id FROM user_profiles WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    family_id IN (
      SELECT family_id FROM user_profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete family categories"
  ON categories FOR DELETE
  TO authenticated
  USING (
    family_id IN (
      SELECT family_id FROM user_profiles WHERE id = auth.uid()
    )
  );

-- Create budget_items table
CREATE TABLE IF NOT EXISTS budget_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id text NOT NULL,
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  amount numeric NOT NULL DEFAULT 0,
  frequency text NOT NULL,
  month integer,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE budget_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view family budget items"
  ON budget_items FOR SELECT
  TO authenticated
  USING (
    family_id IN (
      SELECT family_id FROM user_profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can insert family budget items"
  ON budget_items FOR INSERT
  TO authenticated
  WITH CHECK (
    family_id IN (
      SELECT family_id FROM user_profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update family budget items"
  ON budget_items FOR UPDATE
  TO authenticated
  USING (
    family_id IN (
      SELECT family_id FROM user_profiles WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    family_id IN (
      SELECT family_id FROM user_profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete family budget items"
  ON budget_items FOR DELETE
  TO authenticated
  USING (
    family_id IN (
      SELECT family_id FROM user_profiles WHERE id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_family_id ON user_profiles(family_id);
CREATE INDEX IF NOT EXISTS idx_categories_family_id ON categories(family_id);
CREATE INDEX IF NOT EXISTS idx_budget_items_family_id ON budget_items(family_id);
CREATE INDEX IF NOT EXISTS idx_budget_items_category_id ON budget_items(category_id);