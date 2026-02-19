'use client';

type Props = {
  type: 'success' | 'error';
  children: React.ReactNode;
  className?: string;
};

/** مستطيل رسالة نجاح (أخضر) أو خطأ (أحمر) لتحسين وضوح التغذية الراجعة */
export function MessageBlock({ type, children, className = '' }: Props) {
  return (
    <div
      role="alert"
      className={`rounded-xl border px-4 py-3 text-sm ${className} ${
        type === 'success'
          ? 'bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200'
          : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
      }`}
    >
      {children}
    </div>
  );
}
