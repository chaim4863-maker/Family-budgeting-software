import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import type { AppData, CategoryGroup, BudgetItem, MonthlyActual, MonthlyNote, ItemNote, SyncStatus } from '../types';
import { loadStateFromCloud, saveStateToCloud } from '../statePersistence';
import { createEmptyData } from '../services/dataFactory';
import { setGlobalAuthState } from '../authState';
import { supabase } from '../supabaseClient';

interface AppContextType {
  data: AppData;
  syncStatus: SyncStatus;
  familyCode: string | null;
  familyCodeRef: React.RefObject<string | null>;
  updateSettings: (updates: Partial<AppData['settings']>) => void;
  addCategoryGroup: (group: Omit<CategoryGroup, 'id' | 'order'>) => void;
  updateCategoryGroup: (id: string, updates: Partial<CategoryGroup>) => void;
  deleteCategoryGroup: (id: string) => void;
  reorderCategoryGroup: (id: string, direction: 'up' | 'down') => void;
  addBudgetItem: (item: Omit<BudgetItem, 'id' | 'order'>) => void;
  updateBudgetItem: (id: string, updates: Partial<BudgetItem>) => void;
  deleteBudgetItem: (id: string) => void;
  reorderBudgetItem: (id: string, direction: 'up' | 'down') => void;
  setMonthlyActual: (year: number, month: number, itemId: string, amount: number) => void;
  getMonthlyActual: (year: number, month: number, itemId: string) => number;
  setMonthlyNote: (year: number, month: number, noteText: string) => void;
  getMonthlyNote: (year: number, month: number) => string;
  setItemNote: (year: number, month: number, itemId: string, noteText: string) => void;
  getItemNote: (year: number, month: number, itemId: string) => string;
  resetGroupColors: () => void;
  login: (pin: string, isNewBudget: boolean) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

const initialLoadStatus = new Map<string, boolean>();

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(createEmptyData());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [familyCode, setFamilyCode] = useState<string | null>(() => {
    return localStorage.getItem('familyCode');
  });
  const saveTimeoutRef = useRef<number | null>(null);
  const pendingSaveRef = useRef(false);
  const isPrintingRef = useRef(false);
  const familyCodeRef = useRef<string | null>(localStorage.getItem('familyCode'));

  const saveToCloud = useCallback(async (currentData: AppData, code: string) => {
    if (!isPrintingRef.current) {
      setSyncStatus('saving');
    }
    const success = await saveStateToCloud(code, currentData);
    if (!isPrintingRef.current) {
      setSyncStatus(success ? 'synced' : 'error');
    }
    pendingSaveRef.current = false;
  }, []);

  const debouncedSave = useCallback((currentData: AppData, code: string) => {
    if (isPrintingRef.current) {
      return;
    }
    if (saveTimeoutRef.current !== null) {
      clearTimeout(saveTimeoutRef.current);
    }
    pendingSaveRef.current = true;
    saveTimeoutRef.current = window.setTimeout(() => {
      if (!isPrintingRef.current) {
        saveToCloud(currentData, code);
      }
    }, 800);
  }, [saveToCloud]);

  const updateData = useCallback((updater: (prev: AppData) => AppData) => {
    setData(prev => {
      const newData = updater(prev);
      if (familyCode) {
        debouncedSave(newData, familyCode);
      }
      return newData;
    });
  }, [familyCode, debouncedSave]);

  const login = useCallback(async (pin: string, isNewBudget: boolean): Promise<{ success: boolean; error?: string }> => {
    try {
      const cloudData = await loadStateFromCloud(pin);

      if (isNewBudget) {
        if (cloudData) {
          return { success: false, error: 'קוד זה כבר קיים במערכת. אנא בחר קוד אחר או היכנס לתקציב הקיים' };
        }
        const newData = createEmptyData();
        setData(newData);
        await saveStateToCloud(pin, newData);
      } else {
        if (!cloudData) {
          return { success: false, error: 'קוד לא נמצא במערכת. וודא שהקוד נכון או צור תקציב חדש' };
        }
        setData(cloudData);
      }

      setFamilyCode(pin);
      familyCodeRef.current = pin;
      setSyncStatus('synced');
      setGlobalAuthState(true);
      return { success: true };
    } catch (err) {
      console.error('Login error:', err);
      return { success: false, error: 'שגיאה בחיבור לענן. נסה שוב' };
    }
  }, []);

  const logout = useCallback(() => {
    if (saveTimeoutRef.current !== null) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }
    pendingSaveRef.current = false;
    if (familyCode) {
      initialLoadStatus.delete(familyCode);
    }
    setFamilyCode(null);
    familyCodeRef.current = null;
    setData(createEmptyData());
    setSyncStatus('idle');
    setGlobalAuthState(false);
  }, [familyCode]);

  const updateSettings = useCallback((updates: Partial<AppData['settings']>) => {
    updateData(prev => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  }, [updateData]);

  const addCategoryGroup = useCallback((group: Omit<CategoryGroup, 'id' | 'order'>) => {
    updateData(prev => {
      const maxOrder = Math.max(-1, ...prev.categoryGroups.map(g => g.order));
      const newGroup: CategoryGroup = {
        ...group,
        id: `group-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        order: maxOrder + 1,
      };
      return {
        ...prev,
        categoryGroups: [...prev.categoryGroups, newGroup],
      };
    });
  }, [updateData]);

  const updateCategoryGroup = useCallback((id: string, updates: Partial<CategoryGroup>) => {
    updateData(prev => ({
      ...prev,
      categoryGroups: prev.categoryGroups.map(g =>
        g.id === id ? { ...g, ...updates } : g
      ),
    }));
  }, [updateData]);

  const deleteCategoryGroup = useCallback((id: string) => {
    updateData(prev => ({
      ...prev,
      categoryGroups: prev.categoryGroups.filter(g => g.id !== id),
      budgetItems: prev.budgetItems.filter(item => item.groupId !== id),
    }));
  }, [updateData]);

  const reorderCategoryGroup = useCallback((id: string, direction: 'up' | 'down') => {
    updateData(prev => {
      const sorted = [...prev.categoryGroups].sort((a, b) => a.order - b.order);
      const index = sorted.findIndex(g => g.id === id);
      if (index === -1) return prev;
      if (direction === 'up' && index === 0) return prev;
      if (direction === 'down' && index === sorted.length - 1) return prev;

      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      const temp = sorted[index].order;
      sorted[index].order = sorted[swapIndex].order;
      sorted[swapIndex].order = temp;

      return {
        ...prev,
        categoryGroups: sorted,
      };
    });
  }, [updateData]);

  const addBudgetItem = useCallback((item: Omit<BudgetItem, 'id' | 'order'>) => {
    updateData(prev => {
      const groupItems = prev.budgetItems.filter(i => i.groupId === item.groupId);
      const maxOrder = Math.max(-1, ...groupItems.map(i => i.order));
      const newItem: BudgetItem = {
        ...item,
        id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        order: maxOrder + 1,
      };
      return {
        ...prev,
        budgetItems: [...prev.budgetItems, newItem],
      };
    });
  }, [updateData]);

  const updateBudgetItem = useCallback((id: string, updates: Partial<BudgetItem>) => {
    updateData(prev => ({
      ...prev,
      budgetItems: prev.budgetItems.map(item =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  }, [updateData]);

  const deleteBudgetItem = useCallback((id: string) => {
    updateData(prev => ({
      ...prev,
      budgetItems: prev.budgetItems.filter(item => item.id !== id),
      monthlyActuals: prev.monthlyActuals.filter(actual => actual.itemId !== id),
    }));
  }, [updateData]);

  const reorderBudgetItem = useCallback((id: string, direction: 'up' | 'down') => {
    updateData(prev => {
      const item = prev.budgetItems.find(i => i.id === id);
      if (!item) return prev;

      const groupItems = prev.budgetItems
        .filter(i => i.groupId === item.groupId)
        .sort((a, b) => a.order - b.order);

      const index = groupItems.findIndex(i => i.id === id);
      if (index === -1) return prev;
      if (direction === 'up' && index === 0) return prev;
      if (direction === 'down' && index === groupItems.length - 1) return prev;

      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      const temp = groupItems[index].order;
      groupItems[index].order = groupItems[swapIndex].order;
      groupItems[swapIndex].order = temp;

      return {
        ...prev,
        budgetItems: prev.budgetItems.map(i => {
          const updated = groupItems.find(gi => gi.id === i.id);
          return updated ? updated : i;
        }),
      };
    });
  }, [updateData]);

  const setMonthlyActual = useCallback((year: number, month: number, itemId: string, amount: number) => {
    updateData(prev => {
      const existing = prev.monthlyActuals.find(
        a => a.year === year && a.month === month && a.itemId === itemId
      );

      if (existing) {
        return {
          ...prev,
          monthlyActuals: prev.monthlyActuals.map(a =>
            a.id === existing.id ? { ...a, actualAmount: amount } : a
          ),
        };
      } else {
        const newActual: MonthlyActual = {
          id: `actual-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          year,
          month,
          itemId,
          actualAmount: amount,
        };
        return {
          ...prev,
          monthlyActuals: [...prev.monthlyActuals, newActual],
        };
      }
    });
  }, [updateData]);

  const getMonthlyActual = useCallback((year: number, month: number, itemId: string): number => {
    const actual = data.monthlyActuals.find(
      a => a.year === year && a.month === month && a.itemId === itemId
    );
    return actual ? actual.actualAmount : 0;
  }, [data.monthlyActuals]);

  const setMonthlyNote = useCallback((year: number, month: number, noteText: string) => {
    updateData(prev => {
      const existing = prev.monthlyNotes.find(
        n => n.year === year && n.month === month
      );

      if (existing) {
        return {
          ...prev,
          monthlyNotes: prev.monthlyNotes.map(n =>
            n.id === existing.id ? { ...n, noteText } : n
          ),
        };
      } else {
        const newNote: MonthlyNote = {
          id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          year,
          month,
          noteText,
        };
        return {
          ...prev,
          monthlyNotes: [...prev.monthlyNotes, newNote],
        };
      }
    });
  }, [updateData]);

  const getMonthlyNote = useCallback((year: number, month: number): string => {
    const note = data.monthlyNotes.find(
      n => n.year === year && n.month === month
    );
    return note ? note.noteText : '';
  }, [data.monthlyNotes]);

  const setItemNote = useCallback((year: number, month: number, itemId: string, noteText: string) => {
    updateData(prev => {
      const existing = prev.itemNotes.find(
        n => n.year === year && n.month === month && n.itemId === itemId
      );

      if (existing) {
        return {
          ...prev,
          itemNotes: prev.itemNotes.map(n =>
            n.id === existing.id ? { ...n, noteText } : n
          ),
        };
      } else {
        const newNote: ItemNote = {
          id: `itemnote-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          year,
          month,
          itemId,
          noteText,
        };
        return {
          ...prev,
          itemNotes: [...prev.itemNotes, newNote],
        };
      }
    });
  }, [updateData]);

  const getItemNote = useCallback((year: number, month: number, itemId: string): string => {
    const note = data.itemNotes.find(
      n => n.year === year && n.month === month && n.itemId === itemId
    );
    return note ? note.noteText : '';
  }, [data.itemNotes]);

  const resetGroupColors = useCallback(() => {
    updateData(prev => ({
      ...prev,
      categoryGroups: prev.categoryGroups.map(g => ({ ...g, colorHex: undefined })),
    }));
  }, [updateData]);

  useEffect(() => {
    if (familyCode && !initialLoadStatus.get(familyCode)) {
      initialLoadStatus.set(familyCode, true);
      loadStateFromCloud(familyCode).then(cloudData => {
        if (cloudData) {
          setData(cloudData);
          if (!isPrintingRef.current) {
            setSyncStatus('synced');
          }
        }
      }).catch(() => {
        if (!isPrintingRef.current) {
          setSyncStatus('error');
        }
      });
    }
  }, [familyCode]);

  useEffect(() => {
    if (!familyCode) return;

    const channel = supabase
      .channel(`budget-${familyCode}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'family_budgets',
          filter: `family_code=eq.${familyCode}`,
        },
        (payload) => {
          if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
            const newData = (payload.new as any).data_json;
            if (newData && !isPrintingRef.current) {
              setData(newData);
              setSyncStatus('synced');
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [familyCode]);

  useEffect(() => {
    if (familyCode) {
      localStorage.setItem('familyCode', familyCode);
      familyCodeRef.current = familyCode;
    } else {
      localStorage.removeItem('familyCode');
      familyCodeRef.current = null;
    }
  }, [familyCode]);

  useEffect(() => {
    const handleBeforePrint = () => {
      isPrintingRef.current = true;
      document.documentElement.classList.add('is-printing');
      if (saveTimeoutRef.current !== null) {
        clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = null;
      }
    };

    const handleAfterPrint = () => {
      isPrintingRef.current = false;
      document.documentElement.classList.remove('is-printing');
    };

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);

    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
      document.documentElement.classList.remove('is-printing');
    };
  }, []);

  const value: AppContextType = {
    data,
    syncStatus,
    familyCode,
    familyCodeRef,
    updateSettings,
    addCategoryGroup,
    updateCategoryGroup,
    deleteCategoryGroup,
    reorderCategoryGroup,
    addBudgetItem,
    updateBudgetItem,
    deleteBudgetItem,
    reorderBudgetItem,
    setMonthlyActual,
    getMonthlyActual,
    setMonthlyNote,
    getMonthlyNote,
    setItemNote,
    getItemNote,
    resetGroupColors,
    login,
    logout,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
