import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pet, ViewState } from '../types';
import { Button } from '../components/ui/Button';
import { Camera, Save, Check, Trash2, Shield, BookOpen, Crown, Star, Moon, Sun, FileText, Info, RotateCcw, Loader2, MessageCircle, Heart, Volume2, Music2, AlertCircle } from 'lucide-react';
import { TRIGGERS, MOCK_SOUNDS } from '../constants';
import { usePro } from '../context/ProContext';
import { useDarkMode } from '../hooks/useDarkMode';
import { restorePurchases } from '../services/purchases';
import { useSetting } from '../services/db';
import { isGeneratedNoise } from '../services/audioEngine';

interface ProfileProps {
  pet: Pet;
  onUpdatePet: (pet: Pet) => void;
  onResetPet: () => void;
  onNavigate: (view: ViewState) => void;
}

const AVATARS = [
  '🐶', '🐱', '🐕', '🐈', '🐩', '🐾', '🐺', '🦊', '🦁', '🐯'
];

// ─── Trigger emoji map ────────────────────────────────────────────────────────
const TRIGGER_EMOJI: Record<string, string> = {
  'Fireworks':           '🎆',
  'Thunderstorms':       '⛈️',
  'Separation':          '💔',
  'Strangers':           '👥',
  'Car Rides':           '🚗',
  'Vet Visits':          '🏥',
  'Loud Noises':         '📢',
  'Other Construction':  '🏗️',
  'Resource Guarding':   '🦴',
  'Multi-Pet Conflict':  '🐾',
  'Confinement/Crate':   '🔒',
  'Grooming/Handling':   '✂️',
};

// ─── Animated Dark Mode Toggle ────────────────────────────────────────────────
const DarkModeToggle: React.FC<{ isDark: boolean; onToggle: () => void }> = ({ isDark, onToggle }) => (
  <button
    onClick={onToggle}
    className="flex items-center justify-between w-full"
    aria-label="Toggle dark mode"
  >
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-xl flex items-center justify-center"
        style={{ background: isDark ? 'linear-gradient(135deg,#3F51B5,#7986CB)' : 'linear-gradient(135deg,#F39C12,#F7C948)' }}>
        {isDark
          ? <Moon size={16} className="text-white" />
          : <Sun size={16} className="text-white" />}
      </div>
      <span className="text-sm font-semibold text-neutral-text">{isDark ? 'Dark Mode' : 'Light Mode'}</span>
    </div>

    {/* Toggle pill with animated sun/moon thumb */}
    <div
      className="relative w-14 h-7 rounded-full transition-colors duration-300 flex-shrink-0"
      style={{ background: isDark ? 'linear-gradient(135deg,#3F51B5,#7986CB)' : 'linear-gradient(135deg,#F39C12,#F7C948)' }}
    >
      <motion.div
        className="absolute top-1 w-5 h-5 rounded-full bg-white shadow-md flex items-center justify-center"
        animate={{ x: isDark ? 30 : 2 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      >
        {isDark
          ? <Moon size={10} className="text-indigo-600" />
          : <Sun size={10} className="text-amber-500" />}
      </motion.div>
    </div>
  </button>
);

// ─── Section card wrapper ──────────────────────────────────────────────────────
const SectionCard: React.FC<{ children: React.ReactNode; className?: string; clay?: boolean }> = ({ children, className = '', clay }) => (
  <div className={`${clay ? 'clay' : 'glass'} rounded-3xl p-5 ${className}`}>
    {children}
  </div>
);

const SectionLabel: React.FC<{ emoji: string; label: string }> = ({ emoji, label }) => (
  <div className="flex items-center gap-2 mb-4">
    <span className="text-lg">{emoji}</span>
    <h2 className="text-sm font-bold text-neutral-text">{label}</h2>
  </div>
);

const StyledInput: React.FC<{
  label: string; emoji: string; value: string | number;
  type?: string; min?: string; max?: string;
  onChange: (v: string) => void;
}> = ({ label, emoji, value, type = 'text', min, max, onChange }) => (
  <div>
    <label className="flex items-center gap-1.5 text-xs font-semibold text-neutral-subtext mb-1.5">
      <span>{emoji}</span> {label}
    </label>
    <input
      type={type} value={value} min={min} max={max}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-4 py-3 rounded-2xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-white/5 text-neutral-text focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm font-medium"
    />
  </div>
);

const SOS_TECHNIQUE_LABELS: Record<string, string> = {
  'breathing-444': '4-4-4 Box',
  'breathing-478': '4-7-8 Calm',
  'checklist':     'Checklist',
  'ttouch':        'TTouch',
};

const PANIC_SOUNDS_LIST = MOCK_SOUNDS.filter(s =>
  !isGeneratedNoise(s.url) && (s.category === 'Nature' || s.category === 'Classical')
);

const SosSettingsCard: React.FC = () => {
  const { value: technique, save: saveTechnique } = useSetting<string>('sos_default_technique', 'breathing-444');
  const { value: soundId,   save: saveSoundId   } = useSetting<string>('sos_default_sound',     PANIC_SOUNDS_LIST[0]?.id ?? '');
  const { value: volume,    save: saveVolume     } = useSetting<number>('sos_default_volume',    70);

  const [localTech,   setLocalTech]   = React.useState(technique ?? 'breathing-444');
  const [localSound,  setLocalSound]  = React.useState(soundId   ?? (PANIC_SOUNDS_LIST[0]?.id ?? ''));
  const [localVolume, setLocalVolume] = React.useState(volume     ?? 70);
  const [saved, setSaved] = React.useState(false);

  // Sync once loaded from IndexedDB
  React.useEffect(() => { if (technique) setLocalTech(technique); }, [technique]);
  React.useEffect(() => { if (soundId)   setLocalSound(soundId);  }, [soundId]);
  React.useEffect(() => { if (volume)    setLocalVolume(volume);   }, [volume]);

  const handleSave = () => {
    saveTechnique(localTech);
    saveSoundId(localSound);
    saveVolume(localVolume);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const currentSound = PANIC_SOUNDS_LIST.find(s => s.id === localSound) || PANIC_SOUNDS_LIST[0];

  return (
    <SectionCard>
      <SectionLabel emoji="🆘" label="SOS Default Settings" />
      <div className="space-y-4">
        {/* Technique */}
        <div>
          <p className="text-[10px] font-bold text-neutral-subtext uppercase tracking-wider mb-2">Breathing Technique</p>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(SOS_TECHNIQUE_LABELS).map(([id, label]) => (
              <motion.button
                key={id}
                onClick={() => setLocalTech(id)}
                whileTap={{ scale: 0.92 }}
                className="px-3 py-1.5 rounded-full text-xs font-bold transition-all"
                style={localTech === id
                  ? { background: 'linear-gradient(135deg,#C0392B,#E74C3C)', color: 'white' }
                  : { background: 'rgba(0,0,0,0.06)', color: '#666' }
                }
              >
                {label}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Sound */}
        <div>
          <p className="text-[10px] font-bold text-neutral-subtext uppercase tracking-wider mb-2">Default Sound</p>
          <div className="flex flex-wrap gap-1.5">
            {PANIC_SOUNDS_LIST.map(s => (
              <motion.button
                key={s.id}
                onClick={() => setLocalSound(s.id)}
                whileTap={{ scale: 0.92 }}
                className="px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 transition-all"
                style={localSound === s.id
                  ? { background: 'linear-gradient(135deg,#5B8A72,#7BA3A8)', color: 'white' }
                  : { background: 'rgba(0,0,0,0.06)', color: '#666' }
                }
              >
                {localSound === s.id && <Check size={10} />}
                <Music2 size={10} />
                {s.title}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Volume */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-bold text-neutral-subtext uppercase tracking-wider">Volume</p>
            <span className="text-xs font-bold text-neutral-text">{localVolume}%</span>
          </div>
          <div className="flex items-center gap-2">
            <Volume2 size={14} className="text-neutral-subtext flex-shrink-0" />
            <div className="relative flex-1 h-1.5 rounded-full bg-neutral-200 dark:bg-white/10">
              <div className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${localVolume}%` }} />
              <input
                type="range" min="0" max="100" value={localVolume}
                onChange={e => setLocalVolume(Number(e.target.value))}
                className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
              />
            </div>
          </div>
        </div>

        {/* Save */}
        <motion.button
          onClick={handleSave}
          whileTap={{ scale: 0.97 }}
          className="w-full py-2.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all"
          style={saved
            ? { background: 'linear-gradient(135deg,#27AE60,#52C96B)', color: 'white' }
            : { background: 'linear-gradient(135deg,#C0392B,#E74C3C)', color: 'white' }
          }
        >
          {saved ? <><Check size={15} /> Saved!</> : 'Save SOS Defaults'}
        </motion.button>
      </div>
    </SectionCard>
  );
};

export const Profile: React.FC<ProfileProps> = ({ pet, onUpdatePet, onResetPet, onNavigate }) => {
  const { isPro, openPaywall, refreshPro } = usePro();
  const { isDark, toggle: toggleDark } = useDarkMode();
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [name, setName] = useState(pet.name);
  const [breed, setBreed] = useState(pet.breed);
  const [age, setAge] = useState(pet.age);
  const [photoUrl, setPhotoUrl] = useState(pet.photoUrl || '');
  const [triggers, setTriggers] = useState<string[]>(pet.triggers || []);
  const [showSaved, setShowSaved] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [restoreMsg, setRestoreMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleRestore = async () => {
    setRestoring(true);
    setRestoreMsg('');
    const isProResult = await restorePurchases();
    if (isProResult) {
      await refreshPro();
      setRestoreMsg('Pro access restored!');
    } else {
      setRestoreMsg('No active subscription found for this account.');
    }
    setRestoring(false);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new Image();
      img.onload = () => {
        const MAX = 400;
        const scale = Math.min(1, MAX / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) { setPhotoUrl(reader.result as string); return; }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setPhotoUrl(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const toggleTrigger = (trigger: string) => {
    setTriggers(prev =>
      prev.includes(trigger) ? prev.filter(t => t !== trigger) : [...prev, trigger]
    );
  };

  const handleSave = () => {
    onUpdatePet({ ...pet, name, breed, age, photoUrl, triggers });
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
  };

  const isImage = (url: string) => url.startsWith('data:') || url.startsWith('http');

  const sectionVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.4, ease: 'easeOut' } }),
  };

  return (
    <div className="pt-0 h-full flex flex-col">
      {/* ── Scrollable content ──────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto hide-scrollbar px-4 pb-4">

        {/* ── Hero Card ──────────────────────────────────────────────────── */}
        <motion.div
          custom={0} variants={sectionVariants} initial="hidden" animate="visible"
          className="clay rounded-3xl p-6 mb-4 mt-4 relative overflow-hidden"
        >
          {/* Decorative gradient backdrop */}
          <div className="absolute inset-0 rounded-3xl opacity-10 pointer-events-none"
            style={{ background: 'linear-gradient(135deg,#5B8A72,#7BA3A8,#D4A574)' }} />

          {/* Floating paw decoration */}
          <motion.div
            animate={{ y: [0, -6, 0], rotate: [0, 8, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-4 right-6 text-3xl opacity-20 pointer-events-none select-none"
          >🐾</motion.div>
          <motion.div
            animate={{ y: [0, 5, 0], rotate: [0, -5, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="absolute bottom-4 right-16 text-xl opacity-10 pointer-events-none select-none"
          >❤️</motion.div>

          <div className="flex items-center gap-5">
            {/* Avatar */}
            <div className="relative group flex-shrink-0">
              <div className="w-24 h-24 rounded-3xl overflow-hidden flex items-center justify-center text-5xl shadow-xl"
                style={{ background: 'linear-gradient(135deg,#5B8A72,#7BA3A8)' }}>
                {isImage(photoUrl) ? (
                  <img src={photoUrl} alt="Pet" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-5xl">{photoUrl || (pet.type === 'cat' ? '🐱' : '🐶')}</span>
                )}
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary text-white rounded-2xl flex items-center justify-center shadow-lg"
              >
                <Camera size={14} />
              </motion.button>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            </div>

            {/* Pet info */}
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-bold text-neutral-text leading-tight truncate">{name || 'Your Pet'}</h2>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {breed && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary">{breed}</span>
                )}
                {age > 0 && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-secondary/15 text-secondary">
                    {age >= 12 ? `${Math.floor(age / 12)}y ${age % 12 > 0 ? `${age % 12}m` : ''}` : `${age}mo`}
                  </span>
                )}
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-accent/20 text-accent capitalize">{pet.type}</span>
              </div>
            </div>
          </div>

          {/* Avatar picker row */}
          <div className="mt-4">
            <p className="text-[10px] font-bold text-neutral-subtext uppercase tracking-wider mb-2">Or choose avatar</p>
            <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
              {AVATARS.map(avatar => (
                <motion.button
                  key={avatar}
                  onClick={() => setPhotoUrl(avatar)}
                  whileTap={{ scale: 0.9 }}
                  className={`w-12 h-12 flex-shrink-0 rounded-2xl flex items-center justify-center text-2xl transition-all ${
                    photoUrl === avatar
                      ? 'ring-2 ring-primary scale-110 shadow-md'
                      : 'bg-white/50 dark:bg-white/10'
                  }`}
                >
                  {avatar}
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── Pet Details ────────────────────────────────────────────────── */}
        <motion.div custom={1} variants={sectionVariants} initial="hidden" animate="visible" className="mb-4">
          <SectionCard>
            <SectionLabel emoji="📋" label="Pet Details" />
            <div className="space-y-3">
              <StyledInput label="Name" emoji="🏷️" value={name} onChange={setName} />
              <StyledInput label="Breed" emoji="🐾" value={breed} onChange={setBreed} />
              <StyledInput label="Age (months)" emoji="🎂" value={age} type="number" min="1" max="300"
                onChange={(v) => setAge(Number(v) || 0)} />
            </div>
          </SectionCard>
        </motion.div>

        {/* ── Anxiety Triggers ───────────────────────────────────────────── */}
        <motion.div custom={2} variants={sectionVariants} initial="hidden" animate="visible" className="mb-4">
          <SectionCard>
            <SectionLabel emoji="⚡" label="Anxiety Triggers" />
            <div className="grid grid-cols-2 gap-2">
              {TRIGGERS.map(trigger => {
                const isSelected = triggers.includes(trigger);
                return (
                  <motion.button
                    key={trigger}
                    onClick={() => toggleTrigger(trigger)}
                    whileTap={{ scale: 0.95 }}
                    className={`p-3 rounded-2xl text-left text-xs font-semibold transition-all relative overflow-hidden flex items-center gap-2 ${
                      isSelected
                        ? 'text-white shadow-md'
                        : 'bg-neutral-100 dark:bg-white/5 text-neutral-text border border-neutral-200 dark:border-white/10'
                    }`}
                    style={isSelected ? { background: 'linear-gradient(135deg,#5B8A72,#7BA3A8)' } : {}}
                  >
                    <span className="text-base flex-shrink-0">{TRIGGER_EMOJI[trigger] || '•'}</span>
                    <span className="leading-tight">{trigger}</span>
                    {isSelected && (
                      <Check size={12} className="absolute top-2 right-2 opacity-70" />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </SectionCard>
        </motion.div>

        {/* ── App Settings ───────────────────────────────────────────────── */}
        <motion.div custom={3} variants={sectionVariants} initial="hidden" animate="visible" className="mb-4">
          <SectionCard>
            <SectionLabel emoji="⚙️" label="App Settings" />
            <DarkModeToggle isDark={isDark} onToggle={toggleDark} />
          </SectionCard>
        </motion.div>

        {/* ── SOS Settings ───────────────────────────────────────────────── */}
        <motion.div custom={4} variants={sectionVariants} initial="hidden" animate="visible" className="mb-4">
          <SosSettingsCard />
        </motion.div>

        {/* ── Subscription Card ──────────────────────────────────────────── */}
        <motion.div custom={5} variants={sectionVariants} initial="hidden" animate="visible" className="mb-4">
          {isPro ? (
            <SectionCard clay>
              <div className="flex items-center gap-4 mb-3">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-md flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg,#F39C12,#F7C948)' }}>
                  <Crown size={22} className="text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-neutral-text">Pro Member</span>
                    <Star size={13} className="text-amber-500 fill-amber-500" />
                  </div>
                  <p className="text-xs text-neutral-subtext">All features unlocked</p>
                </div>
              </div>
              <div className="h-px bg-neutral-200 dark:bg-white/10 mb-3" />
              <button
                onClick={() => window.open('https://play.google.com/store/account/subscriptions', '_blank')}
                className="text-xs text-primary font-semibold flex items-center gap-1.5 hover:underline"
              >
                Manage Subscription →
              </button>
            </SectionCard>
          ) : (
            <SectionCard clay>
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-md flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg,#9C9C9C,#BDBDBD)' }}>
                  <Crown size={22} className="text-white" />
                </div>
                <div>
                  <p className="font-bold text-neutral-text">Free Plan</p>
                  <p className="text-xs text-neutral-subtext mt-0.5">3 programs · basic sounds · 30-day log</p>
                </div>
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={openPaywall}
                className="w-full py-3 rounded-2xl text-sm font-bold text-white shadow-md flex items-center justify-center gap-2 mb-2"
                style={{ background: 'linear-gradient(135deg,#D4A574,#E8895A)' }}
              >
                <Crown size={16} /> Upgrade to Pro
              </motion.button>
              <p className="text-center text-[10px] text-neutral-subtext mb-3">7-day free trial · $34.99/yr or $4.99/mo</p>

              <div className="pt-3 border-t border-neutral-200 dark:border-white/10 text-center">
                <button
                  onClick={handleRestore}
                  disabled={restoring}
                  className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors mx-auto"
                >
                  {restoring ? <Loader2 size={12} className="animate-spin" /> : <RotateCcw size={12} />}
                  {restoring ? 'Checking…' : 'Restore Purchases'}
                </button>
                <AnimatePresence>
                  {restoreMsg && (
                    <motion.p
                      initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className={`text-xs mt-1.5 font-semibold ${restoreMsg.startsWith('Pro') ? 'text-green-600' : 'text-red-500'}`}
                    >
                      {restoreMsg}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </SectionCard>
          )}
        </motion.div>

        {/* ── Links & Legal ──────────────────────────────────────────────── */}
        <motion.div custom={6} variants={sectionVariants} initial="hidden" animate="visible" className="mb-4">
          <SectionCard>
            <SectionLabel emoji="📖" label="About & Legal" />
            <div className="space-y-1">
              {[
                { icon: BookOpen, label: 'Medical & Supplement Guide', action: () => onNavigate('GUIDE') },
                { icon: Shield, label: 'Privacy Policy', action: () => onNavigate('PRIVACY') },
                { icon: FileText, label: 'Terms of Service', action: () => onNavigate('TERMS') },
                { icon: MessageCircle, label: 'Send Feedback / Report Bug',
                  action: () => { window.location.href = `mailto:ayazpathan77@gmail.com?subject=PetCalm%20Feedback%20(v${__APP_VERSION__})&body=Hi%20PetCalm%20team%2C%0A%0A`; } },
              ].map(({ icon: Icon, label, action }) => (
                <button key={label} onClick={action}
                  className="flex items-center gap-3 w-full py-2.5 text-sm text-neutral-subtext hover:text-primary transition-colors group"
                >
                  <div className="w-7 h-7 rounded-xl bg-neutral-100 dark:bg-white/10 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                    <Icon size={14} className="text-neutral-subtext group-hover:text-primary transition-colors" />
                  </div>
                  <span className="font-medium">{label}</span>
                  <span className="ml-auto text-neutral-300 dark:text-neutral-600 group-hover:text-primary transition-colors">›</span>
                </button>
              ))}

              <div className="flex items-center justify-between py-2.5 border-t border-neutral-100 dark:border-white/10 mt-1">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Info size={14} className="text-primary" />
                  </div>
                  <span className="text-sm font-medium text-neutral-subtext">PetCalm</span>
                </div>
                <span className="text-xs text-neutral-400 font-mono">v{__APP_VERSION__}</span>
              </div>
            </div>
          </SectionCard>
        </motion.div>

        {/* ── What's New ────────────────────────────────────────────────── */}
        <motion.div custom={7} variants={sectionVariants} initial="hidden" animate="visible" className="mb-4">
          <SectionCard>
            <SectionLabel emoji="✨" label="What's New" />
            <ul className="space-y-2">
              {[
                'Multi-pet support with quick switcher',
                'AI weekly wellness reports (Pro)',
                'PDF vet report export (Pro)',
                'Local notification reminders',
                'Terms of Service + GDPR data deletion',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-neutral-subtext">
                  <span className="text-primary mt-0.5 font-bold">•</span>
                  {item}
                </li>
              ))}
            </ul>
          </SectionCard>
        </motion.div>

        {/* ── Delete / Reset ─────────────────────────────────────────────── */}
        <motion.div custom={8} variants={sectionVariants} initial="hidden" animate="visible" className="mb-6">
          <AnimatePresence mode="wait">
            {!showResetConfirm ? (
              <motion.button
                key="reset-btn"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setShowResetConfirm(true)}
                className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 transition-colors px-1"
              >
                <Trash2 size={15} /> Delete All My Data
              </motion.button>
            ) : (
              <motion.div
                key="reset-confirm"
                initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
                className="glass rounded-3xl p-5 border border-red-200 dark:border-red-800"
              >
                <p className="text-sm text-red-700 dark:text-red-400 font-bold mb-1">Delete all your data?</p>
                <p className="text-xs text-red-500 dark:text-red-400 mb-4 leading-relaxed">
                  This permanently removes all pet profiles, behavior logs, mood history, training progress, schedule items, reminders, and AI-generated reports from this device. This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <Button variant="ghost" fullWidth onClick={() => setShowResetConfirm(false)}>Cancel</Button>
                  <button onClick={onResetPet}
                    className="flex-1 py-2.5 bg-red-500 text-white rounded-2xl font-semibold text-sm hover:bg-red-600 transition-colors">
                    Delete Everything
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* ── Save Button ──────────────────────────────────────────────────── */}
      <div className="px-4 pt-3 pb-5 border-t border-neutral-100 dark:border-white/10 bg-white dark:bg-transparent">
        <motion.button
          onClick={handleSave}
          disabled={showSaved}
          whileTap={{ scale: 0.98 }}
          className="w-full py-4 rounded-2xl text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
          style={{ background: showSaved ? 'linear-gradient(135deg,#27AE60,#52C96B)' : 'linear-gradient(135deg,#D4A574,#E8895A)' }}
        >
          <AnimatePresence mode="wait">
            {showSaved ? (
              <motion.div key="saved" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                className="flex items-center gap-2">
                <Check size={18} /> Saved Successfully!
              </motion.div>
            ) : (
              <motion.div key="save" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                className="flex items-center gap-2">
                <Save size={18} /> Save Changes
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
};
