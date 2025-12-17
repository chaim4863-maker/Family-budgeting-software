import React, { useState } from 'react';
import { Plus, Trash2, ChevronUp, ChevronDown, Palette, RotateCcw, Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AddCategoryModal } from '../components/AddCategoryModal';
import { AddItemModal } from '../components/AddItemModal';
import { DEFAULT_GROUP_COLORS } from '../types';
import type { BudgetType } from '../types';

export function BudgetSetup() {
  const {
    data,
    addCategoryGroup,
    updateCategoryGroup,
    deleteCategoryGroup,
    reorderCategoryGroup,
    addBudgetItem,
    updateBudgetItem,
    deleteBudgetItem,
    reorderBudgetItem,
    resetGroupColors,
  } = useApp();

  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [showColorPicker, setShowColorPicker] = useState<string | null>(null);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [showAddItemModal, setShowAddItemModal] = useState<{ groupId: string; groupName: string; type: BudgetType } | null>(null);

  const sortedGroups = [...data.categoryGroups].sort((a, b) => a.order - b.order);

  const handleAddCategory = (name: string, type: BudgetType) => {
    addCategoryGroup({ name, type });
  };

  const handleAddItem = (groupId: string, groupName: string, type: BudgetType) => {
    setShowAddItemModal({ groupId, groupName, type });
  };

  const handleItemAdd = (name: string) => {
    if (showAddItemModal) {
      addBudgetItem({
        groupId: showAddItemModal.groupId,
        name,
        type: showAddItemModal.type,
        monthlyPlanned: 0,
      });
    }
  };

  const handleGroupNameChange = (id: string, newName: string) => {
    updateCategoryGroup(id, { name: newName });
    setEditingGroupId(null);
  };

  const handleItemNameChange = (id: string, newName: string) => {
    updateBudgetItem(id, { name: newName });
    setEditingItemId(null);
  };

  const handlePrint = () => {
    document.documentElement.classList.add('is-printing');
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.documentElement.classList.remove('is-printing');
      }, 100);
    }, 100);
  };

  const totalIncomeMonthly = data.budgetItems
    .filter(item => item.type === 'income')
    .reduce((sum, item) => sum + item.monthlyPlanned, 0);

  const totalExpenseMonthly = data.budgetItems
    .filter(item => item.type === 'expense')
    .reduce((sum, item) => sum + item.monthlyPlanned, 0);

  const totalIncomeAnnual = totalIncomeMonthly * 12;
  const totalExpenseAnnual = totalExpenseMonthly * 12;
  const balanceAnnual = totalIncomeAnnual - totalExpenseAnnual;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="print-header hidden">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {data.settings.budgetTitle}
        </h2>
        <h3 className="text-xl font-semibold text-gray-700">
          הגדרת תקציב
        </h3>
      </div>

      <div className="flex justify-between items-center mb-6 no-print">
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all transform hover:scale-105 shadow-sm hover:shadow"
          >
            <Printer className="w-4 h-4" />
            <span>הדפסה</span>
          </button>
          <button
            onClick={resetGroupColors}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all transform hover:scale-105 shadow-sm hover:shadow"
          >
            <RotateCcw className="w-4 h-4" />
            <span>איפוס צבעים</span>
          </button>
        </div>
        <button
          onClick={() => setShowAddCategoryModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors shadow hover:shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>הוסף קבוצה</span>
        </button>
      </div>

      <div className="space-y-4 mb-8">
        {sortedGroups.map((group) => {
          const groupItems = data.budgetItems
            .filter(item => item.groupId === group.id)
            .sort((a, b) => a.order - b.order);

          return (
            <div key={group.id} className="bg-white rounded-xl shadow-lg overflow-hidden border-2 border-gray-200 hover:border-amber-200 transition-all transform hover:scale-[1.01]">
              <div
                className="p-4 flex items-center justify-between"
                style={{ backgroundColor: group.colorHex || DEFAULT_GROUP_COLORS[group.order % DEFAULT_GROUP_COLORS.length] }}
              >
                <div className="flex items-center gap-3 flex-1">
                  {editingGroupId === group.id ? (
                    <input
                      type="text"
                      defaultValue={group.name}
                      onBlur={(e) => handleGroupNameChange(group.id, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleGroupNameChange(group.id, e.currentTarget.value);
                        }
                      }}
                      className="px-3 py-1 border border-gray-300 rounded-lg text-lg font-semibold"
                      autoFocus
                    />
                  ) : (
                    <div className="flex items-center gap-2">
                      <h3
                        className="text-lg font-semibold cursor-pointer hover:underline"
                        onClick={() => setEditingGroupId(group.id)}
                      >
                        {group.name}
                      </h3>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        group.type === 'income'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-orange-100 text-orange-700'
                      }`}>
                        {group.type === 'income' ? 'הכנסות' : 'הוצאות'}
                      </span>
                    </div>
                  )}
                  <button
                    onClick={() => setShowColorPicker(showColorPicker === group.id ? null : group.id)}
                    className="p-1 hover:bg-white/30 rounded transition-colors no-print"
                  >
                    <Palette className="w-4 h-4" />
                  </button>
                  {showColorPicker === group.id && (
                    <div className="flex gap-1 no-print">
                      {DEFAULT_GROUP_COLORS.map(color => (
                        <button
                          key={color}
                          onClick={() => {
                            updateCategoryGroup(group.id, { colorHex: color });
                            setShowColorPicker(null);
                          }}
                          className="w-6 h-6 rounded border-2 border-gray-300 hover:border-gray-600"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 no-print">
                  <button
                    onClick={() => reorderCategoryGroup(group.id, 'up')}
                    className="p-1 hover:bg-white/30 rounded transition-colors"
                  >
                    <ChevronUp className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => reorderCategoryGroup(group.id, 'down')}
                    className="p-1 hover:bg-white/30 rounded transition-colors"
                  >
                    <ChevronDown className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`האם למחוק את הקבוצה "${group.name}" ואת כל הפריטים בה?`)) {
                        deleteCategoryGroup(group.id);
                      }
                    }}
                    className="p-1 hover:bg-red-100 rounded transition-colors"
                  >
                    <Trash2 className="w-5 h-5 text-red-600" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-right text-sm font-medium text-gray-700 w-12 no-print"></th>
                      <th className="px-4 py-2 text-right text-sm font-medium text-gray-700 w-1/3">שם הפריט</th>
                      <th className="px-4 py-2 text-right text-sm font-medium text-gray-700 w-32">תקציב חודשי</th>
                      <th className="px-4 py-2 text-right text-sm font-medium text-gray-700 w-32">תקציב שנתי</th>
                      <th className="px-4 py-2 text-right text-sm font-medium text-gray-700 w-24 no-print">פעולות</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupItems.map((item) => (
                      <tr key={item.id} className="border-t border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-3 no-print">
                          <div className="flex flex-col gap-1">
                            <button
                              onClick={() => reorderBudgetItem(item.id, 'up')}
                              className="p-0.5 hover:bg-gray-200 rounded transition-colors"
                            >
                              <ChevronUp className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => reorderBudgetItem(item.id, 'down')}
                              className="p-0.5 hover:bg-gray-200 rounded transition-colors"
                            >
                              <ChevronDown className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {editingItemId === item.id ? (
                            <input
                              type="text"
                              defaultValue={item.name}
                              onBlur={(e) => handleItemNameChange(item.id, e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  handleItemNameChange(item.id, e.currentTarget.value);
                                }
                              }}
                              className="w-full px-2 py-1 border border-gray-300 rounded"
                              autoFocus
                            />
                          ) : (
                            <span
                              className="cursor-pointer hover:underline"
                              onClick={() => setEditingItemId(item.id)}
                            >
                              {item.name}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min="0"
                            value={item.monthlyPlanned}
                            onChange={(e) => {
                              const value = Math.max(0, Number(e.target.value));
                              updateBudgetItem(item.id, { monthlyPlanned: value });
                            }}
                            className={`w-full px-3 py-2 border-2 rounded-lg text-right text-base font-semibold focus:outline-none focus:ring-2 focus:border-transparent transition-all ${
                              item.type === 'income'
                                ? 'border-green-300 text-green-700 focus:ring-green-500 bg-green-50'
                                : 'border-red-300 text-red-700 focus:ring-red-500 bg-red-50'
                            }`}
                          />
                        </td>
                        <td className={`px-4 py-3 text-right font-bold text-lg ${
                          item.type === 'income' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          <span className="inline-block">
                            {item.type === 'income' ? '+' : '-'}{(item.monthlyPlanned * 12).toLocaleString('he-IL')} ₪
                          </span>
                        </td>
                        <td className="px-4 py-3 no-print">
                          <button
                            onClick={() => {
                              if (confirm(`האם למחוק את "${item.name}"?`)) {
                                deleteBudgetItem(item.id);
                              }
                            }}
                            className="p-1 hover:bg-red-100 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    <tr className="border-t border-gray-200 no-print">
                      <td colSpan={5} className="px-4 py-2">
                        <button
                          onClick={() => handleAddItem(group.id, group.name, group.type)}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                        >
                          <Plus className="w-4 h-4" />
                          <span>הוסף פריט</span>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-4">סיכום שנתי</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-50 rounded-lg p-4 border-2 border-green-200 shadow-sm">
            <div className="text-sm text-gray-700 font-medium mb-1">הכנסות שנתיות</div>
            <div className="text-2xl font-bold text-green-600">
              +{totalIncomeAnnual.toLocaleString('he-IL')} ₪
            </div>
            <div className="text-xs text-green-600 mt-1">
              ({totalIncomeMonthly.toLocaleString('he-IL')} ₪ לחודש)
            </div>
          </div>
          <div className="bg-red-50 rounded-lg p-4 border-2 border-red-200 shadow-sm">
            <div className="text-sm text-gray-700 font-medium mb-1">הוצאות שנתיות</div>
            <div className="text-2xl font-bold text-red-600">
              -{totalExpenseAnnual.toLocaleString('he-IL')} ₪
            </div>
            <div className="text-xs text-red-600 mt-1">
              ({totalExpenseMonthly.toLocaleString('he-IL')} ₪ לחודש)
            </div>
          </div>
          <div className={`rounded-lg p-4 border-2 shadow-sm ${
            balanceAnnual >= 0 ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'
          }`}>
            <div className="text-sm text-gray-700 font-medium mb-1">יתרה שנתית</div>
            <div className={`text-2xl font-bold ${balanceAnnual >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {balanceAnnual >= 0 ? '+' : ''}{balanceAnnual.toLocaleString('he-IL')} ₪
            </div>
            <div className={`text-xs mt-1 ${balanceAnnual >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ({Math.abs(balanceAnnual / 12).toLocaleString('he-IL')} ₪ לחודש)
            </div>
          </div>
        </div>
      </div>

      <AddCategoryModal
        isOpen={showAddCategoryModal}
        onClose={() => setShowAddCategoryModal(false)}
        onAdd={handleAddCategory}
      />

      <AddItemModal
        isOpen={!!showAddItemModal}
        onClose={() => setShowAddItemModal(null)}
        onAdd={handleItemAdd}
        groupName={showAddItemModal?.groupName || ''}
      />
    </div>
  );
}
