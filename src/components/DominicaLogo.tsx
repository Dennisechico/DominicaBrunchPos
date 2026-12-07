import React from 'react';

interface LogoProps {
  variant?: 'full' | 'stacked' | 'horizontal' | 'emblem' | 'compact';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  textColor?: string;
  emblemColor?: string;
  className?: string;
  showSubtitle?: boolean;
}

/**
 * Deshilado Rosette Emblem of Dominica Brunch
 * Symmetrical traditional lace & floral mandala geometry in brand cobalt blue #1400B9
 */
export const DeshiladoEmblem: React.FC<{
  size?: number;
  color?: string;
  className?: string;
}> = ({ size = 36, color = '#1400B9', className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-300 ${className}`}
      aria-label="Emblema Deshilado Dominica"
    >
      {/* Central Diamond Core */}
      <circle cx="50" cy="50" r="4.5" fill={color} />
      <path
        d="M50 42L58 50L50 58L42 50Z"
        stroke={color}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="50" cy="50" r="1.5" fill="#FAF8F5" />

      {/* 4 Cardinal Loops (North, South, East, West) */}
      <g stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {/* North */}
        <path d="M50 42 C 45 32, 38 24, 45 16 C 50 10, 50 10, 55 16 C 62 24, 55 32, 50 42 Z" />
        <circle cx="50" cy="22" r="3" />
        <path d="M42 22 C 34 16, 28 24, 38 32 C 43 36, 47 44, 47 44" />
        <path d="M58 22 C 66 16, 72 24, 62 32 C 57 36, 53 44, 53 44" />

        {/* South */}
        <path d="M50 58 C 45 68, 38 76, 45 84 C 50 90, 50 90, 55 84 C 62 76, 55 68, 50 58 Z" />
        <circle cx="50" cy="78" r="3" />
        <path d="M42 78 C 34 84, 28 76, 38 68 C 43 64, 47 56, 47 56" />
        <path d="M58 78 C 66 84, 72 76, 62 68 C 57 64, 53 56, 53 56" />

        {/* East */}
        <path d="M58 50 C 68 45, 76 38, 84 45 C 90 50, 90 50, 84 55 C 76 62, 68 55, 58 50 Z" />
        <circle cx="78" cy="50" r="3" />
        <path d="M78 42 C 84 34, 76 28, 68 38 C 64 43, 56 47, 56 47" />
        <path d="M78 58 C 84 66, 76 72, 68 62 C 64 57, 56 53, 56 53" />

        {/* West */}
        <path d="M42 50 C 32 45, 24 38, 16 45 C 10 50, 10 50, 16 55 C 24 62, 32 55, 42 50 Z" />
        <circle cx="22" cy="50" r="3" />
        <path d="M22 42 C 16 34, 24 28, 32 38 C 36 43, 44 47, 44 47" />
        <path d="M22 58 C 16 66, 24 72, 32 62 C 36 57, 44 53, 44 53" />

        {/* Diagonal Petal Florets (NE, NW, SE, SW) */}
        <path d="M55 45 Q 68 32 74 26 Q 80 20 78 28 Q 72 38 55 45 Z" />
        <path d="M45 45 Q 32 32 26 26 Q 20 20 22 28 Q 28 38 45 45 Z" />
        <path d="M55 55 Q 68 68 74 74 Q 80 80 78 72 Q 72 62 55 55 Z" />
        <path d="M45 55 Q 32 68 26 74 Q 20 80 22 72 Q 28 62 45 55 Z" />
      </g>
    </svg>
  );
};

export const DominicaLogo: React.FC<LogoProps> = ({
  variant = 'horizontal',
  size = 'md',
  textColor = '#403F3F',
  emblemColor = '#1400B9',
  className = '',
  showSubtitle = false
}) => {
  const sizeMap = {
    xs: { emblem: 22, title: 'text-sm', sub: 'text-[9px]', gap: 'gap-1.5' },
    sm: { emblem: 28, title: 'text-base', sub: 'text-[10px]', gap: 'gap-2' },
    md: { emblem: 38, title: 'text-xl', sub: 'text-xs', gap: 'gap-2.5' },
    lg: { emblem: 48, title: 'text-2xl', sub: 'text-xs', gap: 'gap-3' },
    xl: { emblem: 64, title: 'text-4xl sm:text-5xl', sub: 'text-sm', gap: 'gap-4' }
  };

  const currentSize = sizeMap[size];

  if (variant === 'emblem') {
    return <DeshiladoEmblem size={currentSize.emblem} color={emblemColor} className={className} />;
  }

  if (variant === 'stacked') {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        <DeshiladoEmblem size={currentSize.emblem * 1.2} color={emblemColor} className="mb-2" />
        <div className="flex flex-col items-center">
          <span
            style={{ color: textColor, fontFamily: '"Playfair Display", "Cinzel", Georgia, serif' }}
            className={`font-black tracking-[0.08em] uppercase leading-none ${currentSize.title}`}
          >
            DOMINICA
          </span>
          <span
            style={{ color: textColor, fontFamily: '"Playfair Display", "Cinzel", Georgia, serif' }}
            className={`font-bold tracking-[0.2em] italic uppercase leading-tight text-xs sm:text-sm mt-0.5`}
          >
            BRUNCH
          </span>
          {showSubtitle && (
            <span
              style={{ color: emblemColor }}
              className="text-[9px] sm:text-[10px] font-bold tracking-[0.25em] uppercase mt-1 opacity-90"
            >
              AGUASCALIENTES
            </span>
          )}
        </div>
      </div>
    );
  }

  // Horizontal / Full Lockup (faithful to the user's provided logo asset)
  return (
    <div className={`inline-flex items-center ${currentSize.gap} ${className}`}>
      <DeshiladoEmblem size={currentSize.emblem} color={emblemColor} />
      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-1.5">
          <span
            style={{ color: textColor, fontFamily: '"Playfair Display", "Cinzel", Georgia, serif' }}
            className={`font-black tracking-[0.06em] uppercase ${currentSize.title}`}
          >
            DOMINICA
          </span>
          <span
            style={{ color: textColor, fontFamily: '"Playfair Display", "Cinzel", Georgia, serif' }}
            className="font-bold tracking-[0.14em] italic uppercase text-xs sm:text-sm"
          >
            BRUNCH
          </span>
        </div>
        {showSubtitle && (
          <span
            style={{ color: emblemColor }}
            className="text-[9px] font-extrabold tracking-[0.22em] uppercase mt-0.5"
          >
            AGUASCALIENTES
          </span>
        )}
      </div>
    </div>
  );
};
