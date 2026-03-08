import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, CheckCircle2, ChevronRight, Settings, Music2, Check } from 'lucide-react';
import { MOCK_SOUNDS } from '../constants';
import { isGeneratedNoise } from '../services/audioEngine';
import { useSetting } from '../services/db';
import { PanicPetSVG } from '../components/illustrations/PetIllustrations';

type Technique = 'breathing-444' | 'breathing-478' | 'checklist' | 'ttouch';

interface PanicModeProps {
  onExit: () => void;
  petName: string;
  petType?: 'dog' | 'cat';
  petPhotoUrl?: string;
}

const TECHNIQUES: { id: Technique; label: string; emoji: string }[] = [
  { id: 'breathing-444', label: '4-4-4', emoji: '🫁' },
  { id: 'breathing-478', label: '4-7-8', emoji: '✨' },
  { id: 'checklist',     label: 'Steps',  emoji: '📋' },
  { id: 'ttouch',        label: 'TTouch', emoji: '🤲' },
];

const CHECKLIST_ITEMS = [
  'Secure your pet in a quiet, interior room',
  'Close blinds and reduce visual triggers',
  'Turn on white noise or calming sounds',
  'Offer a lick mat or frozen Kong',
  'Apply ThunderShirt if available',
  'Sit calmly nearby — don\'t force interaction',
  'Speak in a low, slow, monotone voice',
  'Wait for signs of relaxation before moving',
];

// IDs of playable sounds (Nature + Classical, excluding generators)
const PANIC_SOUNDS = MOCK_SOUNDS.filter(s =>
  !isGeneratedNoise(s.url) && (s.category === 'Nature' || s.category === 'Classical')
);

export const PanicMode: React.FC<PanicModeProps> = ({ onExit, petName, petType = 'dog', petPhotoUrl }) => {
  // ── Persisted SOS defaults ──────────────────────────────────────────────────
  const { value: savedTechnique, save: saveTechnique } = useSetting<string>('sos_default_technique', 'breathing-444');
  const { value: savedSoundId,   save: saveSoundId   } = useSetting<string>('sos_default_sound',     PANIC_SOUNDS[0]?.id ?? '');
  const { value: savedVolume,    save: saveVolume,    loaded: volumeLoaded } = useSetting<number>('sos_default_volume', 70);

  const [technique, setTechnique] = useState<Technique>('breathing-444');
  const [stage, setStage] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [counter, setCounter] = useState(4);
  const [checkedItems, setCheckedItems] = useState<boolean[]>(new Array(CHECKLIST_ITEMS.length).fill(false));
  const [ttouchTimer, setTtouchTimer] = useState(30);
  const [ttouchSide, setTtouchSide] = useState<'left' | 'right'>('left');
  const [ttouchRunning, setTtouchRunning] = useState(false);
  const [soundVolume, setSoundVolume] = useState(70);
  const [panicSoundId, setPanicSoundId] = useState(PANIC_SOUNDS[0]?.id ?? '');
  const [showSettings, setShowSettings] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Apply saved settings once loaded
  useEffect(() => {
    if (savedTechnique) setTechnique(savedTechnique as Technique);
  }, [savedTechnique]);
  useEffect(() => {
    if (savedSoundId) setPanicSoundId(savedSoundId);
  }, [savedSoundId]);
  useEffect(() => {
    if (volumeLoaded) setSoundVolume(savedVolume);
  }, [volumeLoaded]);

  const timings = {
    'breathing-444': { inhale: 4, hold: 4, exhale: 4 },
    'breathing-478': { inhale: 4, hold: 7, exhale: 8 },
  };

  useEffect(() => {
    const sound = PANIC_SOUNDS.find(s => s.id === panicSoundId) || PANIC_SOUNDS[0];
    if (!sound) return;
    const audio = new Audio(sound.url);
    audio.loop = true;
    audio.volume = soundVolume / 100;
    audioRef.current = audio;
    audio.play().catch(() => {});
    return () => { audio.pause(); audioRef.current = null; };
  }, [panicSoundId]);

  useEffect(() => {
    if (technique !== 'breathing-444' && technique !== 'breathing-478') return;
    const timing = timings[technique];
    const timer = setInterval(() => {
      setCounter((prev) => {
        if (prev === 1) {
          if (stage === 'inhale') { setStage('hold'); return timing.hold; }
          else if (stage === 'hold') { setStage('exhale'); return timing.exhale; }
          else { setStage('inhale'); return timing.inhale; }
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [stage, technique]);

  useEffect(() => {
    if (technique === 'breathing-444' || technique === 'breathing-478') {
      const timing = timings[technique];
      setStage('inhale');
      setCounter(timing.inhale);
    }
  }, [technique]);

  useEffect(() => {
    if (!ttouchRunning) return;
    const timer = setInterval(() => {
      setTtouchTimer(prev => {
        if (prev <= 1) {
          if (ttouchSide === 'left') { setTtouchSide('right'); return 30; }
          else { setTtouchRunning(false); setTtouchSide('left'); return 30; }
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [ttouchRunning, ttouchSide]);

  const toggleChecklist = (i: number) => {
    setCheckedItems(prev => { const n = [...prev]; n[i] = !n[i]; return n; });
  };

  const calmSound = PANIC_SOUNDS.find(s => s.id === panicSoundId) || PANIC_SOUNDS[0];
  const breathTechnique = technique as 'breathing-444' | 'breathing-478';
  const stageDuration = ((timings[breathTechnique])?.[stage] ?? 4) * 1000;
  const isBreathing = technique === 'breathing-444' || technique === 'breathing-478';

  // Sync volume changes to live audio
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = soundVolume / 100;
  }, [soundVolume]);

  const stageConfig = {
    inhale:  { label: 'Inhale',  color: '#FFD580', emoji: '🌬️' },
    hold:    { label: 'Hold',    color: '#FF9CAC', emoji: '⏸️' },
    exhale:  { label: 'Exhale', color: '#80DFFF', emoji: '😮‍💨' },
  };

  const completedCount = checkedItems.filter(Boolean).length;

  // ── Pet Avatar (photo or SVG) ──────────────────────────────────────────────
  const PetAvatar: React.FC<{ size?: number }> = ({ size = 72 }) => (
    petPhotoUrl ? (
      <img
        src={petPhotoUrl}
        alt={petName}
        style={{ width: size, height: size }}
        className="rounded-full object-cover"
      />
    ) : (
      <div style={{ width: size, height: size }}>
        <PanicPetSVG petType={petType} className="w-full h-full" />
      </div>
    )
  );

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #8B1A1A 0%, #C0392B 35%, #E74C3C 65%, #E8740A 100%)' }}
    >
      {/* Ambient glow orbs */}
      <div className="absolute top-0 left-1/4 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.10) 0%, transparent 70%)', transform: 'translateY(-40%)' }} />
      <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(255,160,50,0.18) 0%, transparent 70%)', transform: 'translate(25%, 25%)' }} />

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between px-5 pt-12 pb-4 flex-shrink-0">
        {/* Technique tabs */}
        <div className="flex gap-1.5 flex-wrap flex-1 mr-3">
          {TECHNIQUES.map(t => (
            <motion.button
              key={t.id}
              onClick={() => setTechnique(t.id)}
              whileTap={{ scale: 0.92 }}
              className="px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1"
              style={technique === t.id
                ? { background: 'rgba(255,255,255,0.95)', color: '#C0392B', boxShadow: '0 4px 14px rgba(0,0,0,0.22)' }
                : { background: 'rgba(255,255,255,0.18)', color: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(8px)' }
              }
            >
              <span>{t.emoji}</span> {t.label}
            </motion.button>
          ))}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <motion.button
            onClick={() => setShowSettings(s => !s)}
            whileTap={{ scale: 0.9 }}
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={showSettings
              ? { background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(8px)' }
              : { background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)' }
            }
          >
            <Settings size={18} color={showSettings ? '#C0392B' : 'white'} />
          </motion.button>
          <motion.button
            onClick={onExit}
            whileTap={{ scale: 0.9 }}
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)' }}
          >
            <X size={20} color="white" />
          </motion.button>
        </div>
      </div>

      {/* ── Settings Panel ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            key="settings"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden flex-shrink-0"
            style={{ background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(20px)' }}
          >
            <div className="px-5 py-4 space-y-4">
              {/* Technique */}
              <div>
                <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-2">Default Technique</p>
                <div className="flex flex-wrap gap-1.5">
                  {TECHNIQUES.map(t => (
                    <motion.button
                      key={t.id}
                      onClick={() => setTechnique(t.id)}
                      whileTap={{ scale: 0.92 }}
                      className="px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1"
                      style={technique === t.id
                        ? { background: 'rgba(255,255,255,0.95)', color: '#C0392B' }
                        : { background: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.9)' }
                      }
                    >
                      {t.emoji} {t.label}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Sound */}
              <div>
                <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-2">Default Sound</p>
                <div className="flex flex-wrap gap-1.5">
                  {PANIC_SOUNDS.map(s => (
                    <motion.button
                      key={s.id}
                      onClick={() => setPanicSoundId(s.id)}
                      whileTap={{ scale: 0.92 }}
                      className="px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1"
                      style={panicSoundId === s.id
                        ? { background: 'rgba(255,255,255,0.95)', color: '#C0392B' }
                        : { background: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.9)' }
                      }
                    >
                      {panicSoundId === s.id && <Check size={10} />}
                      <Music2 size={10} />
                      {s.title}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Volume */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider">Default Volume</p>
                  <span className="text-white text-xs font-bold">{soundVolume}%</span>
                </div>
                <div className="relative h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.2)' }}>
                  <div className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: `${soundVolume}%` }} />
                  <input
                    type="range" min="0" max="100" value={soundVolume}
                    onChange={e => setSoundVolume(Number(e.target.value))}
                    className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
                  />
                </div>
              </div>

              {/* Save */}
              <motion.button
                onClick={() => {
                  saveTechnique(technique);
                  saveSoundId(panicSoundId);
                  saveVolume(soundVolume);
                  setShowSettings(false);
                }}
                whileTap={{ scale: 0.96 }}
                className="w-full py-3 rounded-2xl font-bold text-sm"
                style={{ background: 'rgba(255,255,255,0.95)', color: '#C0392B' }}
              >
                Save as Default
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Content ────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center px-5 overflow-hidden">
        <AnimatePresence mode="wait">
          {isBreathing && (
            <motion.div
              key={technique}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center text-center w-full"
            >
              {/* Title */}
              <motion.h2
                className="text-3xl font-extrabold text-white mb-1"
                style={{ textShadow: '0 2px 12px rgba(0,0,0,0.25)' }}
              >
                Breathe with {petName}
              </motion.h2>
              <p className="text-white/65 text-sm mb-8 font-medium">
                {technique === 'breathing-478' ? '4-7-8 Breathing — Vagal tone' : '4-4-4 Breathing — Box breathing'}
              </p>

              {/* Breathing rings + avatar */}
              <div className="relative flex items-center justify-center mb-8">
                {/* Outermost expanding ring */}
                <motion.div
                  className="absolute rounded-full border-2 border-white/20"
                  animate={stage === 'inhale'
                    ? { width: 300, height: 300, opacity: 0.5 }
                    : stage === 'exhale'
                    ? { width: 160, height: 160, opacity: 0.25 }
                    : { width: 300, height: 300, opacity: 0.35 }
                  }
                  transition={{ duration: stageDuration / 1000, ease: 'easeInOut' }}
                />
                {/* Middle ring */}
                <motion.div
                  className="absolute rounded-full border-2"
                  style={{ borderColor: 'rgba(255,255,255,0.35)' }}
                  animate={stage === 'inhale'
                    ? { width: 240, height: 240, opacity: 0.6 }
                    : stage === 'exhale'
                    ? { width: 130, height: 130, opacity: 0.3 }
                    : { width: 240, height: 240, opacity: 0.45 }
                  }
                  transition={{ duration: stageDuration / 1000, ease: 'easeInOut' }}
                />
                {/* Inner glow ring */}
                <motion.div
                  className="absolute rounded-full"
                  style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.18) 0%, transparent 70%)' }}
                  animate={stage === 'inhale'
                    ? { width: 190, height: 190 }
                    : stage === 'exhale'
                    ? { width: 110, height: 110 }
                    : { width: 190, height: 190 }
                  }
                  transition={{ duration: stageDuration / 1000, ease: 'easeInOut' }}
                />

                {/* White center circle */}
                <motion.div
                  className="relative rounded-full bg-white flex flex-col items-center justify-center shadow-2xl overflow-hidden"
                  animate={stage === 'inhale'
                    ? { width: 150, height: 150, boxShadow: '0 0 60px rgba(255,255,255,0.5)' }
                    : stage === 'exhale'
                    ? { width: 110, height: 110, boxShadow: '0 0 30px rgba(255,255,255,0.25)' }
                    : { width: 150, height: 150, boxShadow: '0 0 50px rgba(255,255,255,0.4)' }
                  }
                  transition={{ duration: stageDuration / 1000, ease: 'easeInOut' }}
                >
                  <PetAvatar size={64} />
                  <motion.span
                    key={counter}
                    initial={{ scale: 1.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="font-extrabold text-2xl mt-1 leading-none"
                    style={{ color: '#C0392B' }}
                  >
                    {counter}
                  </motion.span>
                </motion.div>
              </div>

              {/* Stage label */}
              <motion.div
                key={stage}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center gap-2"
              >
                <p className="text-4xl font-extrabold text-white tracking-widest uppercase"
                  style={{ textShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
                  {stageConfig[stage].emoji} {stageConfig[stage].label}
                </p>
                {/* Stage progress dots */}
                <div className="flex items-center gap-2 mt-1">
                  {(['inhale', 'hold', 'exhale'] as const).map(s => (
                    <div key={s} className="flex flex-col items-center gap-1">
                      <div className={`rounded-full transition-all ${stage === s ? 'w-8 h-2 bg-white' : 'w-2 h-2 bg-white/35'}`} />
                    </div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}

          {technique === 'checklist' && (
            <motion.div
              key="checklist"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-extrabold text-white">Crisis Checklist</h2>
                <span className="text-sm font-bold px-3 py-1 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>
                  {completedCount}/{CHECKLIST_ITEMS.length}
                </span>
              </div>
              <p className="text-white/60 text-sm mb-4 font-medium">Tap each step as you complete it</p>

              {/* Progress bar */}
              <div className="h-1.5 rounded-full mb-5" style={{ background: 'rgba(255,255,255,0.15)' }}>
                <motion.div className="h-full rounded-full bg-white"
                  animate={{ width: `${(completedCount / CHECKLIST_ITEMS.length) * 100}%` }}
                  transition={{ duration: 0.4 }} />
              </div>

              <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
                {CHECKLIST_ITEMS.map((item, i) => (
                  <motion.button
                    key={i}
                    onClick={() => toggleChecklist(i)}
                    whileTap={{ scale: 0.98 }}
                    className="w-full flex items-center gap-3 p-3.5 rounded-2xl text-left transition-all"
                    style={checkedItems[i]
                      ? { background: 'rgba(255,255,255,0.22)', backdropFilter: 'blur(8px)' }
                      : { background: 'rgba(255,255,255,0.10)', backdropFilter: 'blur(4px)' }
                    }
                  >
                    <motion.div
                      animate={checkedItems[i] ? { scale: 1.1 } : { scale: 1 }}
                      className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
                      style={checkedItems[i]
                        ? { background: 'white', color: '#C0392B' }
                        : { border: '2px solid rgba(255,255,255,0.4)' }
                      }
                    >
                      {checkedItems[i] && <CheckCircle2 size={16} />}
                    </motion.div>
                    <span className={`text-sm leading-snug font-medium ${checkedItems[i] ? 'line-through text-white/50' : 'text-white'}`}>
                      {item}
                    </span>
                    {!checkedItems[i] && <ChevronRight size={14} className="flex-shrink-0 text-white/30 ml-auto" />}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {technique === 'ttouch' && (
            <motion.div
              key="ttouch"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center text-center w-full"
            >
              <h2 className="text-2xl font-extrabold text-white mb-1">TTouch Ear Slides</h2>
              <p className="text-white/60 text-sm mb-7 font-medium">Gently stimulate the vagus nerve</p>

              {/* Timer circle */}
              <div className="relative flex items-center justify-center mb-6">
                <svg width="180" height="180" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="90" cy="90" r="80" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8" />
                  <motion.circle
                    cx="90" cy="90" r="80" fill="none"
                    stroke="rgba(255,255,255,0.8)" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 80}
                    animate={{ strokeDashoffset: 2 * Math.PI * 80 * (1 - ttouchTimer / 30) }}
                    transition={{ duration: 0.5 }}
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center"
                  style={{ width: 140, height: 140, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)', borderRadius: '50%' }}>
                  <PetAvatar size={52} />
                  <span className="font-extrabold text-white text-2xl mt-1 leading-none">{ttouchTimer}s</span>
                </div>
              </div>

              <motion.div
                key={ttouchSide}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-2"
              >
                <p className="text-2xl font-extrabold text-white uppercase tracking-wide">
                  {ttouchSide === 'left' ? '🫧 Left Ear' : '🫧 Right Ear'}
                </p>
              </motion.div>
              <p className="text-white/60 text-sm mb-7 max-w-xs font-medium leading-relaxed">
                Hold the ear base between thumb and forefinger. Slide from base to tip with light pressure.
              </p>

              <motion.button
                onClick={() => {
                  if (ttouchRunning) { setTtouchRunning(false); setTtouchTimer(30); setTtouchSide('left'); }
                  else { setTtouchRunning(true); }
                }}
                whileTap={{ scale: 0.94 }}
                className="px-10 py-4 rounded-full font-bold text-sm transition-all"
                style={{ background: 'rgba(255,255,255,0.95)', color: '#C0392B', boxShadow: '0 8px 28px rgba(0,0,0,0.25)' }}
              >
                {ttouchRunning ? '⏹ Reset' : '▶ Start Timer'}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Sound Bar ──────────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 px-5 pb-10">
        <div
          className="flex items-center gap-3 p-4 rounded-2xl"
          style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}
        >
          {/* Animated waveform */}
          <div className="flex items-end gap-0.5 h-8 flex-shrink-0">
            {[1, 1.6, 0.8, 1.3, 0.6, 1.4, 0.9].map((h, i) => (
              <motion.div
                key={i}
                style={{ width: 3, borderRadius: 2, background: 'rgba(255,255,255,0.8)', originY: 1 }}
                animate={{ scaleY: [h * 0.3, h, h * 0.4, h * 0.8, h * 0.3] }}
                transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.12, ease: 'easeInOut' }}
              />
            ))}
          </div>

          <div className="flex-1 min-w-0">
            <p className="font-bold text-white text-sm truncate">{calmSound.title}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <Volume2 size={12} className="text-white/60 flex-shrink-0" />
              <div className="relative flex-1 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.2)' }}>
                <div className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: `${soundVolume}%` }} />
                <input
                  type="range" min="0" max="100" value={soundVolume}
                  onChange={e => setSoundVolume(Number(e.target.value))}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
                />
              </div>
              <span className="text-white/60 text-[10px] font-bold flex-shrink-0 w-7 text-right">{soundVolume}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
