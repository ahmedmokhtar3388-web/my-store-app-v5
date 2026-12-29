import { ArrowLeft, ArrowRight, Globe } from 'lucide-react';
import type { Language } from '../data/figures';

interface WelcomeOverlayProps {
  lang: Language;
  onStart: () => void;
  onToggleLang: () => void;
}

export function WelcomeOverlay({ lang, onStart, onToggleLang }: WelcomeOverlayProps) {
  const isRtl = lang === 'ar';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="welcome-overlay"
      className="fixed inset-0 z-40 flex flex-col items-center justify-between px-6 py-8 sm:py-12"
      style={{
        background:
          'radial-gradient(circle at 50% 50%, rgba(12,10,8,0.62) 0%, rgba(12,10,8,0.38) 45%, rgba(10,9,8,0.78) 100%)',
      }}
    >
      {/* Top minimal language switcher */}
      <div className="w-full max-w-5xl flex items-center justify-between">
        <span className="text-xs tracking-wide text-[#e6c67e]/90 font-medium">
          {isRtl ? 'متحف افتراضي ثلاثي الأبعاد' : 'Interactive 3D Virtual Museum'}
        </span>
        <button
          type="button"
          onClick={onToggleLang}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#12100e]/80 border border-white/20 text-xs font-semibold text-[#f5efe4] hover:border-[#c89f54]/60 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Globe className="w-3.5 h-3.5 text-[#d4af5f]" />
          <span>{isRtl ? 'English' : 'العربية'}</span>
        </button>
      </div>

      {/* Centered Editorial Hero */}
      <div className="max-w-2xl text-center space-y-5 px-2">
        <div className="mx-auto w-14 h-px bg-[#d4af5f]" aria-hidden="true" />
        <h1 className="text-4xl sm:text-6xl font-extrabold text-[#fbf6ec] leading-tight tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
          {isRtl ? 'متحف عظماء مصر' : 'Museum of Egyptian Greats'}
        </h1>
        <p className="text-base sm:text-lg text-[#ece2d0]/92 leading-relaxed max-w-xl mx-auto drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
          {isRtl
            ? 'تجول داخل أربع قاعات معمارية متصلة تخلّد بناة الحضارة القديمة، ورواد العلم الحديث، ورموز الأدب والفن المصري.'
            : 'Walk through four connected architectural halls celebrating Egypt’s ancient builders, pioneering scientists, and literary and artistic legends.'}
        </p>

        <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onStart}
            data-testid="start-tour-btn"
            className="px-8 py-3.5 rounded-md bg-[#c89f54] hover:bg-[#d8b168] text-[#12100e] font-bold text-base shadow-[0_8px_28px_rgba(0,0,0,0.45)] flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{isRtl ? 'ابدأ الجولة الافتراضية' : 'Start Virtual Tour'}</span>
            {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Clean unboxed bottom hall index */}
      <div className="text-xs sm:text-sm text-[#ddd2be]/85 tracking-wide flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <span>{isRtl ? 'بهو الاستقبال' : 'Central Atrium'}</span>
        <span aria-hidden="true" className="text-[#c89f54]">·</span>
        <span>{isRtl ? 'قاعة بناة الحضارة' : 'Ancient Civilization'}</span>
        <span aria-hidden="true" className="text-[#c89f54]">·</span>
        <span>{isRtl ? 'قاعة رواد العلم والفكر' : 'Pioneers of Science'}</span>
        <span aria-hidden="true" className="text-[#c89f54]">·</span>
        <span>{isRtl ? 'قاعة رموز الأدب والفن' : 'Literature & Art'}</span>
      </div>
    </div>
  );
}
