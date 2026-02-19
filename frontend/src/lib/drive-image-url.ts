/**
 * استخراج معرف ملف Google Drive من الرابط.
 * صيغ مدعومة: /file/d/FILE_ID/view أو /file/d/FILE_ID أو ?id=FILE_ID أو &id=FILE_ID أو /uc?id=FILE_ID
 */
export function getDriveFileId(url: string | null | undefined): string | null {
  if (!url || !url.trim()) return null;
  const s = url.trim();
  if (!s.includes("drive.google.com")) return null;
  const fileMatch = s.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return fileMatch[1];
  const openMatch = s.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (openMatch) return openMatch[1];
  const ucMatch = s.match(/\/uc\?id=([a-zA-Z0-9_-]+)/);
  return ucMatch ? ucMatch[1] : null;
}

/**
 * تحويل رابط Google Drive إلى رابط عرض صورة يعمل داخل <img src="">.
 * نستخدم واجهة thumbnail لأنها أقل عرضة للحظر من Google عند التضمين.
 * الملف على Drive يجب أن يكون مشاركاً: "أي شخص لديه الرابط يمكنه العرض".
 * @param url الرابط الأصلي (أو رابط مباشر لصورة)
 * @param width عرض تقريبي للصورة (مثلاً 1920 للعرض الكامل)
 */
export function toDriveImageUrl(url: string | null | undefined, width = 1920): string {
  if (!url || !url.trim()) return "";
  const s = url.trim();
  if (!s.includes("drive.google.com")) return s;

  const id = getDriveFileId(s);
  if (!id) return s;

  return `https://drive.google.com/thumbnail?id=${id}&sz=w${Math.min(width, 2000)}`;
}

/** التحقق من أن الرابط لصورة من Google Drive */
export function isDriveUrl(url: string | null | undefined): boolean {
  return !!url && url.trim().includes("drive.google.com");
}

/**
 * تحويل رابط فيديو Google Drive إلى رابط للتضمين (iframe).
 * يعرض الفيديو مباشرة داخل الصفحة بدون انتقال لـ Drive.
 * الملف على Drive يجب أن يكون مشاركاً: "أي شخص لديه الرابط يمكنه العرض".
 * صيغ مدعومة: /file/d/FILE_ID/view أو ?id=FILE_ID
 */
export function toDriveVideoEmbedUrl(url: string | null | undefined): string | null {
  const id = getDriveFileId(url);
  if (!id) return null;
  return `https://drive.google.com/file/d/${id}/preview`;
}

/**
 * تحويل رابط PDF (مباشر أو Google Drive) إلى رابط معاينة للتضمين في iframe.
 * Drive: نفس واجهة /preview تعمل للـ PDF.
 */
export function toPdfPreviewUrl(url: string | null | undefined): string {
  if (!url || !url.trim()) return "";
  const s = url.trim();
  const driveId = getDriveFileId(s);
  if (driveId) return `https://drive.google.com/file/d/${driveId}/preview`;
  return s;
}

/**
 * استخراج رابط صورة مصغّرة (thumbnail) من رابط فيديو لعرضها تحت السلايد.
 * مدعوم: YouTube, Vimeo, Google Drive.
 */
export function getVideoThumbnailUrl(url: string | null | undefined): string | null {
  if (!url || !url.trim()) return null;
  const s = url.trim();
  const ytMatch = s.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch) return `https://img.youtube.com/vi/${ytMatch[1]}/mqdefault.jpg`;
  const vimeoMatch = s.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) return `https://vumbnail.com/${vimeoMatch[1]}.jpg`;
  const driveId = getDriveFileId(s);
  if (driveId) return `https://drive.google.com/thumbnail?id=${driveId}&sz=w400`;
  return null;
}
