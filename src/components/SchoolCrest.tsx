import { useSiteSettings } from '../lib/SiteSettingsContext';

interface SchoolCrestProps {
  width?: number;
  height?: number;
  className?: string;
}

export function SchoolCrest({ width = 42, height = 44, className = '' }: SchoolCrestProps) {
  const { settings } = useSiteSettings();
  const letter = (settings.crestLetter || settings.schoolName.charAt(0) || 'F').slice(0, 2).toUpperCase();

  if (settings.logoUrl) {
    return (
      <img
        src={settings.logoUrl}
        alt={settings.schoolName}
        width={width}
        height={height}
        className={`object-contain rounded shrink-0 bg-white/90 p-0.5 ${className}`}
      />
    );
  }

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 42 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M21 2L38 8V21C38 31.5 30.7 39.8 21 42C11.3 39.8 4 31.5 4 21V8L21 2Z"
        fill="#0B2447"
        stroke="#F4B41A"
        strokeWidth="2.5"
      />
      <text
        x="21"
        y="28"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Playfair Display, Georgia, serif"
        fontSize={letter.length > 1 ? '14' : '19'}
        fontWeight="700"
      >
        {letter}
      </text>
    </svg>
  );
}
