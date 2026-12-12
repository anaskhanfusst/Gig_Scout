import React from 'react';

export interface BrandLogoProps {
  className?: string;
  /** 'brand' shows original orange logo; 'dark' renders dark monochrome (for orange/accent buttons); 'light' renders white monochrome */
  tone?: 'brand' | 'dark' | 'light';
  alt?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'w-4 h-4',
  tone = 'brand',
  alt = 'Gig Scout',
}) => {
  const filterClass =
    tone === 'dark'
      ? 'brightness-0'
      : tone === 'light'
      ? 'brightness-0 invert'
      : '';

  return (
    <img
      src="/logo.png"
      alt={alt}
      draggable={false}
      className={`inline-block shrink-0 object-contain select-none ${filterClass} ${className}`}
    />
  );
};

export interface BrandLogoBadgeProps {
  size?: 'sm' | 'md' | 'lg';
  light?: boolean;
  className?: string;
}

export const BrandLogoBadge: React.FC<BrandLogoBadgeProps> = ({
  size = 'md',
  light = false,
  className = '',
}) => {
  const boxSize =
    size === 'sm'
      ? 'w-7 h-7 rounded-lg p-1'
      : size === 'lg'
      ? 'w-10 h-10 rounded-xl p-1.5'
      : 'w-8 h-8 rounded-lg p-1';

  const surface = light
    ? 'bg-[#FFF5F0] border border-[#E07A5F]/25 shadow-sm'
    : 'bg-[#1F1915] border border-[#332A22] shadow-md shadow-black/30';

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${boxSize} ${surface} ${className}`}
    >
      <img
        src="/logo.png"
        alt="Gig Scout"
        draggable={false}
        className="w-full h-full object-contain select-none"
      />
    </span>
  );
};
