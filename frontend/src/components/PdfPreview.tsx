'use client';

import { toPdfPreviewUrl } from '@/lib/drive-image-url';

type Props = {
  url: string;
  title?: string | null;
  className?: string;
};

/**
 * معاينة PDF داخل الصفحة (رابط مباشر أو Google Drive).
 * الملف على Drive يجب أن يكون مشاركاً: "أي شخص لديه الرابط يمكنه العرض".
 */
export function PdfPreview({ url, title, className = '' }: Props) {
  const previewUrl = toPdfPreviewUrl(url);
  if (!previewUrl) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={`text-sm underline text-blue-600 dark:text-blue-400 block ${className}`}>
        {title || 'PDF'} ↗
      </a>
    );
  }
  return (
    <div className={`w-full rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 ${className}`}>
      {title && (
        <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300 px-3 py-2 border-b border-neutral-200 dark:border-neutral-700 truncate">
          {title}
        </p>
      )}
      <iframe
        src={previewUrl}
        title={title || 'PDF preview'}
        className="w-full aspect-[4/3] min-h-[360px] border-0"
        allow="fullscreen"
      />
    </div>
  );
}
