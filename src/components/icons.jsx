const svgBase = {
  viewBox: '0 0 24 24',
  'aria-hidden': true,
  focusable: 'false'
};

export function ArchIcon(props) {
  return (
    <svg {...svgBase} fill="currentColor" {...props}>
      <path d="M12 3.2c-3.4 0-5.3 2-5.3 5.1V21h10.6V8.3c0-3.1-1.9-5.1-5.3-5.1Z" />
    </svg>
  );
}

export function PlayIcon(props) {
  return (
    <svg {...svgBase} fill="currentColor" {...props}>
      <path d="M8 5.4a1 1 0 0 1 1.5-.87l10 6.6a1 1 0 0 1 0 1.74l-10 6.6A1 1 0 0 1 8 18.6V5.4Z" />
    </svg>
  );
}

export function PauseIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" {...props}>
      <path d="M9 5.5v13M15 5.5v13" />
    </svg>
  );
}

export function ResetIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 5v5h5" />
      <path d="M4.6 10a8 8 0 1 1 .5 5.4" />
    </svg>
  );
}

export function PlusIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...props}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function CheckIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

export function TrashIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 7h16M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4l.8-12" />
      <path d="M10 11v5.5M14 11v5.5" />
    </svg>
  );
}

export function SunIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
    </svg>
  );
}

export function MoonIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
    </svg>
  );
}

export function SoundOnIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  );
}

export function SoundOffIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
      <path d="m16 9.5 5 5M21 9.5l-5 5" />
    </svg>
  );
}

export function SettingsIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </svg>
  );
}

export function CloseIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function CalendarIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3.5" y="4.5" width="17" height="16" rx="3" />
      <path d="M8 3v3M16 3v3M3.5 9.5h17M8.5 14h4" />
    </svg>
  );
}

export function ArmchairIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 11.5V8.6A2.1 2.1 0 0 1 8.1 6.5h7.8A2.1 2.1 0 0 1 18 8.6v2.9" />
      <path d="M4.6 11.4a1.7 1.7 0 0 0-1.6 1.7v2.3a1.9 1.9 0 0 0 1.9 1.9h14.2a1.9 1.9 0 0 0 1.9-1.9v-2.3a1.7 1.7 0 0 0-1.6-1.7" />
      <path d="M7 17.3v1.9M17 17.3v1.9M6.6 11.6h10.8" />
    </svg>
  );
}

export function CloudRainIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M7.2 15.2a3.8 3.8 0 0 1-.6-7.55A5.4 5.4 0 0 1 17 8.1a3.2 3.2 0 0 1 .5 6.35" />
      <path d="M8.4 17.4 7.7 19.5M12 17.4l-.7 2.1M15.6 17.4l-.7 2.1" />
    </svg>
  );
}

export function TreeIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 3.5 6.8 11h3L5.5 16.6h13L14.2 11h3L12 3.5Z" />
      <path d="M12 16.6v3.9" />
    </svg>
  );
}

export function SquareIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="4.5" y="4.5" width="15" height="15" rx="3" />
    </svg>
  );
}

export function WavesIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 9.2c1.6 0 1.6-1.5 3.2-1.5S7.8 9.2 9.4 9.2s1.6-1.5 3.2-1.5 1.6 1.5 3.2 1.5S17.4 7.7 19 7.7" />
      <path d="M3 14.5c1.6 0 1.6-1.5 3.2-1.5s1.6 1.5 3.2 1.5 1.6-1.5 3.2-1.5 1.6 1.5 3.2 1.5 1.6-1.5 3.2-1.5" />
    </svg>
  );
}

export function NoiseIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 12h2.2l1.4-4.5 2.4 9 2.2-6.5 1.9 4.5 1.5-2.5H21" />
    </svg>
  );
}

export function FlameIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 3.2c.5 3.2-2.9 4.2-2.9 7.2a3 3 0 0 0 6 0c0-1-.25-1.85-.7-2.55-.15 1.15-.7 1.75-1.5 1.75-.85 0-1.35-.65-1.35-1.55 0-1.5.75-2.85.45-4.85Z" />
      <path d="M12 20.8a6 6 0 0 1-3.7-10.7c-.15 1.5.4 2.3 1.25 2.3" />
      <path d="M12 20.8a6 6 0 0 0 3.7-10.7c.15 1.5-.4 2.3-1.25 2.3" />
    </svg>
  );
}

export function SparkIcon(props) {
  return (
    <svg {...svgBase} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 3.5c.55 4.2 2.3 6 6.5 6.5-4.2.55-5.95 2.3-6.5 6.5-.55-4.2-2.3-5.95-6.5-6.5 4.2-.5 5.95-2.3 6.5-6.5Z" />
      <path d="M18.5 15.5c.25 1.9 1 2.7 3 3-2 .25-2.75 1-3 3-.25-2-1-2.75-3-3 2-.3 2.75-1.1 3-3Z" />
    </svg>
  );
}
