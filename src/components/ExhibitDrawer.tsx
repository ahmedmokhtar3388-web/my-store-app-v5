import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { HALLS, type HistoricalFigure, type Language } from '../data/figures';
import { PortraitPlate } from './PortraitPlate';

interface ExhibitDrawerProps {
  figure: HistoricalFigure | null;
  lang: Language;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

type SpeechState = 'idle' | 'playing' | 'paused';

export function ExhibitDrawer({
  figure,
  lang,
  onClose,
  onPrev,
  onNext,
}: ExhibitDrawerProps) {
  const [speechState, setSpeechState] = useState<SpeechState>('idle');
  const [speechSupported, setSpeechSupported] = useState(true);

  useEffect(() => {
    setSpeechSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, []);

  // Cancel any active narration when changing exhibit or closing drawer
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeechState('idle');
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [figure?.id, lang]);

  if (!figure) return null;

  const hall = HALLS[figure.hallId];
  const isRtl = lang === 'ar';

  const handleListen = () => {
    if (!speechSupported) return;
    const synth = window.speechSynthesis;

    if (speechState === 'playing') {
      synth.pause();
      setSpeechState('paused');
      return;
    }
    if (speechState === 'paused') {
      synth.resume();
      setSpeechState('playing');
      return;
    }

    synth.cancel();
    const narrative =
      lang === 'ar'
        ? `${figure.name.ar}. ${figure.title.ar}. ${figure.biography.ar} ومن أشهر أقواله: ${figure.quote.ar}`
        : `${figure.name.en}. ${figure.title.en}. ${figure.biography.en} Notable quote: ${figure.quote.en}`;

    const utter = new SpeechSynthesisUtterance(narrative);
    utter.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
    utter.rate = lang === 'ar' ? 0.94 : 0.98;
    utter.pitch = 1.0;

    // Prefer a matching locale voice when available
    const voices = synth.getVoices();
    const targetPrefix = lang === 'ar' ? 'ar' : 'en';
    const preferred =
      voices.find((v) => v.lang.toLowerCase().startsWith(lang === 'ar' ? 'ar-eg' : 'en-us')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
    if (preferred) utter.voice = preferred;

    utter.onend = () => setSpeechState('idle');
    utter.onerror = () => setSpeechState('idle');

    setSpeechState('playing');
    synth.speak(utter);
  };

  const handleStopSpeech = () => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    setSpeechState('idle');
  };

  return (
    <aside
      dir={isRtl ? 'rtl' : 'ltr'}
      aria-label={figure.name[lang]}
      data-testid="exhibit-drawer"
      className={`fixed top-0 bottom-0 z-40 w-full max-w-[410px] bg-[#12100e] border-[#c89f54]/30 flex flex-col shadow-2xl transition-transform duration-200 ${
        isRtl ? 'left-0 border-r' : 'right-0 border-l'
      }`}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 shrink-0">
        <div className="min-w-0">
          <p className="text-[11px] tracking-wide text-[#d4af5f] truncate">
            {hall.name[lang]} <span aria-hidden="true">·</span> <span dir="ltr" className="inline-block">{figure.accessionNo}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={lang === 'ar' ? 'إغلاق البطاقة' : 'Close exhibit card'}
          className="w-9 h-9 rounded-md border border-white/15 bg-white/5 hover:bg-white/12 flex items-center justify-center text-[#f5efe4] transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Editorial Body */}
      <div className="flex-1 overflow-y-auto museum-scroll px-5 py-5 space-y-5">
        <PortraitPlate figure={figure} lang={lang} />

        {/* Title & unboxed typographic metadata */}
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold text-[#fbf6ec] leading-snug">
            {figure.name[lang]}
          </h2>
          <p className="text-sm font-medium text-[#e6c67e]">
            {figure.title[lang]}
          </p>
          <p className="text-xs text-[#c7beae]/85">
            <span>{figure.era[lang]}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span dir="ltr" className="inline-block tabular-nums">{figure.years}</span>
          </p>
        </div>

        {/* Built-in AI Audio Guide (Web Speech API) */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleListen}
            disabled={!speechSupported}
            aria-label={
              speechState === 'playing'
                ? lang === 'ar'
                  ? 'إيقاف المرشد الصوتي مؤقتاً'
                  : 'Pause audio guide'
                : lang === 'ar'
                  ? 'استمع للمرشد الصوتي'
                  : 'Listen to Audio Guide'
            }
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            style={{
              backgroundColor: speechState === 'playing' ? '#2c2519' : '#c89f54',
              color: speechState === 'playing' ? '#f5efe4' : '#12100e',
              border: '1px solid rgba(230,198,126,0.55)',
            }}
          >
            {speechState === 'playing' ? (
              <>
                <Pause className="w-4 h-4 shrink-0" />
                <span>{lang === 'ar' ? 'إيقاف مؤقت' : 'Pause Guide'}</span>
              </>
            ) : speechState === 'paused' ? (
              <>
                <Play className="w-4 h-4 shrink-0" />
                <span>{lang === 'ar' ? 'متابعة الاستماع' : 'Resume Guide'}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 shrink-0" />
                <span>{lang === 'ar' ? 'استمع للمرشد الصوتي' : 'Listen to Audio Guide'}</span>
              </>
            )}
          </button>

          {speechState !== 'idle' && (
            <button
              type="button"
              onClick={handleStopSpeech}
              aria-label={lang === 'ar' ? 'إيقاف القراءة الصوتية' : 'Stop audio guide'}
              className="w-10 h-10 rounded-md border border-white/15 bg-white/5 hover:bg-white/12 flex items-center justify-center text-[#f5efe4] transition-colors shrink-0 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Hairline divider */}
        <div className="border-t border-white/10" />

        {/* Biography */}
        <section className="space-y-2">
          <h3 className="text-xs font-semibold tracking-wider text-[#d4af5f]">
            {lang === 'ar' ? 'السيرة والمسيرة' : 'Biography'}
          </h3>
          <p className="text-[15px] leading-[1.8] text-[#ece4d5]/92">
            {figure.biography[lang]}
          </p>
        </section>

        {/* Key Achievements */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-semibold tracking-wider text-[#d4af5f]">
            {lang === 'ar' ? 'أبرز الإنجازات' : 'Key Achievements'}
          </h3>
          <ul className="space-y-2 text-[14px] leading-relaxed text-[#e5dccb]/90">
            {figure.achievements[lang].map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="text-xs font-semibold tabular-nums mt-1 shrink-0"
                  style={{ color: figure.palette.primary }}
                >
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Famous Quote (clean hairline borders, no thick left bar) */}
        <blockquote className="py-4 px-1 border-y border-[#c89f54]/25 space-y-1.5">
          <p className="text-[15px] font-medium leading-relaxed text-[#f5ead4]">
            {figure.quote[lang]}
          </p>
          <footer className="text-xs text-[#c8b99e]/75">
            — {figure.name[lang]}
          </footer>
        </blockquote>
      </div>

      {/* Footer Prev / Next Exhibit Navigation */}
      <div className="flex items-center justify-between gap-2 px-5 py-3 border-t border-white/10 bg-[#0d0c0a] shrink-0">
        <button
          type="button"
          onClick={onPrev}
          className="flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-[#ebe2d2] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          <span>{lang === 'ar' ? 'الشخصية السابقة' : 'Previous'}</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-[#ebe2d2] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{lang === 'ar' ? 'الشخصية التالية' : 'Next'}</span>
          {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
}
