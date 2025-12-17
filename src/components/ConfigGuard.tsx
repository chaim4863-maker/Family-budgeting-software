import React from 'react';
import { Cloud, AlertTriangle } from 'lucide-react';

interface ConfigGuardProps {
  children: React.ReactNode;
}

export function ConfigGuard({ children }: ConfigGuardProps) {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return (
      <div dir="rtl" className="min-h-screen bg-gradient-to-br from-amber-50 to-yellow-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-lg w-full">
          <div className="flex justify-center mb-4">
            <div className="bg-amber-100 rounded-full p-4">
              <Cloud className="w-12 h-12 text-amber-600" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-3 text-center">
            חסרה הגדרת ענן
          </h1>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-right">
                <p className="text-amber-900 font-semibold mb-2">
                  יש להגדיר את משתני הסביבה של Supabase:
                </p>
                <ul className="text-sm text-amber-800 space-y-1 list-disc list-inside">
                  <li>VITE_SUPABASE_URL</li>
                  <li>VITE_SUPABASE_ANON_KEY</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="text-right text-sm text-gray-600 space-y-2">
            <p className="font-semibold">הוראות:</p>
            <ol className="list-decimal list-inside space-y-1 mr-4">
              <li>צור קובץ <code className="bg-gray-100 px-1 rounded">.env</code> בשורש הפרויקט</li>
              <li>הוסף את המשתנים הנדרשים</li>
              <li>הפעל מחדש את שרת הפיתוח</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
