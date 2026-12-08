import React from 'react';

interface StepIconProps {
  id: string;
  className?: string;
}

export const StepIcon: React.FC<StepIconProps> = ({ id, className = 'w-5 h-5' }) => {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true,
  };

  switch (id) {
    case 'granola':
      // Granola clusters
      return (
        <svg {...common}>
          <path d="M5.5 14.5c0-1.7 1.4-3 3.2-3s3.2 1.3 3.2 3-1.4 2.8-3.2 2.8-3.2-1.1-3.2-2.8Z" />
          <path d="M12.2 15.2c0-1.5 1.3-2.7 2.9-2.7s2.9 1.2 2.9 2.7-1.3 2.5-2.9 2.5-2.9-1-2.9-2.5Z" />
          <path d="M8.8 9.2c0-1.4 1.3-2.5 2.8-2.5s2.8 1.1 2.8 2.5-1.3 2.3-2.8 2.3-2.8-.9-2.8-2.3Z" />
          <circle cx="16.5" cy="9.5" r="1.4" />
          <circle cx="6.2" cy="9.8" r="1.1" />
        </svg>
      );
    case 'yogurt':
      // Yogurt bowl
      return (
        <svg {...common}>
          <path d="M4.5 11.5h15c0 4.4-3.3 7.5-7.5 7.5s-7.5-3.1-7.5-7.5Z" />
          <path d="M7 11.5c.6-2 2.4-3.2 4.8-3.2 1.2 0 2.3.4 3.2 1.1.9-.6 2.1-.6 3 .2" />
          <path d="M14.5 5.5 17 8.8" />
          <path d="M9 19.5h6" />
        </svg>
      );
    case 'compote':
      // Compote spiral
      return (
        <svg {...common}>
          <path d="M12 12c.8 0 1.4.6 1.4 1.4 0 1.4-1.3 2.3-2.6 2.3-2.1 0-3.5-1.8-3.5-3.9 0-2.9 2.3-5.1 5.2-5.1 3.5 0 6.2 2.8 6.2 6.3 0 4.1-3.4 7.2-7.5 7.2-4.4 0-7.7-3.4-7.7-7.7" />
        </svg>
      );
    case 'honey':
      // Honey drop
      return (
        <svg {...common}>
          <path d="M12 3.8c-2.8 4.2-6 7.5-6 11a6 6 0 0 0 12 0c0-3.5-3.2-6.8-6-11Z" />
          <path d="M9.6 15.2a2.6 2.6 0 0 0 2.4 2.4" />
        </svg>
      );
    case 'cloud':
      // Whipped yogurt cloud
      return (
        <svg {...common}>
          <path d="M7.2 17.5h10.1a3.7 3.7 0 0 0 .6-7.3 5.2 5.2 0 0 0-9.9-1.4A3.9 3.9 0 0 0 7.2 17.5Z" />
        </svg>
      );
    case 'berries':
      // Berry
      return (
        <svg {...common}>
          <path d="M12 7.5c-3.5 0-6 2.8-5.3 6.5.6 3.2 3.1 6 5.3 6s4.7-2.8 5.3-6c.7-3.7-1.8-6.5-5.3-6.5Z" />
          <path d="M9.5 6.8c.8.6 1.8.8 2.5.7.7.1 1.7-.1 2.5-.7" />
          <path d="M12 4.2v3.2" />
          <circle cx="10.2" cy="12" r="0.4" fill="currentColor" />
          <circle cx="13.8" cy="12.5" r="0.4" fill="currentColor" />
          <circle cx="12" cy="15.3" r="0.4" fill="currentColor" />
        </svg>
      );
    case 'crunch':
    default:
      // Star-over-line (finish)
      return (
        <svg {...common}>
          <path d="M12 4.5 13.4 8.6 17.5 10 13.4 11.4 12 15.5 10.6 11.4 6.5 10 10.6 8.6 12 4.5Z" />
          <path d="M5 18.8h14" />
        </svg>
      );
  }
};
