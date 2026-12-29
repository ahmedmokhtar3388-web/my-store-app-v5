import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Globe,
  HelpCircle,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FIGURES,
  HALL_ORDER,
  HALLS,
  type HallId,
  type HistoricalFigure,
  type Language,
} from '../data/figures';

interface BottomDockProps {
  currentHall: HallId;
  selectedFigureId: string | null;
  lang: Language;
  ambientOn: boolean;
  sensitivity: number;
  highQuality: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onJumpHall: (hallId: HallId) => void;
  onSelectFigure: (fig: HistoricalFigure) => void;
  onToggleLang: () => void;
  onToggleAmbient: () => void;
  onChangeSensitivity: (val: number) => void;
  onToggleQuality: () => void;
  onOpenHelp: () => void;
}

export function BottomDock({
  currentHall,
  selectedFigureId,
  lang,
  ambientOn,
  sensitivity,
  highQuality,
  collapsed,
  onToggleCollapse,
  onJumpHall,
  onSelectFigure,
  onToggleLang,
  onToggleAmbient,
  onChangeSensitivity,
  onToggleQuality,
  onOpenHelp,
}: BottomDockProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const isRtl = lang === 'ar';

  const hallFigures =
    currentHall === 'lobby'
      ? []
      : FIGURES.filter((f) => f.hallId === currentHall);

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[95vw]"
    >
      {/* Settings popover above dock */}
      {settingsOpen && !collapsed && (
        <div className="mb-2 w-64 rounded-lg bg-[#12100e]/95 border border-[#c89f54]/30 p-3.5 shadow-2xl space-y-3 text-xs text-[#f0e7d8]">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span>{lang === 'ar' ? 'حساسية الكاميرا' : 'Camera Sensitivity'}</span>
              <span className="tabular-nums text-[#e6c67e]">{sensitivity.toFixed(1)}×</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={sensitivity}
              onChange={(e) => onChangeSensitivity(parseFloat(e.target.value))}
              aria-label={lang === 'ar' ? 'حساسية الكاميرا' : 'Camera sensitivity'}
              className="w-full museum-slider"
            />
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <span>{lang === 'ar' ? 'جودة الإضاءة' : 'Render Quality'}</span>
            <button
              type="button"
              onClick={onToggleQuality}
              className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/18 text-[#e6c67e] font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              {highQuality
                ? lang === 'ar'
                  ? 'عالية'
                  : 'High'
                : lang === 'ar'
                  ? 'متوازنة'
                  : 'Balanced'}
            </button>
          </div>
        </div>
      )}

      {/* Collapse / Expand tab */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        aria-label={collapsed ? (lang === 'ar' ? 'إظهار شريط التحكم' : 'Show controls') : (lang === 'ar' ? 'إخفاء شريط التحكم' : 'Hide controls')}
        className="mb-1 px-3 py-1 rounded-t-md bg-[#12100e]/90 border border-b-0 border-[#c89f54]/28 text-[11px] text-[#e6c67e] flex items-center gap-1 hover:bg-[#1e1a15] transition-colors cursor-pointer whitespace-nowrap"
      >
        {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        <span>
          {collapsed
            ? lang === 'ar'
              ? 'شريط التنقل'
              : 'Navigation'
            : lang === 'ar'
              ? 'إخفاء'
              : 'Hide'}
        </span>
      </button>

      {/* Main Collapsible Glassmorphic Dock (solid rgba, zero backdrop-blur over WebGL) */}
      {!collapsed && (
        <div className="w-auto max-w-[95vw] rounded-lg bg-[#12100e]/92 border border-[#c89f54]/30 px-2.5 py-2 shadow-2xl space-y-1.5">
          {/* Row 1: Hall Teleport Tabs + Utility Controls */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <nav
              aria-label={lang === 'ar' ? 'قاعات المتحف' : 'Museum halls'}
              className="flex items-center gap-1 shrink-0"
            >
              {HALL_ORDER.map((hid) => {
                const h = HALLS[hid];
                const active = currentHall === hid;
                return (
                  <button
                    key={hid}
                    type="button"
                    onClick={() => onJumpHall(hid)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#c89f54] text-[#12100e]'
                        : 'text-[#e8decb] hover:bg-white/10'
                    }`}
                  >
                    {h.shortName[lang]}
                  </button>
                );
              })}
            </nav>

            <div className="h-5 w-px bg-white/15 mx-1 shrink-0" aria-hidden="true" />

            {/* Utility buttons */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onToggleAmbient}
                aria-label={lang === 'ar' ? 'صوت الخلفية الموسيقي' : 'Ambient museum audio'}
                title={lang === 'ar' ? 'الموسيقى المحيطة' : 'Ambient Audio'}
                className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  ambientOn ? 'bg-[#c89f54]/25 text-[#f0d08a]' : 'text-[#c9bfa9] hover:bg-white/10'
                }`}
              >
                {ambientOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={onToggleLang}
                aria-label={lang === 'ar' ? 'Switch to English' : 'التحويل للعربية'}
                className="px-2.5 h-8 rounded-md flex items-center gap-1 text-xs font-semibold text-[#e8decb] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Globe className="w-3.5 h-3.5 text-[#d4af5f]" />
                <span>{lang === 'ar' ? 'EN' : 'AR'}</span>
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen((o) => !o)}
                aria-label={lang === 'ar' ? 'إعدادات الكاميرا والجودة' : 'Camera and quality settings'}
                className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  settingsOpen ? 'bg-white/15 text-[#f0d08a]' : 'text-[#c9bfa9] hover:bg-white/10'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenHelp}
                aria-label={lang === 'ar' ? 'دليل التحكم' : 'Controls guide'}
                className="w-8 h-8 rounded-md flex items-center justify-center text-[#c9bfa9] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Row 2: Contextual Figure Quick-Jump strip inside the current hall */}
          {hallFigures.length > 0 && (
            <div className="flex items-center gap-1 pt-1 border-t border-white/10 overflow-x-auto">
              {hallFigures.map((fig) => {
                const isSel = selectedFigureId === fig.id;
                return (
                  <button
                    key={fig.id}
                    type="button"
                    onClick={() => onSelectFigure(fig)}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSel
                        ? 'bg-white/18 text-[#fbf6ec]'
                        : 'text-[#d8ccb8]/85 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {fig.name[lang]}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
