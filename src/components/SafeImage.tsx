import { useState } from 'react';
import { ArmyEmblem } from './ArmyEmblem';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="w-full h-full bg-gradient-to-br from-[#0E241B] via-[#133326] to-[#1D4A37] flex flex-col items-center justify-center p-6 text-center text-white/85"
        role="img"
        aria-label={alt}
      >
        <ArmyEmblem className="w-10 h-10 mb-3" />
        <span className="text-xs font-medium tracking-wide max-w-[200px]">
          {fallbackTitle || alt}
        </span>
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
