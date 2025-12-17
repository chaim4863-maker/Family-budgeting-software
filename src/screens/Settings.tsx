import React, { useState } from 'react';
import { Save, RefreshCw, Key, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Settings() {
  const { data, updateSettings, logout } = useApp();
  const [title, setTitle] = useState(data.settings.budgetTitle);
  const [subtitle, setSubtitle] = useState(data.settings.budgetSubtitle);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showPinInfo, setShowPinInfo] = useState(false);

  const handleSave = () => {
    updateSettings({
      budgetTitle: title,
      budgetSubtitle: subtitle,
    });
    alert('ההגדרות נשמרו בהצלחה!');
  };

  const handleReset = () => {
    if (window.confirm('האם אתה בטוח? פעולה זו תמחק את כל הנתונים ותיצור תקציב חדש.')) {
      logout();
      window.location.reload();
    }
  };

  const hasChanges = title !== data.settings.budgetTitle || subtitle !== data.settings.budgetSubtitle;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">הגדרות כלליות</h2>

        <div className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2 text-right">
              כותרת התקציב
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
              placeholder="תקציב הצמיחה שלנו"
            />
          </div>

          <div>
            <label htmlFor="subtitle" className="block text-sm font-medium text-gray-700 mb-2 text-right">
              תת-כותרת
            </label>
            <input
              id="subtitle"
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
              placeholder="עושים סדר בכסף, בנחת"
            />
          </div>

          <button
            onClick={handleSave}
            disabled={!hasChanges}
            className="w-full bg-gradient-to-l from-amber-500 to-orange-500 text-white font-semibold py-3 px-6 rounded-xl hover:from-amber-600 hover:to-orange-600 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-lg flex items-center justify-center gap-2"
          >
            <Save className="w-5 h-5" />
            <span>שמור שינויים</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">ניהול קוד גישה</h2>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <Key className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-right flex-1">
              <p className="text-blue-900 font-semibold mb-2">
                קוד הגישה שלך מאובטח בענן
              </p>
              <p className="text-sm text-blue-800 leading-relaxed">
                הקוד שלך מחבר אותך לתקציב המשפחתי. שתף אותו רק עם בני משפחה מהימנים.
                אם שכחת את הקוד, תצטרך ליצור תקציב חדש.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => setShowPinInfo(!showPinInfo)}
          className="w-full bg-blue-100 hover:bg-blue-200 text-blue-800 font-semibold py-3 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
        >
          <Key className="w-5 h-5" />
          <span>{showPinInfo ? 'הסתר מידע' : 'מידע על קוד הגישה'}</span>
        </button>

        {showPinInfo && (
          <div className="mt-4 bg-gray-50 border border-gray-200 rounded-lg p-4">
            <ul className="text-sm text-gray-700 space-y-2 text-right list-disc list-inside">
              <li>הקוד הוא בן 4 ספרות ומזהה את התקציב המשפחתי שלך</li>
              <li>כל מי שמכיר את הקוד יכול לגשת לתקציב ולערוך אותו</li>
              <li>שמור את הקוד במקום בטוח</li>
              <li>אי אפשר לשחזר קוד שנשכח - תצטרך ליצור תקציב חדש</li>
            </ul>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-red-200">
        <h2 className="text-2xl font-bold text-red-600 mb-4">אזור מסוכן</h2>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="text-right flex-1">
              <p className="text-red-900 font-semibold mb-2">
                איפוס מלא של המערכת
              </p>
              <p className="text-sm text-red-800 leading-relaxed">
                פעולה זו תמחק את כל הנתונים ותנתק אותך. תצטרך להזין קוד חדש כדי ליצור תקציב חדש.
                <strong className="block mt-1">אין דרך לשחזר נתונים לאחר איפוס!</strong>
              </p>
            </div>
          </div>
        </div>

        {!showResetConfirm ? (
          <button
            onClick={() => setShowResetConfirm(true)}
            className="w-full bg-red-100 hover:bg-red-200 text-red-700 font-semibold py-3 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-5 h-5" />
            <span>איפוס מערכת</span>
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-center text-red-600 font-semibold">האם אתה בטוח לחלוטין?</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleReset}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-xl transition-all"
              >
                כן, אפס הכל
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-xl transition-all"
              >
                ביטול
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
