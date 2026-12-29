import { X } from 'lucide-react';
import type { Language } from '../data/figures';

interface ControlsModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
}

export function ControlsModal({ open, lang, onClose }: ControlsModalProps) {
  if (!open) return null;
  const isRtl = lang === 'ar';

  const items = isRtl
    ? [
        ['الحركة والتجول', 'مفاتيح WASD أو الأسهم للتحرك، و Shift للإسراع.'],
        ['النظر حولك', 'اسحب الفأرة على الشاشة للالتفات بحرية في أرجاء القاعات.'],
        ['التنقل بالنقر', 'انقر على أي نقطة في الأرضية للانتقال إليها بسلاسة.'],
        ['فحص الشخصيات', 'انقر على أي تمثال أو لوحة لفتح بطاقة السيرة والمرشد الصوتي.'],
        ['الهاتف المحمول', 'استخدم عصا التحكم اليسرى للمشي والسحب باللمس للنظر.'],
        ['إخفاء الشريط', 'اضغط H لإظهار أو إخفاء شريط التنقل السفلي.'],
      ]
    : [
        ['Walking', 'Use WASD or Arrow keys to move; hold Shift to walk faster.'],
        ['Looking Around', 'Click and drag across the viewport to rotate your view.'],
        ['Click-to-Move', 'Click any open floor tile to glide smoothly toward it.'],
        ['Inspect Exhibits', 'Click any statue or portrait to open its story & Audio Guide.'],
        ['Mobile Touch', 'Use the left virtual joystick to walk and drag to look around.'],
        ['Cinema Toggle', 'Press H to hide or restore the bottom navigation dock.'],
      ];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-label={isRtl ? 'دليل التحكم في المتحف' : 'Museum Controls Guide'}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-[#15120f] border border-[#c89f54]/35 shadow-2xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="text-lg font-bold text-[#fbf6ec]">
            {isRtl ? 'دليل التحكم والتجول' : 'Navigation & Controls'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isRtl ? 'إغلاق الدليل' : 'Close controls guide'}
            className="w-8 h-8 rounded-md border border-white/15 bg-white/5 hover:bg-white/12 flex items-center justify-center text-[#f5efe4] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <dl className="divide-y divide-white/8 text-sm">
          {items.map(([label, desc]) => (
            <div key={label} className="py-2.5 flex flex-col gap-0.5">
              <dt className="font-semibold text-[#e6c67e]">{label}</dt>
              <dd className="text-[#ded5c5]/88 leading-relaxed">{desc}</dd>
            </div>
          ))}
        </dl>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-md bg-[#c89f54] text-[#12100e] font-bold text-sm hover:bg-[#d8b168] transition-colors cursor-pointer"
        >
          {isRtl ? 'فهمت، لنبدأ الجولة' : 'Got it'}
        </button>
      </div>
    </div>
  );
}
