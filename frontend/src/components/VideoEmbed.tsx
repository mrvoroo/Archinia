'use client';

import { toDriveVideoEmbedUrl } from '@/lib/drive-image-url';

function getYouTubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

function getVimeoId(url: string): string | null {
  const m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return m ? m[1] : null;
}

type Props = { url: string; title?: string | null; className?: string };

export function VideoEmbed({ url, title, className = '' }: Props) {
  const ytId = getYouTubeId(url);
  const vimeoId = getVimeoId(url);
  const driveEmbedUrl = toDriveVideoEmbedUrl(url);

  if (ytId) {
    return (
      <div className={`aspect-video w-full rounded-lg overflow-hidden bg-black ${className}`}>
        <iframe
          src={`https://www.youtube.com/embed/${ytId}`}
          title={title || 'YouTube video'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full"
        />
      </div>
    );
  }

  if (vimeoId) {
    return (
      <div className={`aspect-video w-full rounded-lg overflow-hidden bg-black ${className}`}>
        <iframe
          src={`https://player.vimeo.com/video/${vimeoId}`}
          title={title || 'Vimeo video'}
          allow="fullscreen; picture-in-picture"
          allowFullScreen
          className="w-full h-full"
        />
      </div>
    );
  }

  if (driveEmbedUrl) {
    return (
      <div className={`aspect-video w-full rounded-lg overflow-hidden bg-black ${className}`}>
        <iframe
          src={driveEmbedUrl}
          title={title || 'Google Drive video'}
          allow="autoplay; fullscreen"
          allowFullScreen
          className="w-full h-full"
        />
      </div>
    );
  }

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={`text-sm underline text-blue-600 dark:text-blue-400 block ${className}`}>
      {title || 'Video'} ↗
    </a>
  );
}
