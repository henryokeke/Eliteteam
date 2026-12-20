import React, { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import { ASSETS } from '../lib/defaults';
import { sanitizeHref } from '../lib/validation';

const LEGACY_ASSET_MAP: Record<string, string> = {
  '/src/assets/images/hero_elite_innovation_1797781178078.jpg': ASSETS.hero,
  '/src/assets/images/project_ai_research_1797781176875.jpg': ASSETS.aiResearch,
  '/src/assets/images/project_cybersecurity_lab_1797781177851.jpg': ASSETS.cybersecurity,
  '/src/assets/images/initiative_digital_inclusion_1797781177709.jpg': ASSETS.digitalInclusion,
  '/src/assets/images/event_innovation_summit_1797781178556.jpg': ASSETS.summit,
  '/src/assets/images/about_community_collab_1797781179426.jpg': ASSETS.collab,
};

interface MediaImgProps {
  src?: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  fallbackTitle?: string;
  aspectClass?: string;
}

export const MediaImg: React.FC<MediaImgProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  containerClassName = '',
  fallbackTitle,
  aspectClass = '',
}) => {
  const [failed, setFailed] = useState(false);
  const mappedSrc = src && LEGACY_ASSET_MAP[src] ? LEGACY_ASSET_MAP[src] : src;
  const safeSrc = mappedSrc ? sanitizeHref(mappedSrc) : '';

  useEffect(() => {
    setFailed(false);
  }, [safeSrc]);

  const showImage = Boolean(safeSrc && safeSrc !== '#' && !failed);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#0b1533] via-[#0a1124] to-[#111d42] ${aspectClass} ${containerClassName}`}
    >
      {showImage ? (
        <img
          src={safeSrc}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={className}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-400">
          <Layers className="w-7 h-7 text-cyan-400/70 mb-2" />
          <span className="text-xs font-medium text-slate-300/90 line-clamp-2">
            {fallbackTitle || alt}
          </span>
        </div>
      )}
    </div>
  );
};
