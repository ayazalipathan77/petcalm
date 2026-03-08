import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MOCK_PROGRAMS } from '../constants';
import { TrainingProgram } from '../types';
import {
  ChevronRight, Sparkles, Home, Car, Lock, CheckCircle,
  ArrowLeft, Info, Leaf, PlayCircle, Timer, Pause, Crown,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useSetting } from '../services/db';
import { shouldPromptReview, requestAppReview, markReviewPrompted } from '../services/appReview';
import { usePro } from '../context/ProContext';

const FREE_PROGRAM_LIMIT = 3;

const parseDurationToSeconds = (duration: string): number | null => {
  const m = duration.match(/(\d+)\s*min/i);
  if (m) return parseInt(m[1]) * 60;
  const s = duration.match(/(\d+)\s*sec/i);
  if (s) return parseInt(s[1]);
  return null;
};
const parseReps    = (d: string) => { const m = d.match(/(\d+)\s*rep/i);   return m ? parseInt(m[1]) : null; };
const parseVisits  = (d: string) => { const m = d.match(/(\d+)\s*visit/i); return m ? parseInt(m[1]) : null; };
const formatTime   = (s: number) => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

const CATEGORIES = ['All', 'Noise', 'Separation', 'Social', 'Travel', 'Cooperative Care'] as const;

// Per-category gradient config
const CAT_COLORS: Record<string, { gradient: string; glow: string; light: string }> = {
  Noise:             { gradient: 'linear-gradient(135deg,#7B61FF,#5B8A72)', glow: 'rgba(123,97,255,0.3)',  light: 'rgba(123,97,255,0.1)' },
  Separation:        { gradient: 'linear-gradient(135deg,#FF6B6B,#E8900A)', glow: 'rgba(255,107,107,0.3)', light: 'rgba(255,107,107,0.1)' },
  Social:            { gradient: 'linear-gradient(135deg,#5B8A72,#7BA3A8)', glow: 'rgba(91,138,114,0.3)',  light: 'rgba(91,138,114,0.1)' },
  Travel:            { gradient: 'linear-gradient(135deg,#F59E0B,#EF4444)', glow: 'rgba(245,158,11,0.3)',  light: 'rgba(245,158,11,0.1)' },
  'Cooperative Care':{ gradient: 'linear-gradient(135deg,#3B82F6,#8B5CF6)', glow: 'rgba(59,130,246,0.3)',  light: 'rgba(59,130,246,0.1)' },
};
const DEFAULT_CAT = { gradient: 'linear-gradient(135deg,#5B8A72,#7BA3A8)', glow: 'rgba(91,138,114,0.3)', light: 'rgba(91,138,114,0.08)' };

const getIcon = (name: string, size = 20, color = 'currentColor') => {
  switch (name) {
    case 'sparkles': return <Sparkles size={size} color={color} />;
    case 'home':     return <Home size={size} color={color} />;
    case 'car':      return <Car size={size} color={color} />;
    case 'leaf':     return <Leaf size={size} color={color} />;
    default:         return <Sparkles size={size} color={color} />;
  }
};

// ── Circular progress ring ─────────────────────────────────────────────────────
const ProgressRing: React.FC<{ pct: number; size?: number; color?: string }> = ({ pct, size = 44, color = '#5B8A72' }) => {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth={5} />
      <motion.circle
        cx={size/2} cy={size/2} r={r} fill="none"
        stroke={color} strokeWidth={5} strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
    </svg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────

export const Training: React.FC = () => {
  const { isPro, openPaywall } = usePro();
  const [selectedProgram, setSelectedProgram] = useState<TrainingProgram | null>(null);
  const { value: savedProgress, save: saveProgress, loaded } = useSetting<Record<string, number>>('training_progress', {});
  const [localPrograms, setLocalPrograms] = useState<TrainingProgram[]>(MOCK_PROGRAMS);
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [timerSeconds, setTimerSeconds] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [repCount, setRepCount] = useState(0);

  useEffect(() => {
    if (loaded && Object.keys(savedProgress).length > 0) {
      setLocalPrograms(MOCK_PROGRAMS.map(p => ({
        ...p, completedStepIndex: savedProgress[p.id] ?? p.completedStepIndex
      })));
    }
  }, [loaded, savedProgress]);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimerRunning(false);
    setRepCount(0);
    if (selectedProgram) {
      const step = selectedProgram.steps[selectedProgram.completedStepIndex];
      setTimerSeconds(step ? parseDurationToSeconds(step.duration) : null);
    }
  }, [selectedProgram?.id, selectedProgram?.completedStepIndex]);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const startTimer = () => {
    if (!timerSeconds) return;
    setTimerRunning(true);
    timerRef.current = setInterval(() => {
      setTimerSeconds(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(timerRef.current!);
          setTimerRunning(false);
          if (navigator.vibrate) navigator.vibrate([100,50,100,50,200]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pauseTimer = () => { if (timerRef.current) clearInterval(timerRef.current); setTimerRunning(false); };

  const handleCompleteStep = (programId: string, stepIndex: number) => {
    if (navigator.vibrate) navigator.vibrate([50,30,50]);
    if (stepIndex === 0 && shouldPromptReview(1)) { markReviewPrompted(); setTimeout(requestAppReview, 2000); }
    const updated = localPrograms.map(p => {
      if (p.id !== programId) return p;
      const newIdx = stepIndex === p.completedStepIndex ? p.completedStepIndex + 1 : p.completedStepIndex;
      const up = { ...p, completedStepIndex: newIdx };
      if (selectedProgram?.id === programId) setSelectedProgram(up);
      return up;
    });
    setLocalPrograms(updated);
    const progress: Record<string, number> = {};
    updated.forEach(p => { progress[p.id] = p.completedStepIndex; });
    saveProgress(progress);
  };

  // ── DETAIL VIEW ─────────────────────────────────────────────────────────────
  if (selectedProgram) {
    const prog = (selectedProgram.completedStepIndex / selectedProgram.steps.length) * 100;
    const catColor = CAT_COLORS[selectedProgram.category] ?? DEFAULT_CAT;

    return (
      <div className="bg-neutral-bg min-h-full pb-28">
        {/* Detail Header */}
        <div
          className="relative px-5 pt-12 pb-6 overflow-hidden"
          style={{ background: catColor.gradient }}
        >
          {/* Glow */}
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle,rgba(255,255,255,0.18) 0%,transparent 70%)', transform: 'translate(30%,-30%)' }} />

          <motion.button
            onClick={() => setSelectedProgram(null)}
            className="flex items-center gap-1.5 text-white/80 text-sm mb-5"
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft size={16} /> Back to Programs
          </motion.button>

          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full mb-2"
                style={{ background: 'rgba(255,255,255,0.22)', color: '#fff' }}>
                {selectedProgram.category}
              </span>
              <h1 className="text-2xl font-extrabold text-white leading-tight mb-1">{selectedProgram.title}</h1>
              <p className="text-white/70 text-xs">{selectedProgram.steps.length} Steps · {Math.round(prog)}% Complete</p>
            </div>
            <div className="relative flex-shrink-0">
              <ProgressRing pct={prog} size={52} color="#fff" />
              <div className="absolute inset-0 flex items-center justify-center">
                {getIcon(selectedProgram.icon, 18, '#fff')}
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 pt-5 space-y-5">
          {/* Clinical context */}
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="glass rounded-3xl p-4 flex gap-3"
            style={{ borderColor: 'rgba(59,130,246,0.25)' }}
          >
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{ background: 'linear-gradient(135deg,#3B82F6,#6366F1)', boxShadow: '0 4px 12px rgba(59,130,246,0.35)' }}>
              <Info size={14} color="#fff" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-neutral-subtext uppercase tracking-wider mb-1">Clinical Context</p>
              <p className="text-sm text-neutral-text leading-relaxed">{selectedProgram.medicalContext}</p>
            </div>
          </motion.div>

          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-base font-extrabold text-neutral-text">Curriculum</h2>
            <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: catColor.light, color: '#5B8A72' }}>
              {Math.round(prog)}% done
            </span>
          </div>

          {/* Steps timeline */}
          <div className="relative space-y-4 pb-8">
            {/* Vertical connector line */}
            <div className="absolute left-[18px] top-6 bottom-6 w-0.5"
              style={{ background: 'linear-gradient(180deg, rgba(91,138,114,0.4), rgba(91,138,114,0.08))' }} />

            {selectedProgram.steps.map((step, index) => {
              const isLocked    = index > selectedProgram.completedStepIndex;
              const isCompleted = index < selectedProgram.completedStepIndex;
              const isCurrent   = index === selectedProgram.completedStepIndex;
              const secs  = parseDurationToSeconds(step.duration);
              const reps  = parseReps(step.duration);
              const visits = parseVisits(step.duration);

              return (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: isLocked ? 0.45 : 1, x: 0 }}
                  transition={{ delay: index * 0.06, duration: 0.4 }}
                  className="relative flex gap-4"
                >
                  {/* Status node */}
                  <div className="relative z-10 flex-shrink-0 mt-3.5">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center"
                      style={{
                        background: isCompleted
                          ? 'linear-gradient(135deg,#5B8A72,#3D5F4D)'
                          : isCurrent
                          ? '#fff'
                          : '#F3F4F6',
                        boxShadow: isCurrent
                          ? '0 0 0 3px rgba(91,138,114,0.35), 0 4px 12px rgba(91,138,114,0.25)'
                          : isCompleted
                          ? '0 4px 12px rgba(91,138,114,0.35)'
                          : 'none',
                        border: isCurrent ? '2px solid #5B8A72' : 'none',
                      }}
                    >
                      {isCompleted
                        ? <CheckCircle size={16} color="#fff" />
                        : isLocked
                        ? <Lock size={13} color="#9CA3AF" />
                        : <motion.div
                            className="w-3 h-3 rounded-full"
                            style={{ background: '#5B8A72' }}
                            animate={{ scale: [1, 1.3, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          />
                      }
                    </div>
                  </div>

                  {/* Content card */}
                  <div
                    className="flex-1 rounded-3xl p-4"
                    style={isCurrent ? {
                      background: '#fff',
                      boxShadow: `0 0 0 2px ${catColor.glow.replace('0.3','0.5')}, 0 12px 32px rgba(0,0,0,0.08)`,
                    } : {
                      background: isCompleted ? catColor.light : 'rgba(0,0,0,0.03)',
                      border: '1px solid rgba(0,0,0,0.05)',
                    }}
                  >
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <h3 className="font-extrabold text-neutral-text text-sm leading-snug flex-1">{step.title}</h3>
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0"
                        style={{ background: catColor.light, color: '#5B8A72' }}
                      >
                        {step.duration}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-subtext mb-3 leading-relaxed">{step.description}</p>

                    {/* Tip */}
                    <div className="rounded-2xl px-3 py-2.5 flex gap-2 mb-3"
                      style={{ background: 'rgba(212,165,116,0.12)', border: '1px solid rgba(212,165,116,0.2)' }}>
                      <Sparkles size={13} color="#D4A574" style={{ flexShrink: 0, marginTop: 2 }} />
                      <p className="text-xs font-medium italic" style={{ color: '#B0855A' }}>"{step.tip}"</p>
                    </div>

                    {/* Countdown timer */}
                    {isCurrent && secs !== null && (
                      <div
                        className="flex items-center justify-between rounded-2xl px-4 py-2.5 mb-3"
                        style={{ background: 'rgba(91,138,114,0.07)', border: '1px solid rgba(91,138,114,0.18)' }}
                      >
                        <div className="flex items-center gap-2.5">
                          <Timer size={15} color={timerRunning ? '#5B8A72' : '#9CA3AF'} />
                          <span className={`font-mono text-xl font-extrabold ${timerSeconds === 0 ? 'text-green-500' : timerRunning ? 'text-primary' : 'text-neutral-text'}`}>
                            {timerSeconds !== null ? formatTime(timerSeconds) : formatTime(secs)}
                          </span>
                          {timerSeconds === 0 && <span className="text-xs font-bold text-green-500">Done!</span>}
                        </div>
                        <motion.button
                          onClick={timerRunning ? pauseTimer : startTimer}
                          disabled={timerSeconds === 0}
                          whileTap={{ scale: 0.9 }}
                          className="w-9 h-9 rounded-full flex items-center justify-center"
                          style={{
                            background: timerSeconds === 0
                              ? 'rgba(39,174,96,0.15)'
                              : timerRunning
                              ? 'rgba(91,138,114,0.15)'
                              : 'linear-gradient(135deg,#5B8A72,#3D5F4D)',
                            boxShadow: timerRunning || timerSeconds === 0 ? 'none' : '0 4px 12px rgba(91,138,114,0.4)',
                          }}
                        >
                          {timerRunning
                            ? <Pause size={15} color="#5B8A72" fill="#5B8A72" />
                            : <PlayCircle size={15} color={timerSeconds === 0 ? '#27AE60' : '#fff'} />
                          }
                        </motion.button>
                      </div>
                    )}

                    {/* Rep counter */}
                    {isCurrent && secs === null && (reps !== null || visits !== null) && (() => {
                      const target = reps ?? visits!;
                      const label  = reps !== null ? 'rep' : 'visit';
                      const done   = repCount >= target;
                      return (
                        <div
                          className="flex items-center justify-between rounded-2xl px-4 py-2.5 mb-3"
                          style={{ background: 'rgba(91,138,114,0.07)', border: '1px solid rgba(91,138,114,0.18)' }}
                        >
                          <div className="flex items-center gap-3">
                            <Timer size={15} color={done ? '#27AE60' : '#9CA3AF'} />
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className={`font-mono text-xl font-extrabold ${done ? 'text-green-500' : 'text-neutral-text'}`}>
                                  {repCount}/{target}
                                </span>
                                <span className="text-xs text-neutral-400">{label}s</span>
                              </div>
                              <div className="w-24 h-1.5 rounded-full mt-1" style={{ background: 'rgba(0,0,0,0.06)' }}>
                                <motion.div
                                  className="h-full rounded-full"
                                  style={{ background: done ? '#27AE60' : '#5B8A72' }}
                                  animate={{ width: `${Math.min((repCount / target) * 100, 100)}%` }}
                                  transition={{ duration: 0.3 }}
                                />
                              </div>
                            </div>
                            {done && <span className="text-xs text-green-500 font-bold">Done!</span>}
                          </div>
                          <div className="flex gap-2">
                            {repCount > 0 && (
                              <motion.button whileTap={{ scale: 0.88 }}
                                onClick={() => setRepCount(c => Math.max(0, c-1))}
                                className="w-9 h-9 rounded-full flex items-center justify-center text-lg font-bold"
                                style={{ background: 'rgba(0,0,0,0.06)', color: '#6B7280' }}
                              >−</motion.button>
                            )}
                            <motion.button whileTap={{ scale: 0.88 }}
                              onClick={() => {
                                const next = Math.min(repCount+1, target);
                                setRepCount(next);
                                if (next >= target && navigator.vibrate) navigator.vibrate([100,50,200]);
                              }}
                              disabled={done}
                              className="w-9 h-9 rounded-full flex items-center justify-center text-lg font-bold text-white"
                              style={{ background: done ? 'rgba(39,174,96,0.15)' : 'linear-gradient(135deg,#5B8A72,#3D5F4D)', color: done ? '#27AE60' : '#fff' }}
                            >+</motion.button>
                          </div>
                        </div>
                      );
                    })()}

                    {isCurrent && (
                      <motion.button
                        onClick={() => handleCompleteStep(selectedProgram.id, index)}
                        whileTap={{ scale: 0.96 }}
                        className="w-full h-11 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold text-white"
                        style={{
                          background: catColor.gradient,
                          boxShadow: `0 6px 18px ${catColor.glow}`,
                        }}
                      >
                        Mark Complete <ChevronRight size={16} />
                      </motion.button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ── LIST VIEW ────────────────────────────────────────────────────────────────
  const filteredPrograms = activeFilter === 'All'
    ? localPrograms
    : localPrograms.filter(p => p.category === activeFilter);

  return (
    <div className="pb-28">
      {/* Header */}
      <div className="px-5 pt-12 pb-5">
        <motion.h1
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-extrabold text-neutral-text mb-1"
        >
          Training Programs
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.08 }}
          className="text-sm text-neutral-subtext"
        >
          Vet-certified DSCC & Fear Free protocols.
        </motion.p>
      </div>

      {/* Category filter pills */}
      <div className="flex flex-wrap gap-2 mb-4 px-5">
        {CATEGORIES.map(cat => {
          const active = activeFilter === cat;
          const cc = CAT_COLORS[cat] ?? DEFAULT_CAT;
          return (
            <motion.button
              key={cat}
              onClick={() => setActiveFilter(cat)}
              whileTap={{ scale: 0.93 }}
              className="flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-all"
              style={{
                background: active ? cc.gradient : 'rgba(0,0,0,0.05)',
                color: active ? '#fff' : '#6B7280',
                boxShadow: active ? `0 4px 12px ${cc.glow}` : 'none',
              }}
            >
              {cat}
            </motion.button>
          );
        })}
      </div>

      {/* Program cards */}
      <div className="px-5 space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredPrograms.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="text-center py-12 text-neutral-subtext text-sm"
            >
              No programs in this category yet.
            </motion.div>
          )}
          {filteredPrograms.map((program, i) => {
            const idx = localPrograms.indexOf(program);
            const isProLocked = !isPro && idx >= FREE_PROGRAM_LIMIT;
            const isStarted   = program.completedStepIndex > 0;
            const pct         = (program.completedStepIndex / program.steps.length) * 100;
            const cc          = CAT_COLORS[program.category] ?? DEFAULT_CAT;
            const isDone      = program.completedStepIndex >= program.steps.length;

            return (
              <motion.div
                key={program.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ delay: i * 0.05, duration: 0.35 }}
                onClick={() => isProLocked ? openPaywall() : setSelectedProgram(program)}
                whileTap={{ scale: 0.98 }}
                className="clay-sm rounded-3xl p-4 cursor-pointer relative overflow-hidden"
              >
                {/* Progress bar at bottom */}
                {isStarted && !isProLocked && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 rounded-b-3xl overflow-hidden" style={{ background: 'rgba(0,0,0,0.04)' }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: cc.gradient }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.7, ease: 'easeOut', delay: i * 0.05 + 0.2 }}
                    />
                  </div>
                )}

                <div className="flex items-center gap-4">
                  {/* Icon circle */}
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: isProLocked ? 'rgba(0,0,0,0.06)' : cc.gradient,
                      boxShadow: isProLocked ? 'none' : `0 6px 16px ${cc.glow}`,
                    }}
                  >
                    {isProLocked
                      ? <Lock size={18} color="#9CA3AF" />
                      : getIcon(program.icon, 20, '#fff')
                    }
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-0.5">
                      <h3 className="font-extrabold text-neutral-text text-sm leading-snug truncate flex-1">{program.title}</h3>
                      {isProLocked ? (
                        <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                          style={{ background: 'rgba(245,158,11,0.12)', color: '#D97706' }}>
                          <Crown size={9} /> PRO
                        </span>
                      ) : isDone ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                          style={{ background: 'rgba(39,174,96,0.12)', color: '#27AE60' }}>
                          Done
                        </span>
                      ) : isStarted ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                          style={{ background: cc.light, color: '#5B8A72' }}>
                          {Math.round(pct)}%
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                          style={{ background: 'rgba(0,0,0,0.05)', color: '#9CA3AF' }}>
                          Start
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-subtext line-clamp-1 mb-1.5">{program.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold" style={{ color: cc.glow.replace('rgba','rgb').replace(',0.3)',')') }}>
                        {program.category} · {program.steps.length} steps
                      </span>
                      <span className="flex items-center gap-0.5 text-[10px] font-bold" style={{ color: isProLocked ? '#D97706' : '#5B8A72' }}>
                        {isProLocked ? <><Crown size={10} /> Unlock</> : <>View <ChevronRight size={11} /></>}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};
