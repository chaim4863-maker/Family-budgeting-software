import React, { useState } from 'react';
import { Search, AlertCircle, Printer, MessageSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_GROUP_COLORS } from '../types';

const HEBREW_MONTHS = [
  'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
  'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'
];

export function MonthlyTracking() {
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingNoteItemId, setEditingNoteItemId] = useState<string | null>(null);

  const {
    data,
    setMonthlyActual,
    getMonthlyActual,
    setMonthlyNote,
    getMonthlyNote,
    setItemNote,
    getItemNote,
  } = useApp();

  const years = Array.from({ length: 5 }, (_, i) => currentDate.getFullYear() + i);
  const sortedGroups = [...data.categoryGroups].sort((a, b) => a.order - b.order);

  const handlePrint = () => {
    document.documentElement.classList.add('is-printing');
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.documentElement.classList.remove('is-printing');
      }, 100);
    }, 100);
  };

  const filteredItems = data.budgetItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPreviousMonthActual = (itemId: string): number => {
    let prevYear = selectedYear;
    let prevMonth = selectedMonth - 1;
    if (prevMonth === 0) {
      prevMonth = 12;
      prevYear -= 1;
    }
    return getMonthlyActual(prevYear, prevMonth, itemId);
  };

  let totalPlannedIncome = 0;
  let totalActualIncome = 0;
  let totalPlannedExpense = 0;
  let totalActualExpense = 0;

  filteredItems.forEach(item => {
    const actual = getMonthlyActual(selectedYear, selectedMonth, item.id);
    if (item.type === 'income') {
      totalPlannedIncome += item.monthlyPlanned;
      totalActualIncome += actual;
    } else {
      totalPlannedExpense += item.monthlyPlanned;
      totalActualExpense += actual;
    }
  });

  const plannedBalance = totalPlannedIncome - totalPlannedExpense;
  const actualBalance = totalActualIncome - totalActualExpense;

  const monthlyNote = getMonthlyNote(selectedYear, selectedMonth);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="print-header hidden">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {data.settings.budgetTitle}
        </h2>
        <h3 className="text-xl font-semibold text-gray-700">
          מעקב חודשי - {HEBREW_MONTHS[selectedMonth - 1]} {selectedYear}
        </h3>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 no-print">
        <div className="flex gap-2">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {HEBREW_MONTHS.map((month, idx) => (
              <option key={idx + 1} value={idx + 1}>{month}</option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="חיפוש פריט..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">הדפסה</span>
          </button>
        </div>
      </div>

      <div className="space-y-4 mb-6">
        {sortedGroups.map((group) => {
          const groupItems = filteredItems
            .filter(item => item.groupId === group.id)
            .sort((a, b) => a.order - b.order);

          if (groupItems.length === 0) return null;

          return (
            <div key={group.id} className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
              <div
                className="px-4 py-3"
                style={{ backgroundColor: group.colorHex || DEFAULT_GROUP_COLORS[group.order % DEFAULT_GROUP_COLORS.length] }}
              >
                <h3 className="text-lg font-semibold">{group.name}</h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full" style={{ tableLayout: 'fixed' }}>
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-right text-sm font-medium text-gray-700" style={{ width: '25%' }}>פריט</th>
                      <th className="px-3 py-2 text-right text-sm font-medium text-gray-700" style={{ width: '15%' }}>מתוכנן</th>
                      <th className="px-3 py-2 text-right text-sm font-medium text-gray-700" style={{ width: '15%' }}>בפועל</th>
                      <th className="px-3 py-2 text-right text-sm font-medium text-gray-700" style={{ width: '15%' }}>פער</th>
                      <th className="px-3 py-2 text-right text-sm font-medium text-gray-700" style={{ width: '30%' }}>הערה</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupItems.map((item) => {
                      const actual = getMonthlyActual(selectedYear, selectedMonth, item.id);
                      const variance = actual - item.monthlyPlanned;
                      const previousActual = getPreviousMonthActual(item.id);
                      const percentChange = previousActual > 0 ? ((actual - previousActual) / previousActual) * 100 : 0;
                      const hasSignificantChange = Math.abs(percentChange) > 25 && previousActual > 0;
                      const itemNote = getItemNote(selectedYear, selectedMonth, item.id);

                      return (
                        <tr key={item.id} className="border-t border-gray-100 hover:bg-gray-50">
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-1.5">
                              <span>{item.name}</span>
                              {hasSignificantChange && (
                                <div className="group relative">
                                  <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                                  <div className="absolute right-0 top-6 hidden group-hover:block bg-gray-800 text-white text-xs rounded px-2 py-1 whitespace-nowrap z-10">
                                    שינוי משמעותי לעומת חודש קודם ({percentChange > 0 ? '+' : ''}{percentChange.toFixed(0)}%)
                                  </div>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className={`px-3 py-2 text-right font-semibold text-base ${
                            item.type === 'income' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            <span className="inline-block">
                              {item.type === 'income' ? '+' : '-'}{item.monthlyPlanned.toLocaleString('he-IL')} ₪
                            </span>
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="number"
                              min="0"
                              value={actual}
                              onChange={(e) => {
                                const value = Math.max(0, Number(e.target.value));
                                setMonthlyActual(selectedYear, selectedMonth, item.id, value);
                              }}
                              className={`w-full px-3 py-2 border-2 rounded-lg text-right text-base font-semibold focus:outline-none focus:ring-2 focus:border-transparent transition-all ${
                                item.type === 'income'
                                  ? 'border-green-300 text-green-700 focus:ring-green-500 bg-green-50'
                                  : 'border-red-300 text-red-700 focus:ring-red-500 bg-red-50'
                              }`}
                            />
                          </td>
                          <td className={`px-3 py-2 text-right font-medium ${
                            item.type === 'income'
                              ? variance >= 0 ? 'text-green-600' : 'text-red-600'
                              : variance <= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {variance > 0 ? '+' : ''}{variance.toLocaleString('he-IL')} ₪
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={itemNote}
                                onChange={(e) => setItemNote(selectedYear, selectedMonth, item.id, e.target.value)}
                                placeholder="הערה (אופציונלי)..."
                                className="flex-1 px-2 py-1.5 border border-dashed border-gray-300 rounded text-right text-sm text-gray-500 placeholder:text-gray-400 focus:outline-none focus:border-solid focus:border-blue-400 focus:text-gray-700 transition-all"
                              />
                              {itemNote && (
                                <MessageSquare className="w-4 h-4 text-gray-400 flex-shrink-0" />
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 mb-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">סיכום חודשי</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-green-50 rounded-lg p-3 border-2 border-green-200">
            <div className="text-xs text-gray-700 font-medium mb-1">הכנסות מתוכננות</div>
            <div className="text-lg font-bold text-green-600">
              +{totalPlannedIncome.toLocaleString('he-IL')} ₪
            </div>
          </div>
          <div className="bg-green-50 rounded-lg p-3 border-2 border-green-300">
            <div className="text-xs text-gray-700 font-medium mb-1">הכנסות בפועל</div>
            <div className="text-lg font-bold text-green-700">
              +{totalActualIncome.toLocaleString('he-IL')} ₪
            </div>
          </div>
          <div className="bg-red-50 rounded-lg p-3 border-2 border-red-200">
            <div className="text-xs text-gray-700 font-medium mb-1">הוצאות מתוכננות</div>
            <div className="text-lg font-bold text-red-600">
              -{totalPlannedExpense.toLocaleString('he-IL')} ₪
            </div>
          </div>
          <div className="bg-red-50 rounded-lg p-3 border-2 border-red-300">
            <div className="text-xs text-gray-700 font-medium mb-1">הוצאות בפועל</div>
            <div className="text-lg font-bold text-red-700">
              -{totalActualExpense.toLocaleString('he-IL')} ₪
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className={`rounded-lg p-4 border-2 ${
            plannedBalance >= 0 ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'
          }`}>
            <div className="text-sm text-gray-700 font-medium mb-1">יתרה מתוכננת</div>
            <div className={`text-xl font-bold ${plannedBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {plannedBalance >= 0 ? '+' : ''}{plannedBalance.toLocaleString('he-IL')} ₪
            </div>
          </div>
          <div className={`rounded-lg p-4 border-2 ${
            actualBalance >= 0 ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'
          }`}>
            <div className="text-sm text-gray-700 font-medium mb-1">יתרה בפועל</div>
            <div className={`text-xl font-bold ${actualBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {actualBalance >= 0 ? '+' : ''}{actualBalance.toLocaleString('he-IL')} ₪
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">הערות לחודש</h3>
        <textarea
          value={monthlyNote}
          onChange={(e) => setMonthlyNote(selectedYear, selectedMonth, e.target.value)}
          placeholder="הוסף הערות כלליות לחודש זה..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          rows={4}
        />
      </div>
    </div>
  );
}
