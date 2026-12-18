import { useState } from 'react';
import { HeartHandshake } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'Little Angels Child Welfare & Family Care',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EAF4FB] via-[#F2EFFA] to-[#FDF2EA] text-slate-600 p-6 text-center ${className}`}
      >
        <HeartHandshake className="w-10 h-10 text-[#1E4E79] mb-3 opacity-80" aria-hidden="true" />
        <p className="text-sm font-medium text-slate-700 max-w-xs">{fallbackLabel}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
