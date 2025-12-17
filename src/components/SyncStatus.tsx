import React from 'react';
import { Cloud, CloudOff, Loader2, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function SyncStatus() {
  const { syncStatus } = useApp();

  if (syncStatus === 'idle') return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 no-print">
      <div className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-lg ${
        syncStatus === 'synced' ? 'bg-green-50 border border-green-200' :
        syncStatus === 'saving' ? 'bg-blue-50 border border-blue-200' :
        'bg-red-50 border border-red-200'
      }`}>
        {syncStatus === 'saving' && (
          <>
            <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
            <span className="text-sm font-medium text-blue-700">נשמר...</span>
          </>
        )}
        {syncStatus === 'synced' && (
          <>
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-green-700">מסונכרן לענן</span>
          </>
        )}
        {syncStatus === 'error' && (
          <>
            <CloudOff className="w-4 h-4 text-red-600" />
            <span className="text-sm font-medium text-red-700">שגיאת סנכרון</span>
          </>
        )}
      </div>
    </div>
  );
}
