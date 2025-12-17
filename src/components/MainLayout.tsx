import React, { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BudgetSetup } from '../screens/BudgetSetup';
import { MonthlyTracking } from '../screens/MonthlyTracking';
import { AnnualSummary } from '../screens/AnnualSummary';
import { Settings } from '../screens/Settings';
import { SyncStatus } from './SyncStatus';
import { Modal } from './Modal';

type Tab = 'setup' | 'monthly' | 'annual' | 'settings';

export function MainLayout() {
  const [activeTab, setActiveTab] = useState<Tab>('setup');
  const { data, logout } = useApp();

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-md no-print border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4 mb-4">
            <button
              onClick={handleLogout}
              className="self-start sm:self-auto flex items-center gap-2 px-3 py-2 sm:px-4 bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-red-600 rounded-lg transition-all transform hover:scale-105 text-sm sm:text-base shadow-sm hover:shadow"
            >
              <LogOut className="w-4 h-4" />
              <span>התנתק</span>
            </button>
            <div className="flex-1 text-center order-first sm:order-none">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
                {data.settings.budgetTitle}
              </h1>
              <p className="text-sm sm:text-base text-gray-500 mt-1">
                {data.settings.budgetSubtitle}
              </p>
            </div>
            <div className="hidden sm:block sm:w-[80px] md:w-[100px]"></div>
          </div>

          <nav className="flex gap-1 sm:gap-2 border-b-2 border-gray-200 overflow-x-auto">
            <button
              onClick={() => setActiveTab('setup')}
              className={`px-3 sm:px-4 md:px-6 py-2 sm:py-3 font-medium transition-colors whitespace-nowrap text-sm sm:text-base relative ${
                activeTab === 'setup'
                  ? 'border-b-3 border-blue-500 text-blue-600 font-semibold'
                  : 'text-gray-600 hover:text-blue-600 hover:border-b-2 hover:border-blue-300'
              }`}
            >
              הגדרת תקציב
            </button>
            <button
              onClick={() => setActiveTab('monthly')}
              className={`px-3 sm:px-4 md:px-6 py-2 sm:py-3 font-medium transition-colors whitespace-nowrap text-sm sm:text-base relative ${
                activeTab === 'monthly'
                  ? 'border-b-3 border-blue-500 text-blue-600 font-semibold'
                  : 'text-gray-600 hover:text-blue-600 hover:border-b-2 hover:border-blue-300'
              }`}
            >
              מעקב חודשי
            </button>
            <button
              onClick={() => setActiveTab('annual')}
              className={`px-3 sm:px-4 md:px-6 py-2 sm:py-3 font-medium transition-colors whitespace-nowrap text-sm sm:text-base relative ${
                activeTab === 'annual'
                  ? 'border-b-3 border-blue-500 text-blue-600 font-semibold'
                  : 'text-gray-600 hover:text-blue-600 hover:border-b-2 hover:border-blue-300'
              }`}
            >
              סיכום שנתי
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3 sm:px-4 md:px-6 py-2 sm:py-3 font-medium transition-colors whitespace-nowrap text-sm sm:text-base relative ${
                activeTab === 'settings'
                  ? 'border-b-3 border-blue-500 text-blue-600 font-semibold'
                  : 'text-gray-600 hover:text-blue-600 hover:border-b-2 hover:border-blue-300'
              }`}
            >
              הגדרות
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'setup' && <BudgetSetup />}
        {activeTab === 'monthly' && <MonthlyTracking />}
        {activeTab === 'annual' && <AnnualSummary />}
        {activeTab === 'settings' && <Settings />}
      </main>

      <SyncStatus />

      <Modal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        title="התנתקות"
      >
        <div className="space-y-6">
          <p className="text-gray-700 text-right">
            האם אתה בטוח שברצונך להתנתק? כל הנתונים שלך שמורים בענן.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setShowLogoutConfirm(false)}
              className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium"
            >
              ביטול
            </button>
            <button
              onClick={confirmLogout}
              className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors font-medium"
            >
              התנתק
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
