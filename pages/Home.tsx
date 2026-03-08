import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScheduleItem } from '../types';
import { Pet, ViewState } from '../types';
import {
  Bell, Music, Play, Plus, X, BookOpen, Footprints, Stethoscope,
  UtensilsCrossed, Sparkles, ChevronRight, ClipboardList,
} from 'lucide-react';
import { DogBanner, CatBanner } from '../components/illustrations/PetIllustrations';
import { BottomSheet } from '../components/BottomSheet';
import { Button } from '../components/ui/Button';
import { PetSwitcher } from '../components/PetSwitcher';
import { DAILY_TIPS, MOCK_PROGRAMS, BREED_TIPS, COMMUNITY_TIPS } from '../constants';
import { useMoodLogs, useSchedule, useReminders, useSetting } from '../services/db';
import { requestNotificationPermission, scheduleReminder, cancelReminder } from '../services/notifications';
import { usePro } from '../context/ProContext';

interface HomeProps {
  pet: Pet;
  pets: Pet[];
  activePetId: string | null;
  onSwitchPet: (id: string) => void;
  onAddPet: () => void;
  onNavigate: (view: ViewState) => void;
  onPanic: () => void;
}

// ── Waveform visual (playing indicator) ──────────────────────────────────────
const MiniWave: React.FC<{ color?: string }> = ({ color = '#5B8A72' }) => (
  <div className="flex items-end gap-0.5" style={{ height: 16 }}>
    {[0.3, 0.65, 1, 0.5, 0.8].map((h, i) => (
      <div
        key={i}
        className="wave-bar w-1 rounded-full"
        style={{
          height: 16 * h,
          background: color,
          animationDelay: `${i * 0.14}s`,
        }}
      />
    ))}
  </div>
);

// ── Mood chart bar ────────────────────────────────────────────────────────────
const ChartBar: React.FC<{ mood: number | null; label: string; isToday: boolean }> = ({ mood, label, isToday }) => (
  <div className="flex flex-col items-center gap-1.5 flex-1">
    <div className="relative w-full flex items-end justify-center" style={{ height: 36 }}>
      {mood && (
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: `${mood * 20}%` }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
          className="w-full rounded-full"
          style={{
            background: isToday
              ? 'linear-gradient(180deg, #5B8A72, #3D5F4D)'
              : 'linear-gradient(180deg, #A8C8B8, #7BA38C)',
            maxHeight: 36,
            minHeight: 4,
          }}
        />
      )}
      {!mood && (
        <div className="w-full rounded-full" style={{ height: 4, background: 'rgba(0,0,0,0.06)' }} />
      )}
    </div>
    <span className="text-[9px] font-semibold" style={{ color: isToday ? '#5B8A72' : '#9AA5B8' }}>
      {label}
    </span>
  </div>
);

// ── Section entrance animation ────────────────────────────────────────────────
const Section: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({
  children, delay = 0, className = '',
}) => (
  <motion.div
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay }}
    className={className}
  >
    {children}
  </motion.div>
);

// ─────────────────────────────────────────────────────────────────────────────

export const Home: React.FC<HomeProps> = ({ pet, pets, activePetId, onSwitchPet, onAddPet, onNavigate }) => {
  const { isPro, openPaywall } = usePro();
  const today = new Date().toISOString().split('T')[0];

  const { moodLogs, saveMood } = useMoodLogs();
  const { items: schedule, addItem: addScheduleItem, removeItem: removeScheduleItem } = useSchedule(activePetId);
  const { reminders, saveReminder, deleteReminder, toggleReminder } = useReminders(activePetId);
  const { value: trainingProgress } = useSetting<Record<string, number>>('training_progress', {});

  const todayLog = moodLogs.find(l => l.date === today);
  const [mood, setMood] = useState<number | null>(null);
  const currentMood = mood ?? todayLog?.mood ?? null;

  const chartDays = useMemo(() =>
    Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = d.toISOString().split('T')[0];
      return {
        key,
        dayLabel: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
        isToday: key === today,
        log: moodLogs.find(l => l.date === key),
      };
    }),
    [moodLogs, today]
  );

  const inProgressProgram = MOCK_PROGRAMS.find(p => {
    const idx = trainingProgress[p.id];
    return idx !== undefined && idx > 0 && idx < p.steps.length;
  });

  const handleMoodSelect = (value: number) => {
    if (navigator.vibrate) navigator.vibrate(50);
    setMood(value);
    saveMood({ date: today, mood: value as 1 | 2 | 3 | 4 | 5 });
  };

  const [showAddSchedule, setShowAddSchedule] = useState(false);
  const [newTime, setNewTime] = useState('09:00');
  const [newLabel, setNewLabel] = useState('');
  const [newIcon, setNewIcon] = useState<ScheduleItem['icon']>('training');
  const [newReminderEnabled, setNewReminderEnabled] = useState(false);
  const [newReminderDays, setNewReminderDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);

  const resetAddForm = () => {
    setNewLabel('');
    setNewTime('09:00');
    setNewIcon('training');
    setNewReminderEnabled(false);
    setNewReminderDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  };

  const handleAddScheduleItem = () => {
    if (!newLabel.trim()) return;
    const id = Math.random().toString(36).substring(2, 11);
    const item: ScheduleItem = {
      id,
      time: newTime,
      label: newLabel,
      icon: newIcon,
      petId: activePetId ?? undefined,
    };
    addScheduleItem(item);

    // Only create a reminder if the user explicitly enabled it
    if (newReminderEnabled && newReminderDays.length > 0) {
      const r = {
        id,               // Same ID so deleting the item can cancel the reminder
        title: newLabel,
        time: newTime,
        days: newReminderDays,
        enabled: true,
        petId: activePetId ?? undefined,
      };
      saveReminder(r);
      scheduleReminder(r);
    }

    setShowAddSchedule(false);
    resetAddForm();
  };

  const handleRemoveScheduleItem = (id: string) => {
    removeScheduleItem(id);
    // Cancel any linked reminder (same ID) and remove from store
    cancelReminder(id);
    deleteReminder(id);
  };

  const scheduleIconMap: Record<ScheduleItem['icon'], { gradient: string; shadow: string; Icon: React.ElementType }> = {
    training: { gradient: 'linear-gradient(135deg, #F59E0B, #D97706)', shadow: 'rgba(245,158,11,0.35)', Icon: BookOpen },
    sound:    { gradient: 'linear-gradient(135deg, #3B82F6, #2563EB)', shadow: 'rgba(59,130,246,0.35)', Icon: Music },
    walk:     { gradient: 'linear-gradient(135deg, #10B981, #059669)', shadow: 'rgba(16,185,129,0.35)', Icon: Footprints },
    vet:      { gradient: 'linear-gradient(135deg, #EF4444, #DC2626)', shadow: 'rgba(239,68,68,0.35)', Icon: Stethoscope },
    feeding:  { gradient: 'linear-gradient(135deg, #8B5CF6, #7C3AED)', shadow: 'rgba(139,92,246,0.35)', Icon: UtensilsCrossed },
  };

  const formatTime = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return `${h % 12 || 12}:${m.toString().padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  };

  useEffect(() => { requestNotificationPermission(); }, []);

  const [showReminders, setShowReminders] = useState(false);
  const [showAddReminder, setShowAddReminder] = useState(false);
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderTime, setReminderTime] = useState('09:00');
  const [reminderDays, setReminderDays] = useState<string[]>(['Mon', 'Wed', 'Fri']);
  const allDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const addReminder = () => {
    if (!reminderTitle.trim()) return;
    const r = {
      id: Math.random().toString(36).substring(2, 11),
      title: reminderTitle,
      time: reminderTime,
      days: reminderDays,
      enabled: true,
      petId: activePetId ?? undefined,
    };
    saveReminder(r);
    scheduleReminder(r);
    setShowAddReminder(false);
    setReminderTitle('');
    setReminderTime('09:00');
    setReminderDays(['Mon', 'Wed', 'Fri']);
  };

  const breedTips = pet.breed ? (BREED_TIPS[pet.breed] ?? []) : [];
  const breedTip = breedTips.length > 0 ? breedTips[Math.floor(Date.now() / 86400000) % breedTips.length] : null;
  const communityTip = COMMUNITY_TIPS[Math.floor(Date.now() / 86400000 + 3) % COMMUNITY_TIPS.length];
  const dailyTip = DAILY_TIPS[Math.floor(Date.now() / 86400000) % DAILY_TIPS.length];

  const moodEmojis = ['😰', '😕', '😐', '🙂', '😊'];
  const moodLabels = ['Anxious', 'Unsettled', 'Neutral', 'Good', 'Calm'];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const isImage = (url?: string) => url && (url.startsWith('http') || url.startsWith('data:'));

  return (
    <div className="pb-28">
      {/* ── Sticky Glass Header ─────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-30 glass px-5 py-3.5 flex justify-between items-center"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.6)', borderLeft: 'none', borderRight: 'none', borderTop: 'none' }}
      >
        <div className="flex items-center gap-3">
          {/* Pet avatar */}
          <motion.div
            className="relative"
            whileTap={{ scale: 0.95 }}
          >
            <div
              className="w-11 h-11 rounded-full overflow-hidden flex items-center justify-center text-lg"
              style={{
                background: 'linear-gradient(135deg, #E8F5EE, #C8EDD8)',
                boxShadow: '0 0 0 2.5px #5B8A72, 0 0 0 4.5px rgba(91,138,114,0.2)',
              }}
            >
              {isImage(pet.photoUrl)
                ? <img src={pet.photoUrl} alt={pet.name} className="w-full h-full object-cover" />
                : <span>{pet.photoUrl || (pet.type === 'cat' ? '🐱' : '🐶')}</span>
              }
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-green-400 border-2 border-white" />
          </motion.div>

          <div>
            <p className="text-xs text-neutral-subtext font-medium">{greeting}</p>
            <h1 className="text-base font-extrabold text-neutral-text leading-tight">{pet.name}</h1>
            <PetSwitcher pets={pets} activePetId={activePetId} onSwitch={onSwitchPet} onAdd={isPro ? onAddPet : openPaywall} isPro={isPro} />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Log shortcut */}
          <motion.button
            onClick={() => onNavigate('LOG')}
            className="relative w-10 h-10 rounded-2xl flex items-center justify-center clay-sm"
            whileTap={{ scale: 0.93 }}
          >
            <ClipboardList size={20} color="#7BA3A8" strokeWidth={2} />
          </motion.button>

          {/* Reminders bell */}
          <motion.button
            onClick={() => setShowReminders(true)}
            className="relative w-10 h-10 rounded-2xl flex items-center justify-center clay-sm"
            whileTap={{ scale: 0.93 }}
          >
            <Bell size={20} color="#5B8A72" strokeWidth={2} />
            {reminders.some(r => r.enabled) && (
              <span
                className="absolute top-2 right-2 w-2 h-2 rounded-full border-2 border-white"
                style={{ background: '#E74C3C' }}
              />
            )}
          </motion.button>
        </div>
      </header>

      {/* Reminders Panel */}
      <BottomSheet open={showReminders} onClose={() => { setShowReminders(false); setShowAddReminder(false); }}>
        <div className="px-6 pb-3 flex justify-between items-center flex-shrink-0">
          <h2 className="text-xl font-bold text-neutral-text">Reminders</h2>
          <button onClick={() => setShowReminders(false)} className="text-neutral-400 hover:text-neutral-text"><X size={20} /></button>
        </div>
        <div className="px-6 pb-4 overflow-y-auto flex-1">
          {reminders.length === 0 ? (
            <p className="text-sm text-neutral-subtext text-center py-8">No reminders yet. Add one to stay on track!</p>
          ) : (
            <div className="space-y-3">
              {reminders.map(r => (
                <div
                  key={r.id}
                  className={`p-4 rounded-2xl flex items-center gap-3 ${r.enabled ? '' : 'opacity-50'}`}
                  style={{
                    background: r.enabled ? 'rgba(91,138,114,0.07)' : 'rgba(0,0,0,0.03)',
                    border: `1.5px solid ${r.enabled ? 'rgba(91,138,114,0.25)' : 'rgba(0,0,0,0.08)'}`,
                  }}
                >
                  <div className="flex-1">
                    <h4 className="font-bold text-sm text-neutral-text">{r.title}</h4>
                    <p className="text-xs text-neutral-subtext">{formatTime(r.time)} · {r.days.join(', ')}</p>
                  </div>
                  <button
                    onClick={() => { toggleReminder(r.id); if (r.enabled) cancelReminder(r.id); else scheduleReminder({ ...r, enabled: true }); }}
                    className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0"
                    style={{ background: r.enabled ? '#5B8A72' : '#D1D5DB' }}
                  >
                    <motion.div
                      className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                      animate={{ left: r.enabled ? 'calc(100% - 20px)' : '4px' }}
                      transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                    />
                  </button>
                  <button onClick={() => { cancelReminder(r.id); deleteReminder(r.id); }} className="text-neutral-400 hover:text-red-500 p-1">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        {!showAddReminder ? (
          <div className="px-6 pt-3 pb-8 border-t border-neutral-100 flex-shrink-0">
            <Button fullWidth onClick={() => setShowAddReminder(true)} className="flex items-center justify-center gap-2">
              <Plus size={16} /> Add Reminder
            </Button>
          </div>
        ) : (
          <div className="px-6 pt-3 pb-8 border-t border-neutral-100 space-y-3 flex-shrink-0">
            <input type="text" value={reminderTitle} onChange={e => setReminderTitle(e.target.value)} placeholder="e.g. Training Session" className="w-full px-4 py-3 rounded-2xl border border-neutral-200 bg-white text-gray-900 focus:border-primary outline-none text-sm" />
            <input type="time" value={reminderTime} onChange={e => setReminderTime(e.target.value)} className="w-full px-4 py-3 rounded-2xl border border-neutral-200 bg-white text-gray-900 focus:border-primary outline-none text-sm" />
            <div className="flex gap-1">
              {allDays.map(d => (
                <button
                  key={d}
                  onClick={() => setReminderDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])}
                  className="flex-1 py-2 rounded-xl text-xs font-bold transition-all"
                  style={{ background: reminderDays.includes(d) ? '#5B8A72' : '#F3F4F6', color: reminderDays.includes(d) ? '#fff' : '#9CA3AF' }}
                >
                  {d.charAt(0)}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <Button variant="ghost" fullWidth onClick={() => setShowAddReminder(false)}>Cancel</Button>
              <Button fullWidth onClick={addReminder} disabled={!reminderTitle.trim()}>Save</Button>
            </div>
          </div>
        )}
      </BottomSheet>

      <div className="px-5 pt-5 space-y-5">

        {/* ── Hero Card ─────────────────────────────────────────────────── */}
        <Section delay={0.05}>
          <div
            className="relative rounded-3xl overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #2D4A3C 0%, #4A7860 45%, #6B9EA0 100%)',
              boxShadow: '0 24px 64px rgba(45,74,60,0.32), 0 4px 16px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.15)',
              minHeight: 168,
            }}
          >
            {/* Radial glow */}
            <div className="absolute top-0 right-0 w-48 h-48 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(123,163,168,0.25) 0%, transparent 70%)', transform: 'translate(30%, -30%)' }} />

            {/* Text */}
            <div className="relative z-10 p-5 pr-0" style={{ maxWidth: '56%' }}>
              {/* Status chip */}
              <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 mb-3"
                style={{ background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.22)' }}>
                <span className="w-1.5 h-1.5 rounded-full bg-green-400" style={{ animation: 'pulse 2s ease-in-out infinite' }} />
                <span className="text-white/90 text-[10px] font-semibold">Plan Active</span>
              </div>

              <h2 className="text-white text-[22px] font-extrabold leading-snug mb-1.5">
                Keep {pet.name}<br />calm today
              </h2>
              <p className="text-white/65 text-xs leading-relaxed mb-4">
                {pet.triggers?.length
                  ? `${pet.triggers.length} trigger${pet.triggers.length > 1 ? 's' : ''} tracked`
                  : 'Personalised plan ready'}
              </p>
              <motion.button
                onClick={() => onNavigate('SOUNDS')}
                whileTap={{ scale: 0.94 }}
                className="inline-flex items-center gap-2 rounded-full text-xs font-bold px-4 py-2.5 text-primary"
                style={{
                  background: '#fff',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                }}
              >
                <Music size={13} /> Play Sounds
              </motion.button>
            </div>

            {/* Illustration */}
            <div className="absolute right-0 bottom-0 w-[170px] pointer-events-none float-anim-slow">
              {pet.type === 'cat'
                ? <CatBanner className="w-full h-auto" />
                : <DogBanner className="w-full h-auto" />
              }
            </div>
          </div>
        </Section>

        {/* ── Mood Tracker ──────────────────────────────────────────────── */}
        <Section delay={0.12}>
          <div className="clay rounded-3xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-extrabold text-neutral-text">How is {pet.name} feeling?</h2>
              {currentMood && (
                <div className="flex items-center gap-1.5">
                  <MiniWave color="#5B8A72" />
                  <span className="text-xs font-semibold" style={{ color: '#5B8A72' }}>{moodLabels[currentMood - 1]}</span>
                </div>
              )}
            </div>

            {/* Emoji row */}
            <div className="flex justify-between px-1 mb-5">
              {moodEmojis.map((emoji, idx) => {
                const isSelected = currentMood === idx + 1;
                return (
                  <motion.button
                    key={idx}
                    onClick={() => handleMoodSelect(idx + 1)}
                    whileTap={{ scale: 0.82 }}
                    animate={{ scale: isSelected ? 1.3 : 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                    className="flex flex-col items-center gap-1"
                  >
                    <span
                      className="text-2xl"
                      style={{ filter: isSelected ? 'none' : 'grayscale(55%) opacity(0.7)' }}
                    >
                      {emoji}
                    </span>
                    {isSelected && (
                      <motion.div
                        layoutId="mood-dot"
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ background: '#5B8A72' }}
                        transition={{ type: 'spring', stiffness: 400 }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* 7-day chart */}
            {moodLogs.length > 1 && (
              <div className="border-t border-neutral-100 pt-4">
                <p className="text-[10px] font-bold text-neutral-subtext uppercase tracking-widest mb-3">Last 7 Days</p>
                <div className="flex items-end gap-1.5">
                  {chartDays.map(({ key, dayLabel, isToday, log }) => (
                    <ChartBar key={key} mood={log?.mood ?? null} label={dayLabel} isToday={isToday} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </Section>

        {/* ── Training Resume CTA ───────────────────────────────────────── */}
        <AnimatePresence>
          {inProgressProgram && (
            <motion.section
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="clay-sm rounded-3xl overflow-hidden"
            >
              <div
                className="p-4 flex items-center gap-3"
                style={{ borderLeft: '4px solid #5B8A72' }}
              >
                <motion.div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #5B8A72, #3D5F4D)', boxShadow: '0 6px 16px rgba(91,138,114,0.4)' }}
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                >
                  <Play size={18} color="#fff" fill="#fff" />
                </motion.div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-extrabold text-neutral-subtext uppercase tracking-wider">Continue Training</p>
                  <h4 className="font-bold text-neutral-text text-sm truncate">{inProgressProgram.title}</h4>
                  <p className="text-xs text-neutral-subtext">
                    Step {(trainingProgress[inProgressProgram.id] ?? 0) + 1} of {inProgressProgram.steps.length}
                  </p>
                </div>
                <motion.button
                  onClick={() => onNavigate('TRAINING')}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #5B8A72, #3D5F4D)', boxShadow: '0 4px 12px rgba(91,138,114,0.35)' }}
                >
                  Resume
                </motion.button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* ── Quick Actions ─────────────────────────────────────────────── */}
        <Section delay={0.18}>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: 'Calming Sounds', sub: '14 soundscapes', view: 'SOUNDS' as ViewState,
                gradient: 'linear-gradient(135deg, #7BA3A8, #4A7A80)',
                glow: 'rgba(123,163,168,0.38)',
                Icon: Music,
              },
              {
                label: 'Training', sub: '10 programs', view: 'TRAINING' as ViewState,
                gradient: 'linear-gradient(135deg, #D4A574, #B0855A)',
                glow: 'rgba(212,165,116,0.38)',
                Icon: Play,
              },
            ].map((item, i) => (
              <motion.button
                key={item.view}
                onClick={() => onNavigate(item.view)}
                whileTap={{ scale: 0.94 }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.22 + i * 0.06 }}
                className="clay rounded-3xl p-5 flex flex-col gap-3 text-left"
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{
                    background: item.gradient,
                    boxShadow: `0 8px 20px ${item.glow}, inset 0 1px 0 rgba(255,255,255,0.28)`,
                  }}
                >
                  <item.Icon size={22} color="#fff" fill={item.view === 'TRAINING' ? '#fff' : 'none'} style={item.view === 'TRAINING' ? { marginLeft: 2 } : {}} />
                </div>
                <div>
                  <p className="font-extrabold text-sm text-neutral-text">{item.label}</p>
                  <p className="text-[11px] text-neutral-subtext mt-0.5">{item.sub}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </Section>

        {/* ── Today's Schedule ──────────────────────────────────────────── */}
        <Section delay={0.24}>
          <div className="flex justify-between items-center mb-3 px-0.5">
            <h2 className="text-base font-extrabold text-neutral-text">Today's Schedule</h2>
            <motion.button
              onClick={() => setShowAddSchedule(true)}
              whileTap={{ scale: 0.93 }}
              className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full"
              style={{ background: 'rgba(91,138,114,0.12)', color: '#5B8A72' }}
            >
              <Plus size={12} /> Add
            </motion.button>
          </div>

          {schedule.length === 0 ? (
            <motion.div
              className="clay-sm rounded-3xl p-6 flex flex-col items-center text-center gap-2"
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowAddSchedule(true)}
            >
              <div className="w-12 h-12 rounded-2xl bg-neutral-100 flex items-center justify-center mb-1">
                <Plus size={22} color="#9CA3AF" />
              </div>
              <p className="text-sm font-semibold text-neutral-subtext">No activities scheduled</p>
              <p className="text-xs text-neutral-subtext">Tap to add your first activity</p>
            </motion.div>
          ) : (
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-5 px-5 hide-scrollbar">
              {schedule.map((item, i) => {
                const { gradient, shadow, Icon } = scheduleIconMap[item.icon];
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05, type: 'spring', stiffness: 200 }}
                    className="clay-sm rounded-2xl p-4 flex flex-col gap-2.5 relative group flex-shrink-0"
                    style={{ minWidth: 130 }}
                  >
                    <button
                      onClick={() => handleRemoveScheduleItem(item.id)}
                      className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={13} color="#9CA3AF" />
                    </button>
                    <span className="text-xs font-bold text-neutral-subtext">{formatTime(item.time)}</span>
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center"
                      style={{ background: gradient, boxShadow: `0 4px 12px ${shadow}` }}
                    >
                      <Icon size={16} color="#fff" />
                    </div>
                    <p className="font-bold text-sm text-neutral-text leading-tight">{item.label}</p>
                  </motion.div>
                );
              })}
            </div>
          )}

          <BottomSheet open={showAddSchedule} onClose={() => { setShowAddSchedule(false); resetAddForm(); }}>
            {/* Header */}
            <div className="px-6 pb-2 flex-shrink-0">
              <h3 className="text-xl font-bold text-neutral-text">Add Activity</h3>
              <p className="text-xs text-neutral-subtext mt-0.5">Schedule a recurring activity for {pet.name}</p>
            </div>

            {/* Scrollable body */}
            <div className="px-6 py-3 overflow-y-auto flex-1 min-h-0 space-y-4">
              {/* Time + Name row */}
              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <label className="block text-xs font-bold text-neutral-subtext mb-1.5 uppercase tracking-wide">Time</label>
                  <input type="time" value={newTime} onChange={e => setNewTime(e.target.value)}
                    className="px-3 py-3 rounded-2xl border border-neutral-200 bg-white text-gray-900 focus:border-primary outline-none text-sm w-[130px]" />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-neutral-subtext mb-1.5 uppercase tracking-wide">Name</label>
                  <input type="text" value={newLabel} onChange={e => setNewLabel(e.target.value)}
                    placeholder="e.g. Morning Walk"
                    className="w-full px-3 py-3 rounded-2xl border border-neutral-200 bg-white text-gray-900 focus:border-primary outline-none text-sm" />
                </div>
              </div>

              {/* Type selector */}
              <div>
                <label className="block text-xs font-bold text-neutral-subtext mb-2 uppercase tracking-wide">Activity Type</label>
                <div className="flex gap-2">
                  {(Object.keys(scheduleIconMap) as ScheduleItem['icon'][]).map(key => {
                    const { gradient, Icon } = scheduleIconMap[key];
                    const active = newIcon === key;
                    return (
                      <motion.button
                        key={key}
                        onClick={() => setNewIcon(key)}
                        whileTap={{ scale: 0.93 }}
                        className="flex-1 p-2.5 rounded-2xl flex flex-col items-center gap-1.5 border-2 transition-all"
                        style={{ borderColor: active ? '#5B8A72' : '#E5E7EB', background: active ? 'rgba(91,138,114,0.06)' : '#FAFAFA' }}
                      >
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: gradient }}>
                          <Icon size={14} color="#fff" />
                        </div>
                        <span className="text-[9px] font-semibold capitalize text-neutral-subtext">{key}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Recurring Reminder toggle */}
              <div
                className="rounded-2xl p-4"
                style={{ background: newReminderEnabled ? 'rgba(91,138,114,0.07)' : 'rgba(0,0,0,0.03)', border: `1.5px solid ${newReminderEnabled ? 'rgba(91,138,114,0.25)' : '#E5E7EB'}` }}
              >
                <div className="flex items-center justify-between mb-0">
                  <div>
                    <p className="text-sm font-bold text-neutral-text flex items-center gap-1.5">
                      <Bell size={14} color={newReminderEnabled ? '#5B8A72' : '#9CA3AF'} />
                      Recurring Reminder
                    </p>
                    <p className="text-[11px] text-neutral-subtext mt-0.5">
                      Notify me at {(() => { const [h,m] = newTime.split(':').map(Number); return `${h%12||12}:${m.toString().padStart(2,'0')} ${h>=12?'PM':'AM'}`; })()}
                    </p>
                  </div>
                  <button
                    onClick={() => setNewReminderEnabled(v => !v)}
                    className="relative w-12 h-6 rounded-full transition-colors flex-shrink-0"
                    style={{ background: newReminderEnabled ? '#5B8A72' : '#D1D5DB' }}
                  >
                    <motion.div
                      className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                      animate={{ left: newReminderEnabled ? 'calc(100% - 20px)' : '4px' }}
                      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    />
                  </button>
                </div>

                <AnimatePresence>
                  {newReminderEnabled && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <p className="text-[11px] font-bold text-neutral-subtext uppercase tracking-wide mb-2">Repeat on</p>
                      <div className="flex gap-1.5">
                        {allDays.map(d => (
                          <button
                            key={d}
                            onClick={() => setNewReminderDays(prev =>
                              prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]
                            )}
                            className="flex-1 py-2 rounded-xl text-xs font-bold transition-all"
                            style={{
                              background: newReminderDays.includes(d) ? '#5B8A72' : '#F3F4F6',
                              color: newReminderDays.includes(d) ? '#fff' : '#9CA3AF',
                            }}
                          >
                            {d.charAt(0)}
                          </button>
                        ))}
                      </div>
                      {newReminderDays.length === 0 && (
                        <p className="text-[11px] text-red-400 font-medium mt-1.5">Select at least one day</p>
                      )}
                      <div className="flex gap-2 mt-2.5">
                        <button
                          onClick={() => setNewReminderDays(allDays)}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-lg"
                          style={{ background: 'rgba(91,138,114,0.12)', color: '#5B8A72' }}
                        >
                          Every day
                        </button>
                        <button
                          onClick={() => setNewReminderDays(['Mon','Tue','Wed','Thu','Fri'])}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-lg"
                          style={{ background: 'rgba(91,138,114,0.12)', color: '#5B8A72' }}
                        >
                          Weekdays
                        </button>
                        <button
                          onClick={() => setNewReminderDays(['Sat','Sun'])}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-lg"
                          style={{ background: 'rgba(91,138,114,0.12)', color: '#5B8A72' }}
                        >
                          Weekends
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 pt-4 pb-8 flex-shrink-0 border-t border-neutral-100 bg-white">
              <div className="flex gap-3">
                <Button variant="ghost" fullWidth onClick={() => { setShowAddSchedule(false); resetAddForm(); }}>Cancel</Button>
                <Button
                  fullWidth
                  onClick={handleAddScheduleItem}
                  disabled={!newLabel.trim() || (newReminderEnabled && newReminderDays.length === 0)}
                >
                  Add Activity
                </Button>
              </div>
            </div>
          </BottomSheet>
        </Section>

        {/* ── Tip of the Day ────────────────────────────────────────────── */}
        <Section delay={0.28}>
          <div
            className="rounded-3xl p-5 relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgba(212,165,116,0.12) 0%, rgba(212,165,116,0.06) 100%)',
              border: '1.5px solid rgba(212,165,116,0.25)',
            }}
          >
            <div className="relative z-10">
              <div className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 mb-3"
                style={{ background: '#D4A574', }}>
                <Sparkles size={10} color="#fff" />
                <span className="text-[10px] font-bold text-white uppercase tracking-wide">Tip of the Day</span>
              </div>
              <p className="text-sm text-neutral-text font-medium leading-relaxed">{dailyTip}</p>
            </div>
            <div className="absolute -bottom-4 -right-4 opacity-10">
              <Music size={80} color="#D4A574" />
            </div>
          </div>
        </Section>

        {/* ── Breed-Specific Tip ────────────────────────────────────────── */}
        {breedTip && (
          <Section delay={0.3}>
            <div
              className="rounded-3xl p-5 flex gap-3"
              style={{
                background: 'linear-gradient(135deg, rgba(91,138,114,0.10) 0%, rgba(91,138,114,0.05) 100%)',
                border: '1.5px solid rgba(91,138,114,0.18)',
              }}
            >
              <div
                className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: 'linear-gradient(135deg, #5B8A72, #3D5F4D)', boxShadow: '0 4px 12px rgba(91,138,114,0.3)' }}
              >
                <Sparkles size={15} color="#fff" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider mb-1" style={{ color: '#5B8A72' }}>
                  {pet.breed} Tip
                </p>
                <p className="text-sm text-neutral-text leading-relaxed">{breedTip}</p>
              </div>
            </div>
          </Section>
        )}

        {/* ── Community Tip ─────────────────────────────────────────────── */}
        <Section delay={0.32}>
          <div
            className="rounded-3xl p-5 flex gap-3"
            style={{
              background: 'linear-gradient(135deg, rgba(123,163,168,0.10) 0%, rgba(123,163,168,0.05) 100%)',
              border: '1.5px solid rgba(123,163,168,0.20)',
            }}
          >
            <div
              className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 mt-0.5 text-lg"
              style={{ background: 'linear-gradient(135deg, #7BA3A8, #5A7A7E)', boxShadow: '0 4px 12px rgba(123,163,168,0.3)' }}
            >
              💬
            </div>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider mb-1" style={{ color: '#7BA3A8' }}>
                From the Community
              </p>
              <p className="text-sm text-neutral-text leading-relaxed italic">{communityTip}</p>
            </div>
          </div>
        </Section>

      </div>
    </div>
  );
};
