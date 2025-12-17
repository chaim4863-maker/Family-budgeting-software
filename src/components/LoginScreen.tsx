import React, { useState } from 'react';
import { Lock, Loader2, Plus, LogIn } from 'lucide-react';
import { useApp } from '../context/AppContext';

type LoginMode = 'select' | 'new' | 'existing';

export function LoginScreen() {
  const [mode, setMode] = useState<LoginMode>('select');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useApp();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      setError('יש להזין קוד בן 4 ספרות');
      return;
    }

    if (mode === 'new') {
      if (confirmPin.length !== 4 || !/^\d{4}$/.test(confirmPin)) {
        setError('יש לאשר את הקוד');
        return;
      }
      if (pin !== confirmPin) {
        setError('הקודים אינם תואמים');
        return;
      }
    }

    setIsLoading(true);
    try {
      const result = await login(pin, mode === 'new');
      if (!result.success) {
        setError(result.error || 'שגיאה בטעינת נתונים, נסה שוב');
      }
    } catch (err) {
      setError('שגיאה בחיבור לענן');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePinChange = (value: string) => {
    if (/^\d*$/.test(value) && value.length <= 4) {
      setPin(value);
      setError('');
    }
  };

  const handleConfirmPinChange = (value: string) => {
    if (/^\d*$/.test(value) && value.length <= 4) {
      setConfirmPin(value);
      setError('');
    }
  };

  const resetForm = () => {
    setPin('');
    setConfirmPin('');
    setError('');
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 flex items-center justify-center p-4 relative overflow-hidden print:hidden">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmOTczMTYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE0YzMuMzEzIDAgNiAyLjY4NiA2IDZzLTIuNjg3IDYtNiA2LTYtMi42ODYtNi02IDIuNjg3LTYgNi02ek0yNCAzNGMzLjMxMyAwIDYgMi42ODYgNiA2cy0yLjY4NyA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ny02IDYtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-40"></div>
      <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-10 max-w-md w-full relative z-10 transform transition-all hover:shadow-3xl">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-full p-5 shadow-lg transform transition-transform hover:scale-110 hover:rotate-3">
              <Lock className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-2">
            תקציב המשפחה
          </h1>
          <p className="text-gray-600 text-lg">
            ניהול תקציב חכם ופשוט
          </p>
        </div>

        {mode === 'select' && (
          <div className="space-y-4">
            <button
              onClick={() => { setMode('new'); resetForm(); }}
              className="w-full bg-gradient-to-l from-amber-500 to-orange-500 text-white font-semibold py-4 px-6 rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all transform hover:scale-105 hover:-translate-y-0.5 shadow-lg hover:shadow-xl flex items-center justify-center gap-3"
            >
              <Plus className="w-6 h-6" />
              <span>יצירת תקציב חדש</span>
            </button>
            <button
              onClick={() => { setMode('existing'); resetForm(); }}
              className="w-full bg-white border-2 border-gray-300 text-gray-700 font-semibold py-4 px-6 rounded-xl hover:bg-gray-50 hover:border-amber-400 transition-all transform hover:scale-105 hover:-translate-y-0.5 shadow hover:shadow-lg flex items-center justify-center gap-3"
            >
              <LogIn className="w-6 h-6" />
              <span>כניסה לתקציב קיים</span>
            </button>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                <p className="text-sm text-blue-900 text-right leading-relaxed">
                  <strong>מה ההבדל?</strong>
                </p>
                <ul className="text-sm text-blue-800 text-right space-y-1.5">
                  <li><strong>תקציב חדש:</strong> צור קוד משפחה חדש והתחל לנהל תקציב</li>
                  <li><strong>תקציב קיים:</strong> היכנס עם קוד קיים שקיבלת מבן משפחה</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {mode === 'new' && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="pin" className="block text-sm font-medium text-gray-700 mb-2 text-right">
                בחר קוד משפחה (4 ספרות)
              </label>
              <input
                id="pin"
                type="text"
                inputMode="numeric"
                value={pin}
                onChange={(e) => handlePinChange(e.target.value)}
                className="w-full px-4 py-3 text-center text-2xl tracking-widest border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                placeholder="••••"
                maxLength={4}
                disabled={isLoading}
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="confirmPin" className="block text-sm font-medium text-gray-700 mb-2 text-right">
                אשר את הקוד
              </label>
              <input
                id="confirmPin"
                type="text"
                inputMode="numeric"
                value={confirmPin}
                onChange={(e) => handleConfirmPinChange(e.target.value)}
                className="w-full px-4 py-3 text-center text-2xl tracking-widest border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                placeholder="••••"
                maxLength={4}
                disabled={isLoading}
              />
            </div>

            {error && (
              <p className="text-red-600 text-sm text-right">
                {error}
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => { setMode('select'); resetForm(); }}
                disabled={isLoading}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-xl transition-all disabled:opacity-50"
              >
                חזרה
              </button>
              <button
                type="submit"
                disabled={isLoading || pin.length !== 4 || confirmPin.length !== 4}
                className="flex-1 bg-gradient-to-l from-amber-500 to-orange-500 text-white font-semibold py-3 px-6 rounded-xl hover:from-amber-600 hover:to-orange-600 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-lg flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>יוצר...</span>
                  </>
                ) : (
                  <span>צור תקציב</span>
                )}
              </button>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-900 text-right leading-relaxed">
                <strong>חשוב:</strong> שמור את הקוד במקום בטוח! תזדקק לו כדי להיכנס ולשתף עם בני משפחה
              </p>
            </div>
          </form>
        )}

        {mode === 'existing' && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="pin" className="block text-sm font-medium text-gray-700 mb-2 text-right">
                הזן קוד משפחה (4 ספרות)
              </label>
              <input
                id="pin"
                type="text"
                inputMode="numeric"
                value={pin}
                onChange={(e) => handlePinChange(e.target.value)}
                className="w-full px-4 py-3 text-center text-2xl tracking-widest border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                placeholder="••••"
                maxLength={4}
                disabled={isLoading}
                autoFocus
              />
              {error && (
                <p className="text-red-600 text-sm mt-2 text-right">
                  {error}
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => { setMode('select'); resetForm(); }}
                disabled={isLoading}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-xl transition-all disabled:opacity-50"
              >
                חזרה
              </button>
              <button
                type="submit"
                disabled={isLoading || pin.length !== 4}
                className="flex-1 bg-gradient-to-l from-amber-500 to-orange-500 text-white font-semibold py-3 px-6 rounded-xl hover:from-amber-600 hover:to-orange-600 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-lg flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>טוען...</span>
                  </>
                ) : (
                  <span>כניסה</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
