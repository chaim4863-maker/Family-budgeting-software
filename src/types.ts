export type FontSize = 'small' | 'medium' | 'large';
export type BudgetType = 'income' | 'expense';

export interface AppSettings {
  budgetTitle: string;
  budgetSubtitle: string;
  baseFontSize: FontSize;
  pinCode?: string;
}

export interface CategoryGroup {
  id: string;
  name: string;
  type: BudgetType;
  order: number;
  colorHex?: string;
}

export interface BudgetItem {
  id: string;
  groupId: string;
  name: string;
  type: BudgetType;
  monthlyPlanned: number;
  order: number;
  itemNote?: string;
}

export interface MonthlyActual {
  id: string;
  year: number;
  month: number;
  itemId: string;
  actualAmount: number;
}

export interface MonthlyNote {
  id: string;
  year: number;
  month: number;
  noteText: string;
}

export interface ItemNote {
  id: string;
  year: number;
  month: number;
  itemId: string;
  noteText: string;
}

export interface AppData {
  settings: AppSettings;
  categoryGroups: CategoryGroup[];
  budgetItems: BudgetItem[];
  monthlyActuals: MonthlyActual[];
  monthlyNotes: MonthlyNote[];
  itemNotes: ItemNote[];
}

export type SyncStatus = 'idle' | 'saving' | 'synced' | 'error';

export const DEFAULT_GROUP_COLORS = [
  '#D1FAE5',
  '#DBEAFE',
  '#FEF3C7',
  '#FCE7F3',
  '#E9D5FF',
  '#CCFBF1',
  '#FED7AA',
  '#FBCFE8',
  '#BAE6FD',
  '#FDE68A',
  '#C7D2FE',
  '#A7F3D0',
  '#FCA5A5',
  '#D9F99D',
  '#F9A8D4',
  '#CBD5E1',
];
