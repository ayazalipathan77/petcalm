import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pet } from '../types';
import { TRIGGERS } from '../constants';
import { Check, ChevronRight, ArrowLeft, X, Heart, Star } from 'lucide-react';

// ─── Slide themes ─────────────────────────────────────────────────────────────

interface SlideTheme {
  bg: string;           // full-screen background
  blob: string;         // large visual blob behind emoji
  blobAlt: string;      // secondary blob
  accent: string;       // CTA button color
  accentText: string;   // CTA text color
}

const THEMES: SlideTheme[] = [
  // Welcome — warm peach
  {
    bg: 'linear-gradient(160deg, #FFF0E6 0%, #FFD9BE 100%)',
    blob: '#FFBF9B',
    blobAlt: '#FFA07A',
    accent: '#FF6B35',
    accentText: '#fff',
  },
  // Anxiety — sky blue
  {
    bg: 'linear-gradient(160deg, #E8F4FF 0%, #C9E4FA 100%)',
    blob: '#A8D8F0',
    blobAlt: '#76BAE8',
    accent: '#2196F3',
    accentText: '#fff',
  },
  // Science — fresh mint
  {
    bg: 'linear-gradient(160deg, #E8FBF1 0%, #BFEDD6 100%)',
    blob: '#9EDFC0',
    blobAlt: '#5BC89A',
    accent: '#1B9657',
    accentText: '#fff',
  },
  // Training — warm amber
  {
    bg: 'linear-gradient(160deg, #FFF8E8 0%, #FFE8B2 100%)',
    blob: '#FFD47A',
    blobAlt: '#FFC040',
    accent: '#E8900A',
    accentText: '#fff',
  },
  // Sounds — soft lavender
  {
    bg: 'linear-gradient(160deg, #F5EEFF 0%, #E2CCFF 100%)',
    blob: '#D0AEFF',
    blobAlt: '#B07EF0',
    accent: '#7C3AED',
    accentText: '#fff',
  },
  // Ready — coral celebration
  {
    bg: 'linear-gradient(160deg, #FFE8E8 0%, #FFBBBB 100%)',
    blob: '#FF9E9E',
    blobAlt: '#FF6B6B',
    accent: '#E53E3E',
    accentText: '#fff',
  },
];

// ─── Slide visual components ──────────────────────────────────────────────────

const BlobVisual: React.FC<{
  theme: SlideTheme;
  children: React.ReactNode;
  floaters?: React.ReactNode;
}> = ({ theme, children, floaters }) => (
  <div className="relative flex items-center justify-center" style={{ height: 280 }}>
    {/* Outer soft ring */}
    <motion.div
      className="absolute rounded-full"
      style={{ width: 240, height: 240, background: theme.blob, opacity: 0.35 }}
      animate={{ scale: [1, 1.04, 1] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
    />
    {/* Inner main blob */}
    <motion.div
      className="absolute rounded-full flex items-center justify-center"
      style={{ width: 180, height: 180, background: theme.blob, opacity: 0.65 }}
      animate={{ scale: [1, 1.07, 1], rotate: [0, 3, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
    />
    {/* Content */}
    <motion.div
      className="relative z-10"
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
    {/* Decorative floaters */}
    {floaters}
  </div>
);


const WelcomeVisual: React.FC<{ theme: SlideTheme }> = ({ theme }) => (
  <BlobVisual theme={theme} floaters={
    <>
      <motion.div className="absolute text-2xl" style={{ top: 24, left: 28 }}
        animate={{ rotate: [0, 15, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}>
        🐾
      </motion.div>
      <motion.div className="absolute text-xl" style={{ top: 40, right: 32 }}
        animate={{ rotate: [0, -12, 0], y: [0, -8, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}>
        💛
      </motion.div>
      <motion.div className="absolute text-lg" style={{ bottom: 48, left: 20 }}
        animate={{ y: [0, -10, 0], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}>
        ✨
      </motion.div>
      <motion.div className="absolute text-xl" style={{ bottom: 44, right: 24 }}
        animate={{ rotate: [0, 20, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}>
        🌿
      </motion.div>
    </>
  }>
    <span style={{ fontSize: 100, lineHeight: 1, display: 'block', filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.12))' }}>
      🐶
    </span>
  </BlobVisual>
);

const AnxietyVisual: React.FC<{ theme: SlideTheme }> = ({ theme }) => {
  const triggers = [
    { icon: '⚡', label: 'Thunder', delay: 0.1 },
    { icon: '🎆', label: 'Fireworks', delay: 0.2 },
    { icon: '🚗', label: 'Travel', delay: 0.3 },
    { icon: '👥', label: 'Strangers', delay: 0.4 },
    { icon: '🔔', label: 'Loud Sounds', delay: 0.5 },
    { icon: '🏠', label: 'Separation', delay: 0.6 },
  ];
  const positions = [
    { top: 20, left: 16 },
    { top: 16, right: 24 },
    { top: 80, left: 4 },
    { top: 76, right: 8 },
    { bottom: 56, left: 22 },
    { bottom: 52, right: 20 },
  ];
  return (
    <BlobVisual theme={theme} floaters={
      <>
        {triggers.map((t, i) => (
          <motion.div
            key={t.label}
            className="absolute flex flex-col items-center gap-0.5"
            style={positions[i]}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1, y: [0, i % 2 === 0 ? -7 : 7, 0] }}
            transition={{
              opacity: { delay: t.delay, duration: 0.3 },
              scale: { delay: t.delay, duration: 0.3, type: 'spring' },
              y: { delay: t.delay + 0.3, duration: 3 + i * 0.3, repeat: Infinity, ease: 'easeInOut' },
            }}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-md text-xl"
              style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(8px)' }}
            >
              {t.icon}
            </div>
            <span className="text-[9px] font-semibold text-neutral-500 mt-0.5 whitespace-nowrap">{t.label}</span>
          </motion.div>
        ))}
      </>
    }>
      <span style={{ fontSize: 90, lineHeight: 1, display: 'block', filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.1))' }}>
        😰
      </span>
    </BlobVisual>
  );
};

const ScienceVisual: React.FC<{ theme: SlideTheme }> = ({ theme }) => {
  const badges = [
    { icon: '🔬', label: 'DSCC', sub: 'Desensitization' },
    { icon: '💚', label: 'Fear Free', sub: 'Low Stress' },
    { icon: '🏅', label: 'LIMA', sub: 'Least Intrusive' },
    { icon: '✋', label: 'TTouch', sub: 'Body Therapy' },
  ];
  return (
    <BlobVisual theme={theme} floaters={
      <>
        {badges.map((b, i) => {
          const positions = [
            { top: 12, left: 8 },
            { top: 12, right: 8 },
            { bottom: 44, left: 8 },
            { bottom: 44, right: 8 },
          ];
          return (
            <motion.div
              key={b.label}
              className="absolute rounded-2xl p-2.5 flex flex-col items-center gap-0.5 shadow-lg"
              style={{ ...positions[i], background: 'rgba(255,255,255,0.95)', width: 72, backdropFilter: 'blur(8px)' }}
              initial={{ opacity: 0, y: 20, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.1 + i * 0.12, type: 'spring', stiffness: 180, damping: 14 }}
            >
              <span style={{ fontSize: 20 }}>{b.icon}</span>
              <span className="text-[9px] font-bold text-neutral-700 text-center leading-tight">{b.label}</span>
              <span className="text-[8px] text-neutral-400 text-center leading-tight">{b.sub}</span>
            </motion.div>
          );
        })}
      </>
    }>
      <span style={{ fontSize: 90, lineHeight: 1, display: 'block', filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.1))' }}>
        🧬
      </span>
    </BlobVisual>
  );
};

const TrainingVisual: React.FC<{ theme: SlideTheme }> = ({ theme }) => {
  const steps = [
    { icon: '👁️', label: 'Observe & Assess', pct: 100 },
    { icon: '📈', label: 'Gradual Exposure', pct: 80 },
    { icon: '🎯', label: 'Reward & Reinforce', pct: 90 },
    { icon: '💪', label: 'Build Confidence', pct: 75 },
  ];
  return (
    <BlobVisual theme={theme} floaters={
      <div className="absolute inset-x-6 inset-y-8 flex flex-col gap-2.5 justify-center" style={{ marginTop: 20 }}>
        {steps.map((s, i) => (
          <motion.div
            key={s.label}
            className="flex items-center gap-2.5 bg-white/90 rounded-xl px-3 py-2 shadow-sm"
            style={{ backdropFilter: 'blur(6px)' }}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + i * 0.13, type: 'spring', stiffness: 200, damping: 18 }}
          >
            <span className="text-base flex-shrink-0">{s.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] font-semibold text-neutral-700 mb-1 truncate">{s.label}</div>
              <div className="h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: theme.accent }}
                  initial={{ width: 0 }}
                  animate={{ width: `${s.pct}%` }}
                  transition={{ delay: 0.4 + i * 0.13, duration: 0.7, ease: 'easeOut' }}
                />
              </div>
            </div>
            <motion.div
              className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: theme.accent }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1 + i * 0.1, type: 'spring' }}
            >
              <Check size={10} color="#fff" />
            </motion.div>
          </motion.div>
        ))}
      </div>
    }>
      <span style={{ fontSize: 72, lineHeight: 1, display: 'block', filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.1))', opacity: 0 }}>.</span>
    </BlobVisual>
  );
};

const SoundVisual: React.FC<{ theme: SlideTheme }> = ({ theme }) => {
  const bars = [20, 45, 70, 100, 80, 55, 90, 65, 40, 85, 60, 75, 50, 88];
  const sounds = [
    { icon: '🌧️', label: 'Rain', delay: 0 },
    { icon: '🌊', label: 'Ocean', delay: 0.1 },
    { icon: '🎵', label: 'Binaural', delay: 0.2 },
    { icon: '🌿', label: 'Nature', delay: 0.3 },
  ];
  return (
    <BlobVisual theme={theme} floaters={
      <>
        <div className="absolute bottom-36 flex items-end gap-1" style={{ height: 70 }}>
          {bars.map((h, i) => (
            <motion.div
              key={i}
              className="w-2.5 rounded-full"
              style={{ height: h * 0.65, background: `${theme.accent}CC`, transformOrigin: 'bottom' }}
              animate={{ scaleY: [0.3, 1, 0.3] }}
              transition={{ duration: 1.0, repeat: Infinity, delay: i * 0.07, ease: 'easeInOut' }}
            />
          ))}
        </div>
        <div className="absolute bottom-16 flex gap-2">
          {sounds.map((s) => (
            <motion.div
              key={s.label}
              className="flex flex-col items-center gap-1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + s.delay }}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-lg shadow-sm"
                style={{ background: 'rgba(255,255,255,0.92)' }}
              >
                {s.icon}
              </div>
              <span className="text-[9px] font-medium text-neutral-500">{s.label}</span>
            </motion.div>
          ))}
        </div>
      </>
    }>
      <span style={{ fontSize: 72, lineHeight: 1, display: 'block', opacity: 0 }}>.</span>
    </BlobVisual>
  );
};

const ReadyVisual: React.FC<{ theme: SlideTheme }> = ({ theme }) => (
  <BlobVisual theme={theme} floaters={
    <>
      {[
        { emoji: '⭐', style: { top: 28, left: 32 }, delay: 0.2, dur: 3 },
        { emoji: '🌟', style: { top: 20, right: 28 }, delay: 0.5, dur: 3.5 },
        { emoji: '✨', style: { bottom: 60, left: 24 }, delay: 0.8, dur: 2.8 },
        { emoji: '💫', style: { bottom: 56, right: 20 }, delay: 1, dur: 3.2 },
        { emoji: '🎉', style: { top: 72, left: 10 }, delay: 0.3, dur: 4 },
        { emoji: '🏆', style: { top: 68, right: 14 }, delay: 0.7, dur: 3.8 },
      ].map((f, i) => (
        <motion.div
          key={i}
          className="absolute text-2xl select-none"
          style={f.style}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
          transition={{
            opacity: { delay: f.delay, duration: 0.3 },
            scale: { delay: f.delay, duration: 0.4, type: 'spring' },
            y: { delay: f.delay + 0.4, duration: f.dur, repeat: Infinity, ease: 'easeInOut' },
          }}
        >
          {f.emoji}
        </motion.div>
      ))}
    </>
  }>
    <span style={{ fontSize: 100, lineHeight: 1, display: 'block', filter: 'drop-shadow(0 8px 20px rgba(0,0,0,0.15))' }}>
      🐾
    </span>
  </BlobVisual>
);

// ─── Slide data ───────────────────────────────────────────────────────────────

interface SlideData {
  key: string;
  headline: string;
  sub: string;
  Visual: React.FC<{ theme: SlideTheme }>;
  tag?: string;
}

const SLIDES: SlideData[] = [
  {
    key: 'welcome',
    tag: 'Welcome',
    headline: 'Your pet deserves peace',
    sub: 'Science-backed anxiety relief trusted by pet owners worldwide.',
    Visual: WelcomeVisual,
  },
  {
    key: 'anxiety',
    tag: 'We Understand',
    headline: '1 in 3 pets suffer anxiety',
    sub: 'Thunderstorms, fireworks, travel, strangers — we address every trigger.',
    Visual: AnxietyVisual,
  },
  {
    key: 'science',
    tag: 'Vet-Certified',
    headline: 'Built on veterinary science',
    sub: 'DSCC, Fear Free, LIMA & TTouch — endorsed by AVSAB and Fear Free organisations.',
    Visual: ScienceVisual,
  },
  {
    key: 'training',
    tag: '10 Programs',
    headline: 'Structured training plans',
    sub: 'Step-by-step programs built directly from veterinary behaviorist protocols.',
    Visual: TrainingVisual,
  },
  {
    key: 'sounds',
    tag: '14 Soundscapes',
    headline: 'Calming sound therapy',
    sub: 'White noise, binaural frequencies & nature recordings tuned to lower cortisol.',
    Visual: SoundVisual,
  },
  {
    key: 'ready',
    tag: "Let's Begin",
    headline: "Ready to start the calm journey?",
    sub: "Tell us about your pet and we'll build a personalised anxiety relief plan.",
    Visual: ReadyVisual,
  },
];

// ─── Slide transition variants ────────────────────────────────────────────────

const cardVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 60 : -60,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { type: 'spring' as const, stiffness: 320, damping: 32 },
  },
  exit: (dir: number) => ({
    x: dir > 0 ? -60 : 60,
    opacity: 0,
    transition: { duration: 0.18, ease: 'easeIn' },
  }),
};

// ─── Component ────────────────────────────────────────────────────────────────

interface OnboardingProps {
  onComplete: (pet: Pet) => void;
  onCancel?: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete, onCancel }) => {
  const [phase, setPhase] = useState<'intro' | 'form'>('intro');
  const [slideIndex, setSlideIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [formStep, setFormStep] = useState(1);
  const [formData, setFormData] = useState<Partial<Pet>>({
    name: '', type: 'dog', breed: '', age: 24, triggers: [],
  });

  const theme = THEMES[slideIndex];
  const slide = SLIDES[slideIndex];
  const isLastSlide = slideIndex === SLIDES.length - 1;

  const goNext = () => {
    if (isLastSlide) {
      setPhase('form');
    } else {
      setDirection(1);
      setSlideIndex((i) => i + 1);
    }
  };

  const goPrev = () => {
    if (slideIndex > 0) {
      setDirection(-1);
      setSlideIndex((i) => i - 1);
    }
  };

  const formNext = () => {
    if (formStep === 1 && formData.name?.trim()) {
      setFormStep(2);
    } else if (formStep === 2) {
      onComplete({
        id: Math.random().toString(36).substring(2, 11),
        ...(formData as Pet),
      });
    }
  };

  const toggleTrigger = (t: string) => {
    const cur = formData.triggers || [];
    setFormData({
      ...formData,
      triggers: cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t],
    });
  };

  // ── INTRO SLIDES ─────────────────────────────────────────────────────────

  if (phase === 'intro') {
    return (
      <div className="h-screen max-w-md mx-auto overflow-hidden relative flex flex-col">
        {/* Background — morphs between slides */}
        <motion.div
          key={slide.key + '-bg'}
          className="absolute inset-0"
          style={{ background: theme.bg }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        />

        {/* Top bar */}
        <div className="relative z-20 flex justify-between items-center px-5 pt-12 pb-0">
          {onCancel ? (
            <button
              onClick={onCancel}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-black/8 backdrop-blur-sm"
            >
              <X size={16} color="#666" />
            </button>
          ) : (
            <div />
          )}
          {!isLastSlide && (
            <button
              onClick={() => { setDirection(1); setSlideIndex(SLIDES.length - 1); }}
              className="px-4 py-1.5 rounded-full text-xs font-semibold"
              style={{ background: 'rgba(0,0,0,0.08)', color: '#555' }}
            >
              Skip
            </button>
          )}
        </div>

        {/* Visual area */}
        <div className="relative z-10 flex-1 flex items-center justify-center px-4">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={slide.key + '-visual'}
              custom={direction}
              variants={cardVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="w-full"
            >
              <slide.Visual theme={theme} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom card */}
        <motion.div
          className="relative z-20 rounded-t-3xl px-6 pt-6 pb-10 shadow-2xl"
          style={{ background: '#fff', minHeight: 220 }}
          layout
        >
          {/* Progress dots */}
          <div className="flex justify-center gap-1.5 mb-5">
            {SLIDES.map((_, i) => (
              <motion.button
                key={i}
                onClick={() => { setDirection(i > slideIndex ? 1 : -1); setSlideIndex(i); }}
                animate={{
                  width: i === slideIndex ? 28 : 8,
                  opacity: i === slideIndex ? 1 : 0.25,
                  background: i === slideIndex ? theme.accent : '#999',
                }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                style={{ height: 8, borderRadius: 4 }}
              />
            ))}
          </div>

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={slide.key + '-text'}
              custom={direction}
              variants={cardVariants}
              initial="enter"
              animate="center"
              exit="exit"
            >
              {/* Tag pill */}
              {slide.tag && (
                <div
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold mb-3"
                  style={{ background: `${theme.accent}18`, color: theme.accent }}
                >
                  <Star size={10} />
                  {slide.tag}
                </div>
              )}

              <h1 className="text-2xl font-extrabold text-neutral-800 leading-tight mb-2">
                {slide.headline}
              </h1>
              <p className="text-sm text-neutral-500 leading-relaxed mb-5">
                {slide.sub}
              </p>

              {/* Nav row */}
              <div className="flex items-center gap-3">
                {slideIndex > 0 && (
                  <motion.button
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={goPrev}
                    className="w-12 h-12 rounded-2xl flex items-center justify-center border border-neutral-200"
                  >
                    <ArrowLeft size={18} color="#666" />
                  </motion.button>
                )}
                <motion.button
                  onClick={goNext}
                  whileTap={{ scale: 0.97 }}
                  whileHover={{ scale: 1.01 }}
                  className="flex-1 h-12 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg"
                  style={{
                    background: `linear-gradient(135deg, ${theme.accent}, ${theme.blobAlt})`,
                    color: theme.accentText,
                    boxShadow: `0 6px 20px ${theme.accent}44`,
                  }}
                >
                  {isLastSlide ? (
                    <><span>Meet My Pet</span><ChevronRight size={18} /></>
                  ) : (
                    <><span>Continue</span><ChevronRight size={18} /></>
                  )}
                </motion.button>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    );
  }

  // ── FORM PHASE ────────────────────────────────────────────────────────────

  // Form accent: warm coral/orange
  const formAccent = '#FF6B35';
  const formBg = 'linear-gradient(160deg, #FFF0E6 0%, #FFD9BE 100%)';

  return (
    <div className="h-screen flex flex-col max-w-md mx-auto overflow-hidden relative">
      {/* Background */}
      <div className="absolute inset-0" style={{ background: formBg }} />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-12 pb-4">
        <button
          onClick={() => (formStep === 1 ? setPhase('intro') : setFormStep(1))}
          className="flex items-center gap-1.5 text-sm font-semibold"
          style={{ color: formAccent }}
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {[1, 2].map((s) => (
              <motion.div
                key={s}
                className="h-1.5 rounded-full"
                animate={{
                  width: s === formStep ? 24 : 8,
                  background: s <= formStep ? formAccent : '#ddd',
                }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
              />
            ))}
          </div>
          <span className="text-xs text-neutral-400 font-medium">{formStep}/2</span>
        </div>
      </div>

      {/* Form card */}
      <div className="relative z-10 flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {formStep === 1 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="h-full flex flex-col"
            >
              {/* Illustration header */}
              <div className="flex flex-col items-center pt-2 pb-4 px-6">
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ fontSize: 90, lineHeight: 1, filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.12))' }}
                >
                  {formData.type === 'cat' ? '🐱' : '🐶'}
                </motion.div>
                <motion.div
                  className="text-center mt-1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  <h2 className="text-2xl font-extrabold text-neutral-800">Tell us about your pet</h2>
                  <p className="text-sm text-neutral-500 mt-1">We'll build a personalised calm plan just for them.</p>
                </motion.div>
              </div>

              {/* White card */}
              <div className="flex-1 bg-white rounded-t-3xl px-6 pt-5 pb-4 overflow-y-auto shadow-2xl">
                {/* Pet type */}
                <div className="flex gap-3 mb-5">
                  {(['dog', 'cat'] as const).map((type) => {
                    const active = formData.type === type;
                    return (
                      <motion.button
                        key={type}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setFormData({ ...formData, type })}
                        className="flex-1 py-4 rounded-2xl flex flex-col items-center gap-2 border-2 transition-all relative overflow-hidden"
                        style={{
                          borderColor: active ? formAccent : '#E5E7EB',
                          background: active ? `${formAccent}0F` : '#FAFAFA',
                        }}
                        animate={{ scale: active ? 1.02 : 1 }}
                      >
                        <span style={{ fontSize: 36 }}>{type === 'dog' ? '🐶' : '🐱'}</span>
                        <span
                          className="text-sm font-bold capitalize"
                          style={{ color: active ? formAccent : '#9CA3AF' }}
                        >
                          {type}
                        </span>
                        {active && (
                          <motion.div
                            layoutId="pet-type-check"
                            className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                            style={{ background: formAccent }}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 300 }}
                          >
                            <Check size={11} color="#fff" />
                          </motion.div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Fields */}
                <div className="space-y-4">
                  {[
                    { label: 'Pet Name', key: 'name', placeholder: 'e.g. Luna', required: true, type: 'text', emoji: '🏷️' },
                    { label: 'Breed', key: 'breed', placeholder: 'e.g. Golden Retriever', required: false, type: 'text', emoji: '🐾' },
                    { label: 'Age (months)', key: 'age', placeholder: 'e.g. 24', required: false, type: 'number', emoji: '📅' },
                  ].map(({ label, key, placeholder, required, type, emoji }, idx) => (
                    <motion.div
                      key={key}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + idx * 0.07 }}
                    >
                      <label className="flex items-center gap-1.5 text-xs font-bold text-neutral-500 mb-1.5 uppercase tracking-wide">
                        <span>{emoji}</span>
                        {label}
                        {required && <span style={{ color: formAccent }}>*</span>}
                        {!required && <span className="text-neutral-300 font-normal normal-case tracking-normal">(optional)</span>}
                      </label>
                      <input
                        type={type}
                        value={(formData as any)[key] || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          [key]: type === 'number'
                            ? Math.max(1, Number(e.target.value) || 1)
                            : e.target.value,
                        })}
                        className="w-full px-4 py-3.5 rounded-2xl border-2 bg-neutral-50 text-gray-900 text-sm outline-none transition-all"
                        style={{
                          borderColor: key === 'name' && formData.name?.trim() ? formAccent : '#E5E7EB',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = formAccent)}
                        onBlur={(e) => (e.target.style.borderColor = key === 'name' && formData.name?.trim() ? formAccent : '#E5E7EB')}
                        placeholder={placeholder}
                        autoFocus={key === 'name'}
                        min={type === 'number' ? 1 : undefined}
                        max={type === 'number' ? 300 : undefined}
                      />
                    </motion.div>
                  ))}
                </div>

                {/* Spacer for footer */}
                <div className="h-28" />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="h-full flex flex-col"
            >
              {/* Illustration header */}
              <div className="flex flex-col items-center pt-2 pb-4 px-6">
                <motion.div
                  animate={{ rotate: [0, -5, 5, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ fontSize: 90, lineHeight: 1, filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.12))' }}
                >
                  🛡️
                </motion.div>
                <motion.div
                  className="text-center mt-1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  <h2 className="text-2xl font-extrabold text-neutral-800">What causes anxiety?</h2>
                  <p className="text-sm text-neutral-500 mt-1">Select all triggers — we'll tailor your plan.</p>
                </motion.div>
              </div>

              {/* White card */}
              <div className="flex-1 bg-white rounded-t-3xl px-5 pt-5 pb-4 overflow-y-auto shadow-2xl">
                <div className="grid grid-cols-2 gap-2.5 mb-3">
                  {TRIGGERS.map((trigger, i) => {
                    const isSelected = formData.triggers?.includes(trigger);
                    return (
                      <motion.button
                        key={trigger}
                        initial={{ opacity: 0, scale: 0.88 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.035, type: 'spring', stiffness: 200, damping: 16 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleTrigger(trigger)}
                        className="relative p-3 rounded-2xl text-left text-sm font-semibold border-2 transition-all overflow-hidden"
                        style={{
                          borderColor: isSelected ? formAccent : '#E5E7EB',
                          background: isSelected ? `${formAccent}12` : '#FAFAFA',
                          color: isSelected ? formAccent : '#6B7280',
                        }}
                      >
                        {trigger}
                        <AnimatePresence>
                          {isSelected && (
                            <motion.div
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              transition={{ type: 'spring', stiffness: 300 }}
                              className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                              style={{ background: formAccent }}
                            >
                              <Check size={10} color="#fff" />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    );
                  })}
                </div>

                <p className="text-xs text-neutral-400 text-center">
                  {formData.triggers?.length
                    ? `${formData.triggers.length} trigger${formData.triggers.length > 1 ? 's' : ''} selected`
                    : 'Skip if unsure — update anytime in Profile'}
                </p>

                {/* Spacer for footer */}
                <div className="h-28" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Pinned footer CTA */}
      <div className="absolute bottom-0 left-0 right-0 z-20 px-6 pb-8 pt-4 bg-white border-t border-neutral-100">
        <motion.button
          onClick={formNext}
          whileTap={{ scale: 0.97 }}
          whileHover={{ scale: 1.01 }}
          disabled={formStep === 1 && !formData.name?.trim()}
          className="w-full h-14 rounded-2xl font-bold text-base flex items-center justify-center gap-2 shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          style={{
            background: `linear-gradient(135deg, ${formAccent}, #FF9A5C)`,
            color: '#fff',
            boxShadow: formData.name?.trim() ? `0 6px 20px ${formAccent}44` : 'none',
          }}
        >
          {formStep === 2 ? (
            <><Heart size={18} fill="#fff" /><span>Start {formData.name ? `${formData.name}'s` : 'My Pet\'s'} Journey</span></>
          ) : (
            <><span>Continue</span><ChevronRight size={20} /></>
          )}
        </motion.button>
      </div>
    </div>
  );
};
