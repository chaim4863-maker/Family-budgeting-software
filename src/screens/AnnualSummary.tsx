import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_GROUP_COLORS } from '../types';

export function AnnualSummary() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const { data, getMonthlyActual } = useApp();

  const handlePrint = () => {
    document.documentElement.classList.add('is-printing');
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.documentElement.classList.remove('is-printing');
      }, 100);
    }, 100);
  };

  const years = Array.from({ length: 5 }, (_, i) => currentYear + i);
  const sortedGroups = [...data.categoryGroups].sort((a, b) => a.order - b.order);

  const getCurrentMonth = () => {
    const now = new Date();
    return now.getFullYear() === selectedYear ? now.getMonth() + 1 : 12;
  };

  const calculateAnnualData = (itemId: string) => {
    const item = data.budgetItems.find(i => i.id === itemId);
    if (!item) return { planned: 0, actual: 0, remaining: 0, plannedUntilNow: 0, availableNow: 0 };

    const currentMonth = getCurrentMonth();
    const annualPlanned = item.monthlyPlanned * 12;
    const plannedUntilNow = item.monthlyPlanned * currentMonth;
    let annualActual = 0;

    for (let month = 1; month <= 12; month++) {
      annualActual += getMonthlyActual(selectedYear, month, itemId);
    }

    const remaining = annualPlanned - annualActual;
    const availableNow = plannedUntilNow - annualActual;

    return { planned: annualPlanned, actual: annualActual, remaining, plannedUntilNow, availableNow };
  };

  let totalPlannedIncome = 0;
  let totalActualIncome = 0;
  let totalRemainingIncome = 0;
  let totalPlannedUntilNowIncome = 0;
  let totalAvailableNowIncome = 0;
  let totalPlannedExpense = 0;
  let totalActualExpense = 0;
  let totalRemainingExpense = 0;
  let totalPlannedUntilNowExpense = 0;
  let totalAvailableNowExpense = 0;

  data.budgetItems.forEach(item => {
    const { planned, actual, remaining, plannedUntilNow, availableNow } = calculateAnnualData(item.id);
    if (item.type === 'income') {
      totalPlannedIncome += planned;
      totalActualIncome += actual;
      totalRemainingIncome += remaining;
      totalPlannedUntilNowIncome += plannedUntilNow;
      totalAvailableNowIncome += availableNow;
    } else {
      totalPlannedExpense += planned;
      totalActualExpense += actual;
      totalRemainingExpense += remaining;
      totalPlannedUntilNowExpense += plannedUntilNow;
      totalAvailableNowExpense += availableNow;
    }
  });

  const totalPlannedBalance = totalPlannedIncome - totalPlannedExpense;
  const totalActualBalance = totalActualIncome - totalActualExpense;
  const totalProjectedBalance = totalActualIncome - totalPlannedExpense;
  const totalAvailableNowBalance = totalAvailableNowExpense - totalAvailableNowIncome;

  const displayTotalRemainingIncome = -totalRemainingIncome;
  const displayTotalAvailableNowIncome = -totalAvailableNowIncome;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="print-header hidden">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {data.settings.budgetTitle}
        </h2>
        <h3 className="text-xl font-semibold text-gray-700">
          סיכום שנתי - {selectedYear}
        </h3>
      </div>

      <div className="flex justify-between items-center mb-6 gap-4 no-print">
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {years.map(year => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors shadow hover:shadow-md no-print"
        >
          <Printer className="w-4 h-4" />
          <span className="hidden sm:inline">הדפסה</span>
        </button>
      </div>

      <div className="bg-gradient-to-l from-amber-50 to-orange-50 rounded-xl shadow-lg p-4 sm:p-6 border-2 border-amber-200 mb-6">
        <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-4">סיכום כללי - {selectedYear}</h3>

        <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-3 sm:p-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm sm:text-base font-semibold text-blue-900">יתרה זמינה כעת (עד חודש {getCurrentMonth()})</div>
          </div>
          <div className={`text-2xl sm:text-3xl md:text-4xl font-bold ${totalAvailableNowBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {totalAvailableNowBalance.toLocaleString('he-IL')} ₪
          </div>
          <div className="text-xs sm:text-sm text-gray-600 mt-1">
            {totalAvailableNowBalance >= 0
              ? 'יש לך עודף תקציב מחודשים קודמים'
              : 'חרגת מהתקציב עד עכשיו'}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-4">
          <div className="bg-white rounded-lg p-3 sm:p-4 shadow">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">הכנסות שנתיות מתוכננות</div>
            <div className="text-lg sm:text-xl md:text-2xl font-bold text-green-600">
              {totalPlannedIncome.toLocaleString('he-IL')} ₪
            </div>
          </div>
          <div className="bg-white rounded-lg p-3 sm:p-4 shadow">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">הכנסות בפועל</div>
            <div className="text-lg sm:text-xl md:text-2xl font-bold text-green-600">
              {totalActualIncome.toLocaleString('he-IL')} ₪
            </div>
          </div>
          <div className="bg-white rounded-lg p-3 sm:p-4 shadow">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">יתרת הכנסות</div>
            <div className={`text-lg sm:text-xl md:text-2xl font-bold ${displayTotalRemainingIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {displayTotalRemainingIncome.toLocaleString('he-IL')} ₪
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-4">
          <div className="bg-white rounded-lg p-3 sm:p-4 shadow">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">הוצאות שנתיות מתוכננות</div>
            <div className="text-lg sm:text-xl md:text-2xl font-bold text-orange-600">
              {totalPlannedExpense.toLocaleString('he-IL')} ₪
            </div>
          </div>
          <div className="bg-white rounded-lg p-3 sm:p-4 shadow">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">הוצאות בפועל</div>
            <div className="text-lg sm:text-xl md:text-2xl font-bold text-orange-600">
              {totalActualExpense.toLocaleString('he-IL')} ₪
            </div>
          </div>
          <div className="bg-white rounded-lg p-3 sm:p-4 shadow">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">הוצאות נותרות</div>
            <div className={`text-lg sm:text-xl md:text-2xl font-bold ${totalRemainingExpense >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalRemainingExpense.toLocaleString('he-IL')} ₪
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white rounded-lg p-3 sm:p-4 shadow">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">יתרה מתוכננת</div>
            <div className={`text-lg sm:text-xl md:text-2xl font-bold ${totalPlannedBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalPlannedBalance.toLocaleString('he-IL')} ₪
            </div>
          </div>
          <div className="bg-white rounded-lg p-3 sm:p-4 shadow">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">יתרה בפועל</div>
            <div className={`text-lg sm:text-xl md:text-2xl font-bold ${totalActualBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalActualBalance.toLocaleString('he-IL')} ₪
            </div>
          </div>
          <div className="bg-white rounded-lg p-3 sm:p-4 shadow">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">יתרה צפויה</div>
            <div className={`text-lg sm:text-xl md:text-2xl font-bold ${totalProjectedBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalProjectedBalance.toLocaleString('he-IL')} ₪
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {sortedGroups.map((group) => {
          const groupItems = data.budgetItems
            .filter(item => item.groupId === group.id)
            .sort((a, b) => a.order - b.order);

          if (groupItems.length === 0) return null;

          let groupPlanned = 0;
          let groupActual = 0;
          let groupRemaining = 0;
          let groupAvailableNow = 0;

          groupItems.forEach(item => {
            const { planned, actual, remaining, availableNow } = calculateAnnualData(item.id);
            groupPlanned += planned;
            groupActual += actual;
            groupRemaining += remaining;
            groupAvailableNow += availableNow;
          });

          const firstItemType = groupItems[0]?.type;
          const displayGroupRemaining = firstItemType === 'income' ? -groupRemaining : groupRemaining;
          const displayGroupAvailableNow = firstItemType === 'income' ? -groupAvailableNow : groupAvailableNow;

          return (
            <div key={group.id} className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
              <div
                className="px-4 py-3 flex justify-between items-center"
                style={{ backgroundColor: group.colorHex || DEFAULT_GROUP_COLORS[group.order % DEFAULT_GROUP_COLORS.length] }}
              >
                <h3 className="text-lg font-semibold">{group.name}</h3>
                <div className="text-sm font-medium">
                  סה"כ: {groupPlanned.toLocaleString('he-IL')} ₪
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-right text-sm font-medium text-gray-700" style={{ width: '25%', maxWidth: '200px' }}>פריט</th>
                      <th className="px-4 py-2 text-right text-sm font-medium text-gray-700 w-28">מתוכנן</th>
                      <th className="px-4 py-2 text-right text-sm font-medium text-gray-700 w-28">בפועל</th>
                      <th className="px-4 py-2 text-right text-sm font-medium text-gray-700 w-28">זמין עכשיו</th>
                      <th className="px-4 py-2 text-right text-sm font-medium text-gray-700 w-28">נותר לשנה</th>
                      <th className="px-4 py-2 text-right text-sm font-medium text-gray-700 w-24">ביצוע</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupItems.map((item) => {
                      const { planned, actual, remaining, plannedUntilNow, availableNow } = calculateAnnualData(item.id);
                      const percentage = planned > 0 ? (actual / planned) * 100 : 0;
                      const displayRemaining = item.type === 'income' ? -remaining : remaining;
                      const displayAvailableNow = item.type === 'income' ? -availableNow : availableNow;

                      return (
                        <tr key={item.id} className="border-t border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3">{item.name}</td>
                          <td className={`px-4 py-3 text-right font-semibold text-sm ${
                            item.type === 'income' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {planned.toLocaleString('he-IL')} ₪
                          </td>
                          <td className={`px-4 py-3 text-right font-bold text-sm ${
                            item.type === 'income' ? 'text-green-700' : 'text-red-700'
                          }`}>
                            {actual.toLocaleString('he-IL')} ₪
                          </td>
                          <td className={`px-4 py-3 text-right font-bold text-sm ${
                            displayAvailableNow >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {displayAvailableNow.toLocaleString('he-IL')} ₪
                          </td>
                          <td className={`px-4 py-3 text-right text-sm ${
                            displayRemaining >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {displayRemaining.toLocaleString('he-IL')} ₪
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                                <div
                                  className={`h-full ${
                                    percentage >= 100 ? 'bg-red-500' :
                                    percentage >= 75 ? 'bg-orange-500' :
                                    percentage >= 50 ? 'bg-yellow-500' :
                                    'bg-green-500'
                                  }`}
                                  style={{ width: `${Math.min(percentage, 100)}%` }}
                                />
                              </div>
                              <span className="text-xs text-gray-600 w-10 text-left">
                                {percentage.toFixed(0)}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="border-t-2 border-gray-300 bg-gray-50 font-semibold">
                      <td className="px-4 py-3">סה"כ {group.name}</td>
                      <td className="px-4 py-3 text-right text-sm">
                        {groupPlanned.toLocaleString('he-IL')} ₪
                      </td>
                      <td className="px-4 py-3 text-right text-sm">
                        {groupActual.toLocaleString('he-IL')} ₪
                      </td>
                      <td className={`px-4 py-3 text-right font-bold text-sm ${
                        displayGroupAvailableNow >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {displayGroupAvailableNow.toLocaleString('he-IL')} ₪
                      </td>
                      <td className={`px-4 py-3 text-right text-sm ${
                        displayGroupRemaining >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {displayGroupRemaining.toLocaleString('he-IL')} ₪
                      </td>
                      <td className="px-4 py-3 text-right text-sm">
                        {groupPlanned > 0 ? ((groupActual / groupPlanned) * 100).toFixed(0) : 0}%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
