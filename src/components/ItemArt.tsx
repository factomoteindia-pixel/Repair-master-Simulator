import React, { memo } from 'react';
import { getAllDirtClean, getRepairPhase } from '../game/engine';
import { getGraphicsConfig } from '../game/graphics';
import { GraphicsTier, RepairItemSpec, RepairSession } from '../game/types';

export interface ItemArtProps {
  spec: RepairItemSpec;
  session: RepairSession;
  mode?: 'interactive' | 'before' | 'after' | 'shelf';
  hintActive?: boolean;
  colorblindSafe?: boolean;
  graphicsTier?: GraphicsTier;
  onScrewTap?: (screwId: string, clientX: number, clientY: number) => void;
  onPanelTap?: (clientX: number, clientY: number) => void;
  onDirtInteract?: (dirtId: string, clientX: number, clientY: number, isClick: boolean) => void;
  onPartTap?: (clientX: number, clientY: number) => void;
  onSolderStart?: (padId: string, clientX: number, clientY: number) => void;
  onSolderEnd?: () => void;
  onPowerTap?: (clientX: number, clientY: number) => void;
}

function getEffectiveFlags(mode: ItemArtProps['mode'], session: RepairSession) {
  if (mode === 'before') {
    return {
      panelOpen: false,
      dirtScale: 1,
      partSwapped: false,
      soldersDone: false,
      screwsRemoved: false,
      poweredOn: false,
    };
  }
  if (mode === 'after' || mode === 'shelf') {
    return {
      panelOpen: false,
      dirtScale: 0,
      partSwapped: true,
      soldersDone: true,
      screwsRemoved: false,
      poweredOn: true,
    };
  }
  return {
    panelOpen: session.panelOpen,
    dirtScale: 1,
    partSwapped: session.partSwapped,
    soldersDone: session.solders.every((p) => p.done),
    screwsRemoved: session.screws.every((s) => s.removed),
    poweredOn: session.complete && session.tested,
  };
}

function renderItemBody(
  id: RepairItemSpec['id'],
  poweredOn: boolean,
  panelOpen: boolean
) {
  switch (id) {
    case 'brass-lamp':
      return (
        <g>
          {/* Warm glow cone when powered on */}
          {poweredOn && (
            <g className="animate-lamp-breathe" style={{ transformOrigin: '260px 185px' }}>
              <circle cx="260" cy="185" r="145" fill="url(#lampGlow)" />
              <polygon points="168,215 352,215 445,355 75,355" fill="#ffd978" opacity="0.16" />
            </g>
          )}
          {/* Heavy brass pedestal base */}
          <ellipse cx="260" cy="316" rx="76" ry="18" fill="#8b6226" stroke="#362410" strokeWidth="3" />
          <path d="M214 310c0-18 18-24 46-24s46 6 46 24" fill="#c79540" stroke="#362410" strokeWidth="3" />
          <rect x="249" y="252" width="22" height="40" rx="4" fill="#d9ab54" stroke="#362410" strokeWidth="3" />
          {/* Shade body */}
          <path
            d="M174 114c0-18 38-30 86-30s86 12 86 30l24 146H150l24-146z"
            fill={poweredOn ? '#f9cf72' : '#d6c198'}
            stroke="#362410"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Inner brass chamber */}
          <rect
            x="166"
            y="148"
            width="188"
            height="136"
            rx="16"
            fill="#433223"
            stroke="#2a1d12"
            strokeWidth="2.5"
            opacity={panelOpen ? 1 : 0.92}
          />
          {/* Wire guide inside */}
          <path d="M260 218v34" stroke="#b9583c" strokeWidth="4" strokeLinecap="round" />
          <path d="M242 252h36" stroke="#d9b466" strokeWidth="3" strokeLinecap="round" />
          {/* Socket cup */}
          <rect x="242" y="206" width="36" height="18" rx="4" fill="#c99642" stroke="#2d1f11" strokeWidth="2.5" />
          {/* Pull chain */}
          <path d="M332 246v42" stroke="#b38333" strokeWidth="2.8" strokeDasharray="3 3" />
          <circle cx="332" cy="292" r="8" fill={poweredOn ? '#ffe394' : '#d6a44b'} stroke="#362410" strokeWidth="2.4" />
        </g>
      );

    case 'walkman':
      return (
        <g>
          {/* Main cobalt & cream body */}
          <rect x="138" y="106" width="244" height="208" rx="22" fill="#3a6380" stroke="#1e2d39" strokeWidth="3.5" />
          <rect x="148" y="116" width="224" height="188" rx="16" fill="#2d4f67" stroke="#1b2b36" strokeWidth="2" />
          {/* Interior tape deck cavity */}
          <rect x="166" y="138" width="188" height="146" rx="10" fill="#2b2623" stroke="#171412" strokeWidth="2.5" />
          {/* Two reel hubs */}
          <g style={{ transformOrigin: '214px 198px' }} className={poweredOn ? 'animate-spin-slow' : ''}>
            <circle cx="214" cy="198" r="24" fill="#d8cbb4" stroke="#211c17" strokeWidth="2.5" />
            <circle cx="214" cy="198" r="10" fill="#2b2623" />
            <path d="M214 182v32M198 198h32" stroke="#85755e" strokeWidth="2" />
          </g>
          <g style={{ transformOrigin: '306px 198px' }} className={poweredOn ? 'animate-spin-slow' : ''}>
            <circle cx="306" cy="198" r="24" fill="#d8cbb4" stroke="#211c17" strokeWidth="2.5" />
            <circle cx="306" cy="198" r="10" fill="#2b2623" />
            <path d="M306 182v32M290 198h32" stroke="#85755e" strokeWidth="2" />
          </g>
          {/* Green PCB strip */}
          <rect x="176" y="254" width="168" height="22" rx="4" fill="#3a6b4f" stroke="#1d3627" strokeWidth="1.8" />
          <path d="M194 268h132" stroke="#d9b466" strokeWidth="2.2" />
          {/* Top play button */}
          <rect x="318" y="88" width="44" height="22" rx="5" fill={poweredOn ? '#e89d3c' : '#c9c2b5'} stroke="#1e2d39" strokeWidth="2.5" />
          <rect x="276" y="92" width="32" height="16" rx="4" fill="#a84e3d" stroke="#1e2d39" strokeWidth="2" />
          {/* Side accent */}
          <rect x="130" y="160" width="10" height="44" rx="4" fill="#c9a557" stroke="#1e2d39" strokeWidth="2" />
          {poweredOn && (
            <g>
              <text x="242" y="86" fill="#ffd97d" fontSize="22" className="animate-note-rise" style={{ '--nx': '-18px' } as React.CSSProperties}>♪</text>
              <text x="276" y="82" fill="#ffe8a6" fontSize="20" className="animate-note-rise" style={{ '--nx': '20px', animationDelay: '0.6s' } as React.CSSProperties}>♫</text>
            </g>
          )}
        </g>
      );

    case 'radio':
      return (
        <g>
          {poweredOn && <circle cx="260" cy="210" r="145" fill="url(#lampGlow)" opacity="0.55" />}
          {/* Walnut wooden cabinet */}
          <rect x="108" y="114" width="304" height="192" rx="22" fill="#7c4a2d" stroke="#311a0e" strokeWidth="4" />
          <rect x="122" y="128" width="276" height="164" rx="14" fill="#3a281d" stroke="#24160e" strokeWidth="2.5" />
          {/* Chassis floor */}
          <rect x="138" y="146" width="244" height="126" rx="8" fill="#4f564f" stroke="#262b26" strokeWidth="2" />
          {/* Vacuum tubes */}
          <g>
            <rect x="246" y="158" width="26" height="48" rx="12" fill={poweredOn ? '#ffda88' : '#b7c0be'} stroke="#2c2a26" strokeWidth="2" opacity="0.9" />
            <rect x="252" y="176" width="14" height="22" rx="3" fill={poweredOn ? '#f38c2c' : '#585c5b'} />
            <rect x="282" y="164" width="22" height="42" rx="10" fill={poweredOn ? '#ffda88' : '#b7c0be'} stroke="#2c2a26" strokeWidth="2" opacity="0.88" />
            <rect x="287" y="179" width="12" height="18" rx="2" fill={poweredOn ? '#f38c2c' : '#585c5b'} />
          </g>
          {/* Power bus */}
          <path d="M312 188v60" stroke="#c86b42" strokeWidth="3.5" />
          {/* Feet */}
          <rect x="136" y="304" width="28" height="12" rx="4" fill="#3e2414" />
          <rect x="356" y="304" width="28" height="12" rx="4" fill="#3e2414" />
          {/* Tuning knob */}
          <circle cx="368" cy="240" r="18" fill={poweredOn ? '#e8b658' : '#c79c52'} stroke="#2b190d" strokeWidth="2.5" />
          <line x1="368" y1="240" x2={poweredOn ? 380 : 358} y2="230" stroke="#2b190d" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'camera':
      return (
        <g>
          {poweredOn && (
            <circle cx="346" cy="146" r="85" fill="url(#lampGlow)" opacity="0.7" />
          )}
          {/* Leatherette TLR body */}
          <rect x="164" y="96" width="192" height="218" rx="18" fill="#393e3c" stroke="#181b1a" strokeWidth="4" />
          <rect x="174" y="106" width="172" height="198" rx="12" fill="#4f5653" stroke="#232826" strokeWidth="2" />
          {/* Top viewfinder hood */}
          <rect x="194" y="76" width="132" height="26" rx="6" fill="#2c302e" stroke="#181b1a" strokeWidth="3" />
          {/* Chrome interior chassis */}
          <rect x="190" y="124" width="140" height="162" rx="10" fill="#2d302f" stroke="#191c1b" strokeWidth="2" />
          {/* Top viewing lens */}
          <circle cx="260" cy="160" r="28" fill="#9ea6a4" stroke="#1e2221" strokeWidth="3" />
          <circle cx="260" cy="160" r="18" fill="#2f5666" stroke="#191c1b" strokeWidth="2" />
          <circle cx="253" cy="153" r="5" fill="#d9eef2" opacity="0.75" />
          {/* Lower taking lens bay */}
          <circle cx="260" cy="242" r="38" fill="#8b9290" stroke="#1e2221" strokeWidth="3" />
          <circle cx="260" cy="242" r="25" fill="#1e2426" />
          {/* Flash sync wire */}
          <path d="M320 186v34" stroke="#d9a14c" strokeWidth="3" />
          {/* Shutter button */}
          <circle cx="346" cy="146" r="12" fill={poweredOn ? '#f5b951' : '#c95c48'} stroke="#1b1817" strokeWidth="2.5" />
          {/* Side leather strap lugs */}
          <rect x="150" y="182" width="16" height="20" rx="4" fill="#c9a557" stroke="#231c15" strokeWidth="2" />
          <rect x="354" y="182" width="16" height="20" rx="4" fill="#c9a557" stroke="#231c15" strokeWidth="2" />
        </g>
      );

    case 'robot':
      return (
        <g>
          {/* Antenna */}
          <line x1="260" y1="68" x2="260" y2="96" stroke="#42332a" strokeWidth="4" />
          <circle cx="260" cy="64" r="9" fill={poweredOn ? '#ffe07d' : '#c95e47'} stroke="#331d16" strokeWidth="2.5" />
          {/* Head */}
          <rect x="208" y="92" width="104" height="58" rx="14" fill="#b9533f" stroke="#331d16" strokeWidth="3.5" />
          {/* Glowing eyes */}
          <circle cx="238" cy="120" r="12" fill={poweredOn ? '#ffe588' : '#747a78'} stroke="#2c1c16" strokeWidth="2.5" />
          <circle cx="282" cy="120" r="12" fill={poweredOn ? '#ffe588' : '#747a78'} stroke="#2c1c16" strokeWidth="2.5" />
          {/* Torso */}
          <rect x="174" y="156" width="172" height="140" rx="18" fill="#c45c47" stroke="#331d16" strokeWidth="3.5" />
          {/* Arms */}
          <rect x="136" y="176" width="38" height="82" rx="12" fill="#8b9496" stroke="#2b2623" strokeWidth="3" />
          <rect x="346" y="176" width="38" height="82" rx="12" fill="#8b9496" stroke="#2b2623" strokeWidth="3" />
          {/* Feet */}
          <rect x="200" y="296" width="44" height="22" rx="8" fill="#5e6569" stroke="#262321" strokeWidth="3" />
          <rect x="276" y="296" width="44" height="22" rx="8" fill="#5e6569" stroke="#262321" strokeWidth="3" />
          {/* Open gear chest cavity */}
          <rect x="192" y="172" width="136" height="106" rx="10" fill="#3a332d" stroke="#221d18" strokeWidth="2.5" />
          {/* Fixed companion gear */}
          <g style={{ transformOrigin: '226px 210px' }} className={poweredOn ? 'animate-spin-slow' : ''}>
            <circle cx="226" cy="210" r="18" fill="#c89e4e" stroke="#2c1f10" strokeWidth="2" />
            <circle cx="226" cy="210" r="6" fill="#3a332d" />
          </g>
          {/* Wind-up key */}
          <g style={{ transformOrigin: '368px 224px' }} className={poweredOn ? 'animate-spin-slow' : ''}>
            <rect x="352" y="220" width="22" height="8" rx="3" fill="#e0b557" stroke="#2c1f10" strokeWidth="2" />
            <circle cx="384" cy="214" r="9" fill="#e0b557" stroke="#2c1f10" strokeWidth="2.2" />
            <circle cx="384" cy="234" r="9" fill="#e0b557" stroke="#2c1f10" strokeWidth="2.2" />
          </g>
          {poweredOn && <circle cx="260" cy="120" r="46" fill="url(#lampGlow)" opacity="0.35" />}
        </g>
      );

    case 'music-box':
      return (
        <g>
          {/* Carved cedar box */}
          <rect x="134" y="140" width="252" height="148" rx="16" fill="#8f5b3a" stroke="#341d10" strokeWidth="4" />
          <rect x="148" y="154" width="224" height="120" rx="10" fill="#5e3a23" stroke="#2b170b" strokeWidth="2" />
          {/* Golden brass pin cylinder */}
          <g style={{ transformOrigin: '260px 206px' }}>
            <rect x="176" y="180" width="168" height="44" rx="10" fill="#d9b159" stroke="#3b290f" strokeWidth="2.5" />
            {[194, 214, 232, 250, 268, 286, 304, 322].map((x, idx) => (
              <circle
                key={x}
                cx={x}
                cy={poweredOn ? 196 + ((idx * 5) % 16) : 202 + ((idx * 7) % 14)}
                r="2.4"
                fill="#5e4016"
              />
            ))}
          </g>
          {/* Music comb base */}
          <rect x="176" y="238" width="168" height="28" rx="4" fill="#a8b0b3" stroke="#2a2d2e" strokeWidth="2" />
          {[188, 200, 212, 224, 236, 248, 272, 284, 296, 308, 320, 332].map((x) => (
            <line key={x} x1={x} y1="226" x2={x} y2="260" stroke="#3b4042" strokeWidth="2.2" />
          ))}
          {/* Side crank handle */}
          <path d="M386 224h18" stroke="#c89e4e" strokeWidth="5" strokeLinecap="round" />
          <circle cx="406" cy="224" r="11" fill="#e0b860" stroke="#3b290f" strokeWidth="2.5" />
          {poweredOn && (
            <g>
              <text x="210" y="128" fill="#ffd97d" fontSize="24" className="animate-note-rise" style={{ '--nx': '-16px' } as React.CSSProperties}>♫</text>
              <text x="268" y="120" fill="#ffe9ad" fontSize="22" className="animate-note-rise" style={{ '--nx': '10px', animationDelay: '0.5s' } as React.CSSProperties}>♪</text>
              <text x="316" y="130" fill="#ffd97d" fontSize="20" className="animate-note-rise" style={{ '--nx': '20px', animationDelay: '1.0s' } as React.CSSProperties}>♩</text>
            </g>
          )}
        </g>
      );

    case 'toaster':
      return (
        <g>
          {/* Popping golden toast when powered on! */}
          {poweredOn && (
            <g className="animate-float-slow">
              <path
                d="M196 142c-10-20 4-40 28-36h72c24-4 38 16 28 36v26H196v-26z"
                fill="#dca15d"
                stroke="#4a2b10"
                strokeWidth="3"
              />
              <path d="M214 118h92" stroke="#b97834" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
            </g>
          )}
          {/* Copper chrome body */}
          <rect x="130" y="136" width="260" height="164" rx="28" fill="#c07343" stroke="#391f10" strokeWidth="4" />
          <rect x="148" y="152" width="224" height="132" rx="18" fill="#3a2f2a" stroke="#211a17" strokeWidth="2.5" />
          {/* Heating element rails */}
          {[184, 206, 228].map((y) => (
            <line
              key={y}
              x1="176"
              y1={y}
              x2="344"
              y2={y}
              stroke={poweredOn ? '#ff9b42' : '#6c625b'}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          ))}
          {poweredOn && <circle cx="260" cy="206" r="110" fill="url(#lampGlow)" opacity="0.4" />}
          {/* Lower feet */}
          <rect x="150" y="298" width="44" height="12" rx="5" fill="#2d2420" />
          <rect x="326" y="298" width="44" height="12" rx="5" fill="#2d2420" />
          {/* Lever slot & handle */}
          <rect x="394" y="176" width="18" height="72" rx="6" fill="#2c221d" />
          <rect
            x="388"
            y={poweredOn ? 222 : 186}
            width="34"
            height="16"
            rx="6"
            fill="#e5b34c"
            stroke="#391f10"
            strokeWidth="2.5"
          />
        </g>
      );

    case 'timer':
      return (
        <g>
          {/* Twin bells on top */}
          <path d="M180 120a28 28 0 0 1 48-20" fill="#c9a152" stroke="#312412" strokeWidth="3" />
          <path d="M340 120a28 28 0 0 0-48-20" fill="#c9a152" stroke="#312412" strokeWidth="3" />
          {/* Enamel round body */}
          <circle cx="260" cy="212" r="106" fill="#5c8e82" stroke="#223631" strokeWidth="4" />
          <circle cx="260" cy="212" r="88" fill="#efe6d3" stroke="#2c3a36" strokeWidth="2.5" />
          {/* Interior brass movement */}
          <circle cx="260" cy="212" r="78" fill="#463b30" stroke="#26201a" strokeWidth="2" />
          {/* Gear arcs */}
          <circle cx="260" cy="212" r="46" fill="none" stroke="#c89e4e" strokeWidth="4" strokeDasharray="10 6" />
          <circle cx="260" cy="212" r="24" fill="#d9b466" stroke="#342611" strokeWidth="2" />
          {/* Minute hand visible on top when closed */}
          {!panelOpen && (
            <line
              x1="260"
              y1="212"
              x2="260"
              y2="146"
              stroke="#2b2118"
              strokeWidth="4"
              strokeLinecap="round"
            />
          )}
          {poweredOn && (
            <g>
              <path d="M168 88c-8 6-12 16-12 24" stroke="#f5cb62" strokeWidth="3" strokeLinecap="round" className="animate-lamp-breathe" />
              <path d="M352 88c8 6 12 16 12 24" stroke="#f5cb62" strokeWidth="3" strokeLinecap="round" className="animate-lamp-breathe" />
            </g>
          )}
        </g>
      );
  }
}

function renderCoverPanel(id: RepairItemSpec['id'], poweredOn: boolean, dirty: boolean) {
  const fillTint = dirty ? 0.16 : 0;
  switch (id) {
    case 'brass-lamp':
      return (
        <g>
          <path
            d="M174 114c0-18 38-30 86-30s86 12 86 30l24 146H150l24-146z"
            fill={poweredOn ? '#ffe08a' : '#e6cf9f'}
            stroke="#3d2912"
            strokeWidth="3.5"
            opacity="0.92"
          />
          <line x1="260" y1="88" x2="260" y2="256" stroke="#c89e4e" strokeWidth="2" opacity="0.45" />
          {fillTint > 0 && (
            <path d="M180 120l-24 134h208l-24-134z" fill="#6b563f" opacity={fillTint} />
          )}
        </g>
      );
    case 'walkman':
      return (
        <g>
          <rect x="158" y="128" width="204" height="164" rx="14" fill="#d9d1c2" stroke="#1e2d39" strokeWidth="3" />
          <rect x="184" y="160" width="152" height="72" rx="8" fill={poweredOn ? '#435867' : '#2e3c46'} stroke="#1e2d39" strokeWidth="2.5" />
          <circle cx="222" cy="196" r="14" fill="#ece3d3" opacity={poweredOn ? 0.95 : 0.8} />
          <circle cx="298" cy="196" r="14" fill="#ece3d3" opacity={poweredOn ? 0.95 : 0.8} />
          <rect x="186" y="250" width="148" height="24" rx="4" fill="#b85a42" opacity="0.88" />
          {fillTint > 0 && <rect x="158" y="128" width="204" height="164" rx="14" fill="#5e4b39" opacity={fillTint} />}
        </g>
      );
    case 'radio':
      return (
        <g>
          <rect x="128" y="134" width="264" height="150" rx="14" fill="#b8986b" stroke="#2f1a0d" strokeWidth="3" />
          {/* Speaker cloth grille */}
          {[156, 172, 188, 204, 220, 236, 252].map((x) => (
            <line key={x} x1={x} y1="150" x2={x} y2="268" stroke="#6f5331" strokeWidth="3" />
          ))}
          {/* Backlit radio dial window */}
          <rect x="278" y="156" width="96" height="44" rx="6" fill={poweredOn ? '#ffe194' : '#d8ccb4'} stroke="#311a0e" strokeWidth="2.5" />
          <line x1="292" y1="178" x2="360" y2="178" stroke="#4a3723" strokeWidth="2" />
          <line x1={poweredOn ? 332 : 308} y1="164" x2={poweredOn ? 332 : 308} y2="192" stroke="#c0472f" strokeWidth="3" />
          {fillTint > 0 && <rect x="128" y="134" width="264" height="150" rx="14" fill="#4f3d2b" opacity={fillTint} />}
        </g>
      );
    case 'camera':
      return (
        <g>
          <rect x="178" y="114" width="164" height="186" rx="14" fill="#4b5250" stroke="#181b1a" strokeWidth="3" />
          <circle cx="260" cy="160" r="30" fill="#bfc5c3" stroke="#1e2221" strokeWidth="3" />
          <circle cx="260" cy="160" r="20" fill="#325969" />
          <circle cx="260" cy="242" r="38" fill="#bfc5c3" stroke="#1e2221" strokeWidth="3" />
          <circle cx="260" cy="242" r="25" fill={poweredOn ? '#43798c' : '#2c3d44'} />
          <circle cx="250" cy="232" r="6" fill="#e6f5f7" opacity="0.65" />
          {fillTint > 0 && <rect x="178" y="114" width="164" height="186" rx="14" fill="#4b4235" opacity={fillTint} />}
        </g>
      );
    case 'robot':
      return (
        <g>
          <rect x="188" y="168" width="144" height="114" rx="12" fill="#e0d3b6" stroke="#331d16" strokeWidth="3" />
          <rect x="206" y="186" width="108" height="44" rx="6" fill={poweredOn ? '#7db8a2' : '#536264'} stroke="#2c241d" strokeWidth="2.5" />
          <path d="M214 208h20l8-12 12 24 10-12h40" stroke={poweredOn ? '#fff2b3' : '#b8c4c4'} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="228" cy="256" r="8" fill={poweredOn ? '#f29e38' : '#b9533f'} stroke="#2d1d15" strokeWidth="2" />
          <circle cx="260" cy="256" r="8" fill={poweredOn ? '#6dc283' : '#5b7d64'} stroke="#2d1d15" strokeWidth="2" />
          <circle cx="292" cy="256" r="8" fill={poweredOn ? '#f2cb57' : '#b89444'} stroke="#2d1d15" strokeWidth="2" />
          {fillTint > 0 && <rect x="188" y="168" width="144" height="114" rx="12" fill="#5e4b39" opacity={fillTint} />}
        </g>
      );
    case 'music-box':
      return (
        <g>
          <rect x="144" y="150" width="232" height="128" rx="12" fill="#a86d48" stroke="#341d10" strokeWidth="3" />
          <rect x="164" y="168" width="192" height="92" rx="8" fill="none" stroke="#e0b860" strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="260" cy="214" r="24" fill="#d9b159" stroke="#3b290f" strokeWidth="2" />
          <path d="M254 222v-16l14-4v16" stroke="#3b290f" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          {fillTint > 0 && <rect x="144" y="150" width="232" height="128" rx="12" fill="#4f3d2b" opacity={fillTint} />}
        </g>
      );
    case 'toaster':
      return (
        <g>
          <rect x="140" y="144" width="240" height="148" rx="22" fill="#d48a57" stroke="#391f10" strokeWidth="3.5" />
          <path d="M168 172h184" stroke="#f7cfa8" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
          <rect x="218" y="218" width="84" height="22" rx="6" fill="#4b2e1b" />
          <circle cx="260" cy="229" r="6" fill={poweredOn ? '#ffd068' : '#856e5e'} />
          {fillTint > 0 && <rect x="140" y="144" width="240" height="148" rx="22" fill="#4a3829" opacity={fillTint} />}
        </g>
      );
    case 'timer':
      return (
        <g>
          <circle cx="260" cy="212" r="96" fill="#70a397" stroke="#223631" strokeWidth="3.5" />
          <circle cx="260" cy="212" r="78" fill="#f7efdf" stroke="#2c3a36" strokeWidth="2.5" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="260"
              y1="142"
              x2="260"
              y2={deg % 90 === 0 ? '156' : '150'}
              stroke="#2d231a"
              strokeWidth={deg % 90 === 0 ? '3' : '2'}
              transform={`rotate(${deg} 260 212)`}
            />
          ))}
          <circle cx="260" cy="212" r="10" fill="#c95a42" stroke="#2d231a" strokeWidth="2" />
          <line x1="260" y1="212" x2={poweredOn ? 305 : 260} y2={poweredOn ? 185 : 158} stroke="#2d231a" strokeWidth="4" strokeLinecap="round" />
          {fillTint > 0 && <circle cx="260" cy="212" r="96" fill="#4a3c2f" opacity={fillTint} />}
        </g>
      );
  }
}

function renderPartGraphic(id: RepairItemSpec['id'], x: number, y: number, swapped: boolean, poweredOn: boolean) {
  if (id === 'brass-lamp') {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <circle cx="0" cy="-6" r="24" fill={swapped ? (poweredOn ? '#fff3a6' : '#f7e6ad') : '#776d61'} stroke="#2c2013" strokeWidth="2.6" />
        {!swapped && <path d="M-8 -12l16 14M6 -14l-14 14" stroke="#2e241b" strokeWidth="2.2" strokeLinecap="round" />}
        {swapped && <path d="M-7 -4c0-10 14-10 14 0" stroke="#c97d28" strokeWidth="2.6" fill="none" />}
        <rect x="-10" y="14" width="20" height="10" rx="2" fill="#9a8b74" stroke="#2c2013" strokeWidth="2" />
      </g>
    );
  }
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x="-26"
        y="-18"
        width="52"
        height="36"
        rx="10"
        fill={swapped ? '#e5c16a' : '#7a685b'}
        stroke="#2c2013"
        strokeWidth="2.6"
      />
      {swapped ? (
        <path d="M-9 0l6 7 13-14" stroke="#2c4a2e" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M-8 -8l16 16M8 -8l-16 16" stroke="#361c16" strokeWidth="3.2" strokeLinecap="round" />
      )}
    </g>
  );
}

function ItemArtInner({
  spec,
  session,
  mode = 'interactive',
  hintActive = false,
  colorblindSafe = false,
  graphicsTier = 'high',
  onScrewTap,
  onPanelTap,
  onDirtInteract,
  onPartTap,
  onSolderStart,
  onSolderEnd,
  onPowerTap,
}: ItemArtProps) {
  const flags = getEffectiveFlags(mode, session);
  const phase = mode === 'interactive' ? getRepairPhase(session) : 'complete';
  const dirtyOverall = mode === 'before' || (mode === 'interactive' && !getAllDirtClean(session));
  const gfx = getGraphicsConfig(graphicsTier);
  const useShadow = mode !== 'shelf' && gfx.svgShadows;

  return (
    <svg
      viewBox="0 0 520 360"
      className="w-full h-full select-none overflow-visible"
      role="img"
      aria-label={`${spec.name} workbench view`}
    >
      <defs>
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe58c" stopOpacity={gfx.glowHalos ? '0.85' : '0.35'} />
          <stop offset="55%" stopColor="#f5be58" stopOpacity={gfx.glowHalos ? '0.28' : '0.08'} />
          <stop offset="100%" stopColor="#f5be58" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Lightweight static contact shadow (zero per-frame CPU Gaussian blur cost) */}
      {useShadow && (
        <ellipse
          cx="260"
          cy="318"
          rx={spec.id === 'radio' || spec.id === 'toaster' ? '156' : '128'}
          ry="20"
          fill="#160c05"
          opacity={graphicsTier === 'ultra' ? '0.3' : '0.22'}
          className="pointer-events-none"
        />
      )}

      <g>
        {renderItemBody(spec.id, flags.poweredOn, flags.panelOpen)}

        {/* Replacement Part Socket inside the open item */}
        {(flags.panelOpen || mode === 'interactive') && (
          <g>
            {mode === 'interactive' && flags.panelOpen && phase === 'swap' && (
              <circle
                cx={spec.partSlot.x}
                cy={spec.partSlot.y}
                r="36"
                fill="none"
                stroke={hintActive ? '#ffe07a' : '#f2c361'}
                strokeWidth={hintActive ? '4' : '2.5'}
                strokeDasharray="6 5"
                className="animate-hint-pulse pointer-events-none"
                style={{ transformOrigin: `${spec.partSlot.x}px ${spec.partSlot.y}px` }}
              />
            )}
            <g
              role={mode === 'interactive' && flags.panelOpen ? 'button' : undefined}
              tabIndex={mode === 'interactive' && flags.panelOpen ? 0 : undefined}
              aria-label={flags.partSwapped ? `${spec.partName} installed` : `Replace ${spec.partName}`}
              style={{
                opacity: flags.panelOpen ? 1 : 0,
                pointerEvents: mode === 'interactive' && flags.panelOpen ? 'auto' : 'none',
                transition: 'opacity 220ms ease',
              }}
              onClick={(e) => onPartTap?.(e.clientX, e.clientY)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onPartTap?.(400, 300);
                }
              }}
              className={mode === 'interactive' && phase === 'swap' ? 'cursor-pointer' : ''}
            >
              <circle cx={spec.partSlot.x} cy={spec.partSlot.y} r="32" fill="transparent" />
              {renderPartGraphic(spec.id, spec.partSlot.x, spec.partSlot.y, flags.partSwapped, flags.poweredOn)}
              {colorblindSafe && flags.panelOpen && (
                <text
                  x={spec.partSlot.x}
                  y={spec.partSlot.y + 34}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#fff8e8"
                >
                  {flags.partSwapped ? '✓ NEW' : '× SWAP'}
                </text>
              )}
            </g>
          </g>
        )}

        {/* Solder Pads inside open item */}
        {(flags.panelOpen || mode === 'interactive') &&
          spec.solderPads.map((pad) => {
            const runtime = session.solders.find((p) => p.id === pad.id);
            const progress = mode === 'after' ? 1 : mode === 'before' ? 0 : runtime?.progress ?? 0;
            const done = mode === 'after' ? true : mode === 'before' ? false : Boolean(runtime?.done);
            const r = 16;
            const circ = 2 * Math.PI * r;
            return (
              <g key={pad.id}>
                {mode === 'interactive' && flags.panelOpen && phase === 'solder' && !done && (
                  <circle
                    cx={pad.x}
                    cy={pad.y}
                    r="26"
                    fill="none"
                    stroke={hintActive ? '#ffe07a' : '#f5a94c'}
                    strokeWidth={hintActive ? '4' : '2.5'}
                    className="animate-hint-pulse pointer-events-none"
                    style={{ transformOrigin: `${pad.x}px ${pad.y}px` }}
                  />
                )}
                <g
                  role={mode === 'interactive' && flags.panelOpen ? 'button' : undefined}
                  tabIndex={mode === 'interactive' && flags.panelOpen ? 0 : undefined}
                  aria-label={done ? `${pad.label} soldered` : `Hold to solder ${pad.label}`}
                  style={{
                    opacity: flags.panelOpen ? 1 : 0,
                    pointerEvents: mode === 'interactive' && flags.panelOpen ? 'auto' : 'none',
                    transition: 'opacity 220ms ease',
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onSolderStart?.(pad.id, e.clientX, e.clientY);
                  }}
                  onPointerUp={() => onSolderEnd?.()}
                  onPointerLeave={() => onSolderEnd?.()}
                  onPointerCancel={() => onSolderEnd?.()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSolderStart?.(pad.id, 400, 300);
                    }
                  }}
                  onKeyUp={() => onSolderEnd?.()}
                  className={mode === 'interactive' && phase === 'solder' && !done ? 'cursor-crosshair' : ''}
                >
                  <circle cx={pad.x} cy={pad.y} r="22" fill="transparent" />
                  {/* Progress ring */}
                  <circle cx={pad.x} cy={pad.y} r={r} fill="#2f2419" stroke="#d4aa57" strokeWidth="2.4" />
                  {progress > 0 && !done && (
                    <circle
                      cx={pad.x}
                      cy={pad.y}
                      r={r}
                      fill="none"
                      stroke="#ffb84d"
                      strokeWidth="4"
                      strokeDasharray={circ}
                      strokeDashoffset={circ * (1 - progress)}
                      transform={`rotate(-90 ${pad.x} ${pad.y})`}
                    />
                  )}
                  {/* Molten bead */}
                  <circle
                    cx={pad.x}
                    cy={pad.y}
                    r={done ? 9 : 6}
                    fill={done ? '#dce3e8' : progress > 0 ? '#ff9f40' : '#736559'}
                    stroke="#2b2016"
                    strokeWidth="1.6"
                  />
                  {done && <circle cx={pad.x - 3} cy={pad.y - 3} r="2.6" fill="#ffffff" opacity="0.9" />}
                  {colorblindSafe && flags.panelOpen && (
                    <text x={pad.x} y={pad.y + 30} textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff7e6">
                      {done ? '✓' : '●'}
                    </text>
                  )}
                </g>
              </g>
            );
          })}

        {/* Progressive Grime / Dust / Rust layers */}
        {(flags.panelOpen || mode === 'before') &&
          spec.dirt.map((d) => {
            const runtime = session.dirt.find((x) => x.id === d.id);
            const opacity =
              mode === 'before'
                ? 0.85
                : mode === 'after' || mode === 'shelf'
                  ? 0
                  : runtime?.opacity ?? 0;
            if (opacity <= 0.02) return null;
            const fillColor =
              d.kind === 'rust' ? '#8c4c2d' : d.kind === 'grime' ? '#574636' : '#9c8f7d';
            return (
              <g key={d.id}>
                {mode === 'interactive' && flags.panelOpen && phase === 'clean' && hintActive && (
                  <circle
                    cx={d.x}
                    cy={d.y}
                    r={d.r + 5}
                    fill="none"
                    stroke="#ffe285"
                    strokeWidth="2.8"
                    strokeDasharray="6 5"
                    className="animate-hint-pulse pointer-events-none"
                    style={{ transformOrigin: `${d.x}px ${d.y}px` }}
                  />
                )}
                <g
                  role={mode === 'interactive' && flags.panelOpen ? 'button' : undefined}
                  tabIndex={mode === 'interactive' && flags.panelOpen ? 0 : undefined}
                  aria-label={`Wipe ${d.label}`}
                  style={{
                    opacity,
                    pointerEvents: mode === 'interactive' && flags.panelOpen ? 'auto' : 'none',
                    transition: 'opacity 140ms ease',
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onDirtInteract?.(d.id, e.clientX, e.clientY, true);
                  }}
                  onPointerMove={(e) => {
                    if (e.buttons === 1 || e.pointerType === 'touch') {
                      onDirtInteract?.(d.id, e.clientX, e.clientY, false);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onDirtInteract?.(d.id, 400, 300, true);
                    }
                  }}
                  className={mode === 'interactive' && phase === 'clean' ? 'cursor-grab' : ''}
                >
                  <circle cx={d.x} cy={d.y} r={d.r} fill={fillColor} opacity="0.72" />
                  <circle cx={d.x - d.r * 0.35} cy={d.y + d.r * 0.22} r={d.r * 0.62} fill={fillColor} opacity="0.65" />
                  <circle cx={d.x + d.r * 0.32} cy={d.y - d.r * 0.25} r={d.r * 0.54} fill={fillColor} opacity="0.65" />
                  {colorblindSafe && mode === 'interactive' && (
                    <text x={d.x} y={d.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fffaf0">
                      ◐
                    </text>
                  )}
                </g>
              </g>
            );
          })}

        {/* Removable Cover Panel (slides smoothly aside when opened) */}
        <g>
          <g
            role={mode === 'interactive' ? 'button' : undefined}
            tabIndex={mode === 'interactive' && (phase === 'open' || phase === 'close') ? 0 : undefined}
            aria-label={flags.panelOpen ? `Close ${spec.coverLabel}` : `Lift ${spec.coverLabel}`}
            style={{
              transform: flags.panelOpen ? 'translate3d(178px, -18px, 0) scale(0.58) rotate(5deg)' : 'translate3d(0,0,0) scale(1) rotate(0deg)',
              transformOrigin: '260px 210px',
              opacity: flags.panelOpen ? 0.88 : 1,
              transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), opacity 250ms ease',
              pointerEvents: mode === 'interactive' ? 'auto' : 'none',
            }}
            onClick={(e) => {
              e.stopPropagation();
              onPanelTap?.(e.clientX, e.clientY);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onPanelTap?.(400, 300);
              }
            }}
            className={
              mode === 'interactive' && (phase === 'open' || phase === 'close')
                ? 'cursor-pointer'
                : ''
            }
          >
            {renderCoverPanel(spec.id, flags.poweredOn, dirtyOverall)}
          </g>
          {mode === 'interactive' && (phase === 'open' || phase === 'close') && (
            <g
              style={{
                transform: flags.panelOpen ? 'translate3d(178px, -18px, 0) scale(0.58) rotate(5deg)' : 'translate3d(0,0,0) scale(1) rotate(0deg)',
                transformOrigin: '260px 210px',
                transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="pointer-events-none"
            >
              <rect
                x="162"
                y="128"
                width="196"
                height="160"
                rx="18"
                fill="none"
                stroke={hintActive ? '#ffe07a' : '#f2c361'}
                strokeWidth={hintActive ? '4.5' : '2.5'}
                strokeDasharray="9 6"
                className="animate-hint-pulse pointer-events-none"
                style={{ transformOrigin: '260px 208px' }}
              />
            </g>
          )}
        </g>

        {/* Interactive Rotating Screws (stable hit area decoupled from pulsing ring) */}
        {mode !== 'shelf' &&
          spec.screws.map((s) => {
            const runtime = session.screws.find((x) => x.id === s.id);
            const removed = mode === 'interactive' ? Boolean(runtime?.removed) : false;
            const angle = mode === 'interactive' ? runtime?.angle ?? 0 : 0;
            const needsTurn =
              mode === 'interactive' &&
              ((phase === 'unscrew' && !removed) ||
                (phase === 'screw' && (removed || (runtime?.turns ?? 0) > 0.01)));
            if (mode === 'interactive' && removed && phase !== 'screw') return null;
            return (
              <g key={s.id}>
                {needsTurn && (
                  <circle
                    cx={s.x}
                    cy={s.y}
                    r="20"
                    fill="none"
                    stroke={hintActive ? '#ffe285' : '#f0be59'}
                    strokeWidth={hintActive ? '3.8' : '2.2'}
                    strokeDasharray="5 4"
                    className="animate-hint-pulse pointer-events-none"
                    style={{ transformOrigin: `${s.x}px ${s.y}px` }}
                  />
                )}
                <g
                  role={mode === 'interactive' ? 'button' : undefined}
                  tabIndex={mode === 'interactive' && needsTurn ? 0 : undefined}
                  aria-label={phase === 'screw' ? `Tighten ${s.label}` : `Unscrew ${s.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onScrewTap?.(s.id, e.clientX, e.clientY);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onScrewTap?.(s.id, 400, 300);
                    }
                  }}
                  style={{
                    cursor: mode === 'interactive' && needsTurn ? 'pointer' : 'default',
                    opacity: mode === 'interactive' && removed && phase === 'screw' ? 0.6 : 1,
                    transition: 'opacity 180ms ease',
                  }}
                >
                  <circle cx={s.x} cy={s.y} r="19" fill="transparent" />
                  <g
                    style={{
                      transform: `rotate(${angle}deg)`,
                      transformOrigin: `${s.x}px ${s.y}px`,
                      transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <circle
                      cx={s.x}
                      cy={s.y}
                      r="12"
                      fill={removed ? 'none' : '#e0b865'}
                      stroke={removed ? '#f0be59' : '#3a2811'}
                      strokeWidth={removed ? '2.4' : '2.6'}
                      strokeDasharray={removed ? '3 3' : undefined}
                    />
                    {!removed && (
                      <>
                        <line x1={s.x - 6.5} y1={s.y} x2={s.x + 6.5} y2={s.y} stroke="#3a2811" strokeWidth="2.6" strokeLinecap="round" />
                        <line x1={s.x} y1={s.y - 6.5} x2={s.x} y2={s.y + 6.5} stroke="#3a2811" strokeWidth="2.6" strokeLinecap="round" />
                      </>
                    )}
                  </g>
                  {colorblindSafe && needsTurn && (
                    <text x={s.x} y={s.y - 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff7e6">
                      ↻
                    </text>
                  )}
                </g>
              </g>
            );
          })}

        {/* Dedicated Power Test Hit Target when ready */}
        {mode === 'interactive' && phase === 'test' && (
          <g>
            <circle
              cx={spec.powerSwitch.x}
              cy={spec.powerSwitch.y}
              r="30"
              fill="#f7cc64"
              opacity="0.28"
              className="animate-hint-pulse pointer-events-none"
              style={{ transformOrigin: `${spec.powerSwitch.x}px ${spec.powerSwitch.y}px` }}
            />
            <g
              role="button"
              tabIndex={0}
              aria-label={`${spec.testActionLabel} to test ${spec.name}`}
              onClick={(e) => {
                e.stopPropagation();
                onPowerTap?.(e.clientX, e.clientY);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onPowerTap?.(400, 300);
                }
              }}
              className="cursor-pointer"
            >
              <circle cx={spec.powerSwitch.x} cy={spec.powerSwitch.y} r="28" fill="transparent" />
              <circle
                cx={spec.powerSwitch.x}
                cy={spec.powerSwitch.y}
                r="22"
                fill="none"
                stroke="#ffe085"
                strokeWidth="4"
              />
            </g>
          </g>
        )}
      </g>
    </svg>
  );
}

export const ItemArt = memo(ItemArtInner);
