/*
  # הפעלת סינכרון בזמן אמת
  
  1. שינויים
    - הפעלת realtime על טבלת family_budgets
    - מאפשר לכל המשתמשים לראות עדכונים מיידיים
  
  2. הערות
    - כל שינוי בטבלה ישודר בזמן אמת לכל המשתמשים המחוברים
    - חשוב לסינכרון בין מספר מכשירים
*/

-- Enable realtime for family_budgets table
ALTER PUBLICATION supabase_realtime ADD TABLE family_budgets;