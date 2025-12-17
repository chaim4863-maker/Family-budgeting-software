import { supabase } from './supabaseClient';
import type { AppData } from './types';

export async function loadStateFromCloud(familyCode: string): Promise<AppData | null> {
  try {
    const { data, error } = await supabase
      .from('family_budgets')
      .select('data_json')
      .eq('family_code', familyCode)
      .maybeSingle();

    if (error) {
      console.error('Error loading from cloud:', error);
      return null;
    }

    if (!data || !data.data_json) {
      return null;
    }

    const loadedData = data.data_json as AppData;

    if (!loadedData.itemNotes) {
      loadedData.itemNotes = [];
    }

    return loadedData;
  } catch (err) {
    console.error('Unexpected error loading from cloud:', err);
    return null;
  }
}

export async function saveStateToCloud(familyCode: string, state: AppData): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('family_budgets')
      .upsert({
        family_code: familyCode,
        data_json: state,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      console.error('Error saving to cloud:', error);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Unexpected error saving to cloud:', err);
    return false;
  }
}
