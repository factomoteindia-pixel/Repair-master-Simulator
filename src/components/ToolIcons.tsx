import { DecorId, ToolId } from '../game/types';

export function ToolSvgIcon({
  tool,
  className = 'w-6 h-6',
  tier = 1,
}: {
  tool: ToolId;
  className?: string;
  tier?: 1 | 2 | 3;
}) {
  const accent = tier === 3 ? '#e2b44f' : tier === 2 ? '#d98f4e' : '#c97e42';

  switch (tool) {
    case 'screwdriver':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none">
          <path d="M18.2 4.6l5.2 5.2-2.2 2.2-5.2-5.2 2.2-2.2z" fill={accent} stroke="#2b1e14" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M15.8 7.2l5 5-5.6 5.6-5-5 5.6-5.6z" fill="#7c4728" stroke="#2b1e14" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M11.6 16.4l-5.6 5.6-2 2.2 1.2 1.2 2.2-2 5.6-5.6" stroke="#c8ced4" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.2 23.2l-1.4 1.4" stroke="#2b1e14" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'brush':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none">
          <path d="M18.5 4.2l5.3 5.3-7.6 7.6-5.3-5.3 7.6-7.6z" fill={accent} stroke="#2b1e14" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M10.4 12.2l5.4 5.4-1.8 1.8-5.4-5.4 1.8-1.8z" fill="#c7cbd1" stroke="#2b1e14" strokeWidth="1.4" />
          <path d="M8.6 14.4L3.8 20.6l3.6 3.6 6.2-4.8-5-5z" fill="#e9d2a2" stroke="#2b1e14" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M6.4 18.2l3.4 3.4" stroke="#9e7b47" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'solder':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none">
          <path d="M19.8 3.6l4.6 4.6-6.2 6.2-4.6-4.6 6.2-6.2z" fill="#637483" stroke="#2b1e14" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M13.6 9.8l4.6 4.6-2 2-4.6-4.6 2-2z" fill={accent} stroke="#2b1e14" strokeWidth="1.4" />
          <path d="M11.6 13.4L5.2 21l2 2 7.6-6.4" fill="#cfd6dd" stroke="#2b1e14" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="5.2" cy="22.8" r="2.2" fill="#f39c38" opacity="0.9" />
        </svg>
      );
    case 'parts':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none">
          <circle cx="14" cy="14" r="5" fill="#d9b25f" stroke="#2b1e14" strokeWidth="1.6" />
          <path d="M14 5.5v3M14 19.5v3M5.5 14h3M19.5 14h3M8 8l2.2 2.2M17.8 17.8L20 20M20 8l-2.2 2.2M10.2 17.8L8 20" stroke="#2b1e14" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="14" cy="14" r="2" fill="#f7eedd" stroke="#2b1e14" strokeWidth="1.2" />
        </svg>
      );
    case 'power':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none">
          <circle cx="14" cy="14" r="9.5" fill="#f2c464" stroke="#2b1e14" strokeWidth="1.6" />
          <path d="M14 7.5v6.5" stroke="#2b1e14" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M9.8 10.6a6 6 0 1 0 8.4 0" stroke="#2b1e14" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
  }
}

export function CoinSvg({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <circle cx="12" cy="12" r="9" fill="#e5b34c" stroke="#5b3b12" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="6" stroke="#a6721f" strokeWidth="1.2" />
      <path d="M12 8.2v7.6M10 10.2c0-1 4-1 4 .4s-4 1.2-4 2.8 4 1.3 4 .4" stroke="#6c4514" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function DecorSvg({ id, className = 'w-14 h-14' }: { id: DecorId; className?: string }) {
  switch (id) {
    case 'mug':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M44 28h5a6 6 0 0 1 0 12h-5" stroke="#8a5640" strokeWidth="4" strokeLinecap="round" />
          <rect x="16" y="24" width="28" height="28" rx="6" fill="#d9c6aa" stroke="#463225" strokeWidth="2.5" />
          <rect x="18" y="32" width="24" height="12" fill="#8f5d42" opacity="0.7" />
          <path d="M24 18c-2-4 2-6 0-10M33 17c-2-4 2-6 0-9" stroke="#e9e0d2" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
    case 'fern':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M22 36h20l-3 18H25l-3-18z" fill="#b96d49" stroke="#43281b" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="19" y="32" width="26" height="6" rx="2" fill="#c97d58" stroke="#43281b" strokeWidth="2" />
          <path d="M32 32C28 20 18 14 14 16c6 8 10 14 18 16z" fill="#5e8a59" stroke="#2c4429" strokeWidth="1.8" />
          <path d="M32 32C36 18 46 12 50 15c-6 9-11 15-18 17z" fill="#6d9b65" stroke="#2c4429" strokeWidth="1.8" />
          <path d="M32 32c-1-12-1-20 0-24 2 8 3 16 0 24z" fill="#4f7c4b" stroke="#2c4429" strokeWidth="1.8" />
        </svg>
      );
    case 'cactus':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M22 38h20l-3 16H25l-3-16z" fill="#d9c6ad" stroke="#433226" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="20" y="34" width="24" height="6" rx="2" fill="#ead9c1" stroke="#433226" strokeWidth="2" />
          <rect x="25" y="13" width="14" height="23" rx="7" fill="#5f8f69" stroke="#2a4530" strokeWidth="2" />
          <path d="M25 24h-4a3 3 0 0 1-3-3v-4M39 22h4a3 3 0 0 0 3-3v-3" stroke="#5f8f69" strokeWidth="5" strokeLinecap="round" />
          <circle cx="32" cy="12" r="3" fill="#e58c73" stroke="#612c1f" strokeWidth="1.4" />
        </svg>
      );
    case 'manuals':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="10" y="38" width="44" height="12" rx="2" fill="#4c6b7c" stroke="#23323b" strokeWidth="2" />
          <rect x="14" y="27" width="38" height="11" rx="2" fill="#a85a42" stroke="#3c1e15" strokeWidth="2" />
          <rect x="12" y="17" width="36" height="10" rx="2" fill="#708964" stroke="#2a3825" strokeWidth="2" />
          <path d="M18 44h28M22 32h22M20 22h20" stroke="#f4ebda" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'magnifier':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M36 38l14 14" stroke="#6b4226" strokeWidth="6" strokeLinecap="round" />
          <circle cx="26" cy="28" r="14" fill="#d8e9e9" stroke="#c28e3c" strokeWidth="4.5" />
          <circle cx="26" cy="28" r="14" stroke="#4f3615" strokeWidth="1.4" />
          <path d="M19 22a9 9 0 0 1 8-4" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
    case 'lights':
      return (
        <svg viewBox="0 0 120 40" className={className} fill="none">
          <path d="M0 10 Q30 28 60 12 T120 12" stroke="#493524" strokeWidth="2.2" fill="none" />
          {[18, 42, 68, 92, 110].map((x, i) => (
            <g key={x}>
              <circle cx={x} cy={i % 2 === 0 ? 20 : 16} r="9" fill="#f7c85d" opacity="0.35" />
              <circle cx={x} cy={i % 2 === 0 ? 20 : 16} r="4.2" fill="#ffe9a6" stroke="#754c19" strokeWidth="1.4" />
            </g>
          ))}
        </svg>
      );
  }
}
