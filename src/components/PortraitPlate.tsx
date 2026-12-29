import { useState } from 'react';
import type { HistoricalFigure, Language } from '../data/figures';

interface PortraitPlateProps {
  figure: HistoricalFigure;
  lang: Language;
}

/**
 * Displays either the generated museum oil portrait or a bespoke architectural SVG portrait plate
 * matching the exhibit's hall aesthetic. Never renders a broken image frame.
 */
export function PortraitPlate({ figure, lang }: PortraitPlateProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (figure.portraitUrl && !imgFailed) {
    return (
      <div className="relative w-full aspect-[3/4] max-h-[340px] overflow-hidden rounded-lg border border-[#c89f54]/30 bg-[#191613]">
        <img
          src={figure.portraitUrl}
          alt={figure.name[lang]}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#12100e] via-[#12100e]/45 to-transparent"
        />
        <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between text-[11px] text-[#e8dcc4]/90 tracking-wide">
          <span dir="ltr" className="inline-block">{figure.accessionNo}</span>
          <span dir="ltr" className="inline-block tabular-nums">{figure.years}</span>
        </div>
      </div>
    );
  }

  // Bespoke architectural SVG plate for figures represented by 3D sculptural monuments
  const { primary, secondary, glow } = figure.palette;

  return (
    <div
      className="relative w-full aspect-[3/4] max-h-[320px] overflow-hidden rounded-lg border border-white/15 flex items-center justify-center"
      style={{
        background: `radial-gradient(circle at 50% 38%, ${secondary} 0%, #12100e 90%)`,
      }}
    >
      <svg
        viewBox="0 0 300 400"
        className="w-full h-full"
        role="img"
        aria-label={figure.name[lang]}
      >
        <defs>
          <radialGradient id={`glow-${figure.id}`} cx="50%" cy="42%" r="48%">
            <stop offset="0%" stopColor={glow} stopOpacity="0.28" />
            <stop offset="100%" stopColor={primary} stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="300" height="400" fill={`url(#glow-${figure.id})`} />
        <rect x="18" y="18" width="264" height="364" rx="6" fill="none" stroke={primary} strokeOpacity="0.45" strokeWidth="1.2" />
        <rect x="26" y="26" width="248" height="348" rx="4" fill="none" stroke={primary} strokeOpacity="0.2" strokeWidth="1" />

        {/* Hall-specific architectural geometric emblem */}
        {figure.hallId === 'ancient' && (
          <g transform="translate(150, 180)" stroke={primary} fill="none" strokeOpacity="0.72">
            {figure.sculptureStyle === 'step-pyramid' ? (
              <>
                <rect x="-86" y="38" width="172" height="18" strokeWidth="1.6" />
                <rect x="-68" y="20" width="136" height="18" strokeWidth="1.6" />
                <rect x="-50" y="2" width="100" height="18" strokeWidth="1.6" />
                <rect x="-32" y="-16" width="64" height="18" strokeWidth="1.6" />
                <polygon points="0,-54 22,-16 -22,-16" fill={primary} fillOpacity="0.25" strokeWidth="1.8" />
              </>
            ) : (
              <>
                <circle cx="0" cy="-22" r="36" fill={primary} fillOpacity="0.22" strokeWidth="1.8" />
                <circle cx="0" cy="-22" r="52" strokeOpacity="0.35" strokeDasharray="4 6" strokeWidth="1.2" />
                <line x1="0" y1="14" x2="0" y2="86" strokeWidth="1.5" />
                <line x1="-18" y1="10" x2="-62" y2="76" strokeWidth="1.3" />
                <line x1="18" y1="10" x2="62" y2="76" strokeWidth="1.3" />
                <line x1="-32" y1="-2" x2="-88" y2="48" strokeWidth="1.1" />
                <line x1="32" y1="-2" x2="88" y2="48" strokeWidth="1.1" />
              </>
            )}
          </g>
        )}

        {figure.hallId === 'science' && (
          <g transform="translate(150, 178)" stroke={primary} fill="none">
            <circle cx="0" cy="0" r="14" fill={glow} fillOpacity="0.4" strokeWidth="1.6" />
            <ellipse cx="0" cy="0" rx="86" ry="28" strokeOpacity="0.7" strokeWidth="1.4" transform="rotate(-28)" />
            <ellipse cx="0" cy="0" rx="86" ry="28" strokeOpacity="0.7" strokeWidth="1.4" transform="rotate(28)" />
            <ellipse cx="0" cy="0" rx="86" ry="28" strokeOpacity="0.5" strokeWidth="1.2" transform="rotate(90)" />
            <circle cx="72" cy="-34" r="5" fill={glow} stroke="none" />
            <circle cx="-68" cy="36" r="4.5" fill={glow} stroke="none" />
            <circle cx="0" cy="-86" r="4" fill={primary} stroke="none" />
          </g>
        )}

        {figure.hallId === 'literature' && (
          <g transform="translate(150, 178)" stroke={primary} fill="none">
            <circle cx="0" cy="0" r="78" strokeOpacity="0.45" strokeWidth="1.3" />
            <circle cx="0" cy="0" r="62" strokeOpacity="0.28" strokeDasharray="3 5" strokeWidth="1" />
            <path d="M -52 24 Q 0 6 0 42 Q 0 6 52 24 L 52 -24 Q 0 -42 0 -6 Q 0 -42 -52 -24 Z" fill={primary} fillOpacity="0.16" strokeWidth="1.6" />
            <line x1="0" y1="-44" x2="0" y2="56" strokeWidth="1.5" />
          </g>
        )}

        {/* Dignified Arabic calligraphic initial medallion */}
        <text
          x="150"
          y="314"
          textAnchor="middle"
          fill="#f7f0e2"
          fontFamily="Cairo, Tajawal, sans-serif"
          fontWeight="700"
          fontSize="44"
          opacity="0.92"
        >
          {figure.emblemGlyph}
        </text>
        <text
          x="150"
          y="354"
          textAnchor="middle"
          fill={primary}
          fontFamily="Cairo, Tajawal, sans-serif"
          fontSize="12"
          letterSpacing="1.8"
          opacity="0.9"
        >
          {figure.years}
        </text>
      </svg>
      <div className="absolute top-3.5 inset-x-4 flex items-center justify-between text-[10px] text-[#e8dcc4]/75 tracking-wider">
        <span>{figure.accessionNo}</span>
        <span>{lang === 'ar' ? 'منحوتة متحفية' : 'Sculptural Exhibit'}</span>
      </div>
    </div>
  );
}
