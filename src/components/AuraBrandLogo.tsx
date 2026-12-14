import React, { useEffect, useState } from 'react';

interface AuraBrandLogoProps {
  storeName?: string;
  logoSrc?: string;
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
}

/**
 * Flexible logo container designed to accommodate the official AURA brand logo
 * (horizontal wordmark or emblem via `logoSrc`) without structural changes.
 * Does not fabricate a replacement logo icon.
 */
export const AuraBrandLogo: React.FC<AuraBrandLogoProps> = ({
  storeName = 'أورا',
  logoSrc,
  variant = 'light',
  size = 'md',
}) => {
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
  }, [logoSrc]);

  const shortArabicName = storeName.split('—')[0]?.trim() || 'أورا';
  const isDark = variant === 'dark';

  return (
    <span
      data-aura-logo-slot="true"
      className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${
        size === 'sm' ? 'min-h-[32px]' : 'min-h-[36px]'
      }`}
    >
      {logoSrc && !logoFailed ? (
        <span
          className={`flex items-center justify-center overflow-hidden ${
            size === 'sm' ? 'h-8 max-w-[132px]' : 'h-9 max-w-[164px]'
          }`}
        >
          <img
            src={logoSrc}
            alt={`شعار ${shortArabicName}`}
            onError={() => setLogoFailed(true)}
            className="h-full w-auto max-w-full object-contain"
          />
        </span>
      ) : (
        <span className="flex items-baseline gap-2.5">
          <span
            dir="ltr"
            className={`font-editorial font-semibold tracking-[0.24em] leading-none ${
              size === 'sm' ? 'text-xl' : 'text-2xl'
            } ${isDark ? 'text-[#FAF6F2]' : 'text-[#5B1B2E]'}`}
          >
            AURA
          </span>
          <span
            aria-hidden="true"
            className={`h-3.5 w-px ${isDark ? 'bg-[#C6A472]/60' : 'bg-[#C6A472]'}`}
          />
          <span
            className={`font-heading font-bold leading-none ${
              size === 'sm' ? 'text-base' : 'text-lg'
            } ${isDark ? 'text-[#EFE5D4]' : 'text-[#26171C]'}`}
          >
            {shortArabicName}
          </span>
        </span>
      )}
    </span>
  );
};
