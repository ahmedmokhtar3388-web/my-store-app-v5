import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FIGURES,
  HALLS,
  type HallId,
  type HistoricalFigure,
  type Language,
} from './data/figures';
import { getExhibitFocusCamera } from './utils/museumMath';
import { ambientAudio } from './utils/audioEngine';
import {
  MuseumScene,
  type CameraTargetRequest,
  type VisitorTelemetry,
} from './three/MuseumScene';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import { BottomDock } from './components/BottomDock';
import { ExhibitDrawer } from './components/ExhibitDrawer';
import { MiniMap } from './components/MiniMap';
import { VirtualJoystick } from './components/VirtualJoystick';
import { ControlsModal } from './components/ControlsModal';

export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const [started, setStarted] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  });
  const [selectedFigure, setSelectedFigure] = useState<HistoricalFigure | null>(null);
  const [cameraRequest, setCameraRequest] = useState<CameraTargetRequest | null>(null);
  const [visitor, setVisitor] = useState<VisitorTelemetry>({
    x: 0,
    z: 10.2,
    yaw: 0,
    hall: 'lobby',
  });
  const [ambientOn, setAmbientOn] = useState(false);
  const [sensitivity, setSensitivity] = useState(1.0);
  const [highQuality, setHighQuality] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const reqIdRef = useRef(1);
  const joystickRef = useRef({ x: 0, y: 0 });

  // Sync HTML dir/lang dynamically on language toggle
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Keyboard shortcuts (H to collapse/expand dock, Escape to close modal/drawer)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyH' && started) {
        setDockCollapsed((c) => !c);
      } else if (e.code === 'Escape') {
        if (helpOpen) setHelpOpen(false);
        else if (selectedFigure) setSelectedFigure(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, helpOpen, selectedFigure]);

  // Stop ambient sound cleanly on unmount
  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  const handleStart = useCallback(() => {
    setStarted(true);
    const lobby = HALLS.lobby;
    setCameraRequest({
      id: reqIdRef.current++,
      position: lobby.spawnPos,
      lookAt: lobby.spawnLookAt,
      instant: true,
    });
  }, []);

  const handleJumpHall = useCallback((hallId: HallId) => {
    const hall = HALLS[hallId];
    setSelectedFigure(null);
    setStarted(true);
    setVisitor((prev) => ({
      ...prev,
      x: hall.spawnPos[0],
      z: hall.spawnPos[2],
      hall: hallId,
    }));
    setCameraRequest({
      id: reqIdRef.current++,
      position: hall.spawnPos,
      lookAt: hall.spawnLookAt,
      instant: true,
    });
  }, []);

  const handleSelectFigure = useCallback((figure: HistoricalFigure) => {
    const focus = getExhibitFocusCamera(figure);
    setStarted(true);
    setSelectedFigure(figure);
    setCameraRequest({
      id: reqIdRef.current++,
      position: focus.position,
      lookAt: focus.lookAt,
    });
  }, []);

  const handleStepFigure = useCallback(
    (delta: number) => {
      if (!selectedFigure) return;
      const idx = FIGURES.findIndex((f) => f.id === selectedFigure.id);
      const next = FIGURES[(idx + delta + FIGURES.length) % FIGURES.length];
      handleSelectFigure(next);
    },
    [selectedFigure, handleSelectFigure],
  );

  const handleToggleAmbient = useCallback(() => {
    const active = ambientAudio.toggle();
    setAmbientOn(active);
  }, []);

  const handleToggleLang = useCallback(() => {
    setLang((l) => (l === 'ar' ? 'en' : 'ar'));
  }, []);

  const handleVisitorMove = useCallback((info: VisitorTelemetry) => {
    setVisitor((prev) => {
      if (
        prev.hall === info.hall &&
        Math.abs(prev.x - info.x) < 0.08 &&
        Math.abs(prev.z - info.z) < 0.08 &&
        Math.abs(prev.yaw - info.yaw) < 0.04
      ) {
        return prev;
      }
      return info;
    });
  }, []);

  const activeHall = HALLS[visitor.hall];

  return (
    <main
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      data-state={started ? (selectedFigure ? 'inspecting' : 'exploring') : 'welcome'}
      data-hall={visitor.hall}
      className="relative w-screen h-screen overflow-hidden bg-[#0f0e0d]"
    >
      {/* Full-viewport interactive 3D Museum */}
      <MuseumScene
        started={started}
        selectedFigureId={selectedFigure?.id ?? null}
        cameraRequest={cameraRequest}
        sensitivity={sensitivity}
        highQuality={highQuality}
        joystickRef={joystickRef}
        onSelectFigure={handleSelectFigure}
        onVisitorMove={handleVisitorMove}
        onWebGLContextLost={() => setContextLost(true)}
      />

      {/* Graceful WebGL fallback message if context lost */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f0e0d] p-6 text-center">
          <div className="max-w-sm space-y-3">
            <h2 className="text-xl font-bold text-[#fbf6ec]">
              {lang === 'ar' ? 'انقطع سياق العرض ثلاثي الأبعاد' : '3D Context Interrupted'}
            </h2>
            <p className="text-sm text-[#d4cbb9]">
              {lang === 'ar'
                ? 'يرجى إعادة تحميل الصفحة لاستئناف الجولة الافتراضية.'
                : 'Please reload the page to resume the virtual tour.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2 rounded-md bg-[#c89f54] text-[#12100e] font-bold text-sm cursor-pointer"
            >
              {lang === 'ar' ? 'إعادة التحميل' : 'Reload'}
            </button>
          </div>
        </div>
      )}

      {/* Minimal Top-Left Brand & Hall Context Badge when exploring (hidden under left RTL drawer) */}
      {started && !(selectedFigure && lang === 'ar') && (
        <header className="fixed top-4 left-4 z-20 rounded-lg bg-[#12100e]/88 border border-[#c89f54]/28 px-3.5 py-2 shadow-lg max-w-[54vw]">
          <h1 className="text-sm sm:text-base font-bold text-[#fbf6ec] whitespace-nowrap truncate">
            {lang === 'ar' ? 'متحف عظماء مصر' : 'Museum of Egyptian Greats'}
          </h1>
          <p className="text-[11px] text-[#e6c67e] truncate whitespace-nowrap">
            {activeHall.name[lang]}
          </p>
        </header>
      )}

      {/* Live Top-Down SVG Mini-Map (hidden under right LTR drawer) */}
      {started && !dockCollapsed && !(selectedFigure && lang === 'en') && (
        <MiniMap
          visitor={visitor}
          selectedFigureId={selectedFigure?.id ?? null}
          lang={lang}
          onJumpHall={handleJumpHall}
          onSelectFigure={handleSelectFigure}
        />
      )}

      {/* Mobile Touch Virtual Joystick */}
      <VirtualJoystick joystickRef={joystickRef} visible={started && !selectedFigure} />

      {/* Collapsible Unified Bottom Control Dock */}
      {started && (
        <BottomDock
          currentHall={visitor.hall}
          selectedFigureId={selectedFigure?.id ?? null}
          lang={lang}
          ambientOn={ambientOn}
          sensitivity={sensitivity}
          highQuality={highQuality}
          collapsed={dockCollapsed}
          onToggleCollapse={() => setDockCollapsed((c) => !c)}
          onJumpHall={handleJumpHall}
          onSelectFigure={handleSelectFigure}
          onToggleLang={handleToggleLang}
          onToggleAmbient={handleToggleAmbient}
          onChangeSensitivity={setSensitivity}
          onToggleQuality={() => setHighQuality((q) => !q)}
          onOpenHelp={() => setHelpOpen(true)}
        />
      )}

      {/* Exhibit Detail Side Drawer with AI Audio Guide */}
      <ExhibitDrawer
        figure={selectedFigure}
        lang={lang}
        onClose={() => setSelectedFigure(null)}
        onPrev={() => handleStepFigure(-1)}
        onNext={() => handleStepFigure(1)}
      />

      {/* Controls Guide Tooltip Modal */}
      <ControlsModal open={helpOpen} lang={lang} onClose={() => setHelpOpen(false)} />

      {/* Welcome Landing Overlay over live animated lobby orbit */}
      {!started && (
        <WelcomeOverlay
          lang={lang}
          onStart={handleStart}
          onToggleLang={handleToggleLang}
        />
      )}
    </main>
  );
}
