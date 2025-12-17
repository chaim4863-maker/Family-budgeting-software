import type { AppData, CategoryGroup, BudgetItem } from '../types';

export function createEmptyData(): AppData {
  const now = new Date();
  const currentYear = now.getFullYear();

  const incomeGroup: CategoryGroup = {
    id: 'group-income',
    name: 'הכנסות',
    type: 'income',
    order: 0,
    colorHex: '#D1FAE5',
  };

  const expenseGroup: CategoryGroup = {
    id: 'group-expenses',
    name: 'הוצאות',
    type: 'expense',
    order: 1,
    colorHex: '#FEF3C7',
  };

  const incomeItem: BudgetItem = {
    id: 'item-salary',
    groupId: incomeGroup.id,
    name: 'משכורת',
    type: 'income',
    monthlyPlanned: 0,
    order: 0,
  };

  const expenseItem: BudgetItem = {
    id: 'item-rent',
    groupId: expenseGroup.id,
    name: 'דיור',
    type: 'expense',
    monthlyPlanned: 0,
    order: 0,
  };

  return {
    settings: {
      budgetTitle: 'תקציב הצמיחה שלנו',
      budgetSubtitle: 'עושים סדר בכסף, בנחת',
      baseFontSize: 'medium',
    },
    categoryGroups: [incomeGroup, expenseGroup],
    budgetItems: [incomeItem, expenseItem],
    monthlyActuals: [],
    monthlyNotes: [],
    itemNotes: [],
  };
}

export function createDemoData(): AppData {
  const now = new Date();
  const currentYear = now.getFullYear();

  const incomeGroup: CategoryGroup = {
    id: 'group-income',
    name: 'הכנסות',
    type: 'income',
    order: 0,
    colorHex: '#D1FAE5',
  };

  const expenseGroup: CategoryGroup = {
    id: 'group-expenses',
    name: 'הוצאות קבועות',
    type: 'expense',
    order: 1,
    colorHex: '#FEF3C7',
  };

  const variableExpenseGroup: CategoryGroup = {
    id: 'group-variable',
    name: 'הוצאות משתנות',
    type: 'expense',
    order: 2,
    colorHex: '#DBEAFE',
  };

  const items: BudgetItem[] = [
    {
      id: 'item-salary',
      groupId: incomeGroup.id,
      name: 'משכורת',
      type: 'income',
      monthlyPlanned: 15000,
      order: 0,
    },
    {
      id: 'item-rent',
      groupId: expenseGroup.id,
      name: 'דיור',
      type: 'expense',
      monthlyPlanned: 5000,
      order: 0,
    },
    {
      id: 'item-utilities',
      groupId: expenseGroup.id,
      name: 'חשמל ומים',
      type: 'expense',
      monthlyPlanned: 500,
      order: 1,
    },
    {
      id: 'item-groceries',
      groupId: variableExpenseGroup.id,
      name: 'קניות',
      type: 'expense',
      monthlyPlanned: 3000,
      order: 0,
    },
    {
      id: 'item-transport',
      groupId: variableExpenseGroup.id,
      name: 'תחבורה',
      type: 'expense',
      monthlyPlanned: 800,
      order: 1,
    },
  ];

  return {
    settings: {
      budgetTitle: 'תקציב הצמיחה שלנו',
      budgetSubtitle: 'עושים סדר בכסף, בנחת',
      baseFontSize: 'medium',
    },
    categoryGroups: [incomeGroup, expenseGroup, variableExpenseGroup],
    budgetItems: items,
    monthlyActuals: [],
    monthlyNotes: [],
    itemNotes: [],
  };
}
