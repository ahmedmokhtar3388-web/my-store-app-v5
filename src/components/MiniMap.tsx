import { FIGURES, HALLS, type HallId, type HistoricalFigure, type Language } from '../data/figures';
import { projectToMinimap } from '../utils/museumMath';
import type { VisitorTelemetry } from '../three/MuseumScene';

interface MiniMapProps {
  visitor: VisitorTelemetry;
  selectedFigureId: string | null;
  lang: Language;
  onJumpHall: (hallId: HallId) => void;
  onSelectFigure: (fig: HistoricalFigure) => void;
}

export function MiniMap({
  visitor,
  selectedFigureId,
  lang,
  onJumpHall,
  onSelectFigure,
}: MiniMapProps) {
  const { mx, my } = projectToMinimap(visitor.x, visitor.z);
  // Three.js camera yaw: 0 faces North (-Z, up on minimap), +PI/2 faces West (-X, left)
  const headingDeg = (-visitor.yaw * 180) / Math.PI;
  const activeHall = HALLS[visitor.hall];

  return (
    <div
      data-testid="museum-minimap"
      className="fixed top-4 right-4 z-20 w-[132px] sm:w-[154px] rounded-lg bg-[#12100e]/90 border border-[#c89f54]/28 p-2 shadow-xl"
    >
      <div className="flex items-center justify-between px-1 pb-1.5 text-[10px] text-[#e8dcc4]/85">
        <span className="font-semibold truncate">{activeHall.shortName[lang]}</span>
        <span className="text-[#c89f54] shrink-0">N</span>
      </div>

      <svg
        viewBox="0 0 100 100"
        className="w-full aspect-square rounded bg-[#181614] border border-white/10"
        role="group"
        aria-label={lang === 'ar' ? 'خريطة المتحف المصغرة' : 'Museum floor mini-map'}
      >
        {/* Floor Plan: Corridors */}
        <rect x="45.5" y="29" width="9" height="8" fill="#2c2419" />
        <rect x="29" y="45.5" width="8" height="9" fill="#172838" />
        <rect x="63" y="45.5" width="8" height="9" fill="#2b1e16" />

        {/* Hall 1: Ancient Civilization (North) */}
        <rect
          x="38"
          y="4"
          width="24"
          height="26"
          rx="2"
          fill={visitor.hall === 'ancient' ? '#4f3a1d' : '#2a2218'}
          stroke="#e0a952"
          strokeWidth={visitor.hall === 'ancient' ? '1.6' : '0.8'}
          className="cursor-pointer"
          onClick={() => onJumpHall('ancient')}
        />

        {/* Hall 2: Pioneers of Science (West) */}
        <rect
          x="4"
          y="38"
          width="26"
          height="24"
          rx="2"
          fill={visitor.hall === 'science' ? '#133a54' : '#15222e'}
          stroke="#38bdf8"
          strokeWidth={visitor.hall === 'science' ? '1.6' : '0.8'}
          className="cursor-pointer"
          onClick={() => onJumpHall('science')}
        />

        {/* Hall 3: Icons of Literature & Art (East) */}
        <rect
          x="70"
          y="38"
          width="26"
          height="24"
          rx="2"
          fill={visitor.hall === 'literature' ? '#4a2915' : '#291c15'}
          stroke="#f59e0b"
          strokeWidth={visitor.hall === 'literature' ? '1.6' : '0.8'}
          className="cursor-pointer"
          onClick={() => onJumpHall('literature')}
        />

        {/* Central Circular Lobby */}
        <circle
          cx="50"
          cy="50"
          r="15"
          fill={visitor.hall === 'lobby' ? '#362d20' : '#23201b'}
          stroke="#d4af5f"
          strokeWidth={visitor.hall === 'lobby' ? '1.6' : '0.9'}
          className="cursor-pointer"
          onClick={() => onJumpHall('lobby')}
        />
        {/* Central obelisk marker */}
        <rect x="48.3" y="48.3" width="3.4" height="3.4" fill="#d4af5f" transform="rotate(45 50 50)" />

        {/* Clickable Exhibit Dots */}
        {FIGURES.map((fig) => {
          const p = projectToMinimap(fig.position[0], fig.position[2]);
          const isSel = selectedFigureId === fig.id;
          return (
            <circle
              key={fig.id}
              cx={p.mx}
              cy={p.my}
              r={isSel ? 2.7 : 1.9}
              fill={isSel ? '#ffffff' : fig.palette.primary}
              stroke="#0f0e0d"
              strokeWidth="0.6"
              className="cursor-pointer"
              onClick={() => onSelectFigure(fig)}
            >
              <title>{fig.name[lang]}</title>
            </circle>
          );
        })}

        {/* Visitor Heading Cone & Position */}
        <g transform={`translate(${mx} ${my}) rotate(${headingDeg})`}>
          <polygon points="0,-10 -4.8,0 4.8,0" fill="rgba(230,198,126,0.32)" />
          <circle cx="0" cy="0" r="2.6" fill="#f8f2e6" stroke="#12100e" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}
