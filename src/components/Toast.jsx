import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-react';

export default function ToastContainer({ toasts }) {
  const styles = {
    success: 'bg-emerald-900 text-emerald-50 border-emerald-700',
    error: 'bg-rose-900 text-rose-50 border-rose-700',
    warning: 'bg-amber-900 text-amber-50 border-amber-700',
    info: 'bg-slate-900 text-white border-slate-700'
  };

  const Icon = ({ type }) => {
    if (type === 'success') return <CheckCircle2 className="w-4 h-4 shrink-0" />;
    if (type === 'error') return <AlertCircle className="w-4 h-4 shrink-0" />;
    if (type === 'warning') return <AlertTriangle className="w-4 h-4 shrink-0" />;
    return <Info className="w-4 h-4 shrink-0" />;
  };

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium ${styles[t.type] || styles.info}`}
        >
          <Icon type={t.type} />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
