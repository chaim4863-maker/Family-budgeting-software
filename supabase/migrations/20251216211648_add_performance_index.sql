/*
  # Add Performance Index for Faster Queries

  ## Performance Improvements
  
  1. **Add Index on family_code**
     - Creates index on `family_code` column for faster lookups
     - Significantly improves login and data loading performance
     - Uses btree index for efficient equality searches
  
  ## Expected Impact
  
  - Login queries will be much faster
  - Data retrieval by family_code will be optimized
  - Overall application responsiveness improved
*/

-- Create index on family_code for faster queries
CREATE INDEX IF NOT EXISTS idx_family_budgets_family_code 
  ON family_budgets(family_code);