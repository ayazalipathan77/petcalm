import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MOCK_SOUNDS, TRIGGER_SOUND_MAP } from '../constants';
import { Pet } from '../types';
import { Play, Pause, Heart, Volume1, Sliders, X, Gauge, Timer, AlertCircle, Loader2, Plus, Crown } from 'lucide-react';
import { NoiseGenerator, isGeneratedNoise, getNoiseType } from '../services/audioEngine';
import { useSetting } from '../services/db';
import { usePro } from '../context/ProContext';

// ─── Enhanced SVG Icons ───────────────────────────────────────────────────────
const SOUND_ICONS: Record<string, React.ReactNode> = {
  // Gentle Rain — detailed cloud with varied raindrop lengths
  '1': (
    <svg viewBox="0 0 48 48" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 26 C7 26 4 23 4 19.5 C4 16 6.5 13.5 10 13 C10.5 9 14 6 18 6 C21.5 6 24.5 8 26 11 C27 10.5 28.2 10 29.5 10 C33.5 10 37 13.5 37 17.5 C37 18 37 18.5 36.8 19 C39.5 19.5 42 21.5 42 24.5 C42 27.5 39.5 30 36 30 L11 30 Z" strokeWidth="1.8" />
      <line x1="13" y1="34" x2="11" y2="40" strokeWidth="1.8" />
      <line x1="20" y1="34" x2="18" y2="42" strokeWidth="1.6" />
      <line x1="27" y1="34" x2="25" y2="40" strokeWidth="1.8" />
      <line x1="34" y1="34" x2="32" y2="38" strokeWidth="1.4" opacity="0.7" />
      <line x1="16" y1="38" x2="15" y2="42" strokeWidth="1.2" opacity="0.6" />
    </svg>
  ),
  // Forest Birds — flock in flight with a branch below
  '4': (
    <svg viewBox="0 0 48 48" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
      <path d="M4 18 Q7 13 10 18" />
      <path d="M15 11 Q19 5 23 11" />
      <path d="M28 16 Q32 10 36 16" />
      <path d="M10 24 Q13 20 16 24" />
      <path d="M33 22 Q36 18 39 22" />
      <path d="M6 36 Q14 32 24 35 Q34 38 44 34" strokeWidth="2" />
      <line x1="20" y1="35" x2="20" y2="42" strokeWidth="1.6" />
      <path d="M16 38 Q20 36 24 38" strokeWidth="1.2" opacity="0.6" />
    </svg>
  ),
  // Ocean Waves — three richly textured wave forms
  '7': (
    <svg viewBox="0 0 48 48" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
      <path d="M2 16 Q7 9 12 16 Q17 23 22 16 Q27 9 32 16 Q37 23 42 16 L46 14" />
      <path d="M2 25 Q8 18 14 25 Q20 32 26 25 Q32 18 38 25 Q42 29 46 25" strokeWidth="1.4" opacity="0.7" />
      <path d="M2 34 Q9 28 16 34 Q23 40 30 34 Q37 28 44 34" strokeWidth="1" opacity="0.4" />
      <ellipse cx="8" cy="13" rx="1.5" ry="1" fill="white" stroke="none" opacity="0.5" />
      <ellipse cx="36" cy="12" rx="1" ry="0.8" fill="white" stroke="none" opacity="0.4" />
    </svg>
  ),
  // Creek Water — gentle meandering stream with pebbles
  '8': (
    <svg viewBox="0 0 48 48" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
      <path d="M2 14 C8 10 14 18 20 14 C26 10 32 18 46 14" />
      <path d="M2 23 C10 19 18 29 24 23 C30 17 38 27 46 23" strokeWidth="1.4" opacity="0.7" />
      <path d="M2 32 C12 28 18 36 24 32 C30 28 38 36 46 32" strokeWidth="1" opacity="0.4" />
      <circle cx="12" cy="38" r="2" strokeWidth="1.2" opacity="0.5" />
      <circle cx="24" cy="40" r="1.5" strokeWidth="1.2" opacity="0.4" />
      <circle cx="36" cy="38" r="2" strokeWidth="1.2" opacity="0.5" />
    </svg>
  ),
  // White Noise — spectrum equalizer bars
  '9': (
    <svg viewBox="0 0 48 48" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round">
      <line x1="5"  y1="38" x2="5"  y2="22" />
      <line x1="10" y1="38" x2="10" y2="10" />
      <line x1="15" y1="38" x2="15" y2="26" />
      <line x1="20" y1="38" x2="20" y2="14" />
      <line x1="25" y1="38" x2="25" y2="30" />
      <line x1="30" y1="38" x2="30" y2="12" />
      <line x1="35" y1="38" x2="35" y2="20" />
      <line x1="40" y1="38" x2="40" y2="16" />
      <line x1="45" y1="38" x2="45" y2="28" />
    </svg>
  ),
  // Brown Noise — deep single low-freq wave
  '3': (
    <svg viewBox="0 0 48 48" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round">
      <path d="M2 28 C6 40 12 16 18 28 C24 40 30 16 36 28 C40 36 44 22 46 28" />
      <path d="M2 24 C8 34 16 14 24 24 C32 34 40 14 46 24" strokeWidth="1.2" opacity="0.3" />
    </svg>
  ),
  // Pink Noise — overlapping dual frequency waves
  '10': (
    <svg viewBox="0 0 48 48" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
      <path d="M2 24 C7 16 12 32 17 24 C22 16 27 32 32 24 C37 16 42 32 46 24" />
      <path d="M2 24 C9 8 18 40 24 24 C30 8 39 40 46 24" strokeWidth="1.2" opacity="0.35" />
      <circle cx="2" cy="24" r="1.5" fill="white" stroke="none" opacity="0.6" />
      <circle cx="46" cy="24" r="1.5" fill="white" stroke="none" opacity="0.6" />
    </svg>
  ),
  // Heartbeat — heart silhouette with ECG pulse line
  '11': (
    <svg viewBox="0 0 48 48" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M24 40 L6 22 C2 16 6 8 13 8 C17.5 8 21.5 11.5 23.5 16 L24 18 L24.5 16 C26.5 11.5 30.5 8 35 8 C42 8 46 16 42 22 Z" fill="white" fillOpacity="0.15" />
      <polyline points="1,26 9,26 13,17 18,36 23,21 27,26 30,26 34,19 37,26 47,26" strokeWidth="1.5" />
    </svg>
  ),
  // Slow Piano — grand piano keys suggestion with music notes
  '12': (
    <svg viewBox="0 0 48 48" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="22" width="36" height="20" rx="3" strokeWidth="2" />
      <line x1="14" y1="22" x2="14" y2="34" strokeWidth="1.5" />
      <line x1="22" y1="22" x2="22" y2="34" strokeWidth="1.5" />
      <line x1="30" y1="22" x2="30" y2="34" strokeWidth="1.5" />
      <rect x="10" y="22" width="6" height="13" rx="1" fill="white" fillOpacity="0.6" stroke="none" />
      <rect x="26" y="22" width="6" height="13" rx="1" fill="white" fillOpacity="0.6" stroke="none" />
      <ellipse cx="24" cy="13" rx="3" ry="2" transform="rotate(-12 24 13)" />
      <line x1="27" y1="12" x2="27" y2="4" />
      <ellipse cx="35" cy="10" rx="3" ry="2" transform="rotate(-12 35 10)" />
      <line x1="38" y1="9" x2="38" y2="4" />
      <line x1="27" y1="4" x2="38" y2="4" />
    </svg>
  ),
  // Deep Sleep — crescent moon with stars
  '5': (
    <svg viewBox="0 0 48 48" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
      <path d="M28 8 A16 16 0 1 1 12 34 A12 12 0 0 0 28 8 Z" fill="white" fillOpacity="0.15" strokeWidth="2" />
      <circle cx="40" cy="12" r="1.8" fill="white" stroke="none" />
      <circle cx="44" cy="22" r="1.2" fill="white" stroke="none" />
      <circle cx="38" cy="6"  r="1.2" fill="white" stroke="none" />
      <circle cx="44" cy="8"  r="0.8" fill="white" stroke="none" opacity="0.6" />
      <path d="M38 14 L40 12 L42 14" stroke="white" strokeWidth="1" opacity="0.4" />
    </svg>
  ),
  // Purring — cat silhouette with vibration rings
  '13': (
    <svg viewBox="0 0 48 48" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
      <path d="M18 28 C18 22 21 18 24 18 C27 18 30 22 30 28 C30 33 27.5 36 24 36 C20.5 36 18 33 18 28 Z" fill="white" fillOpacity="0.15" />
      <line x1="18" y1="20" x2="14" y2="14" strokeWidth="1.8" />
      <line x1="30" y1="20" x2="34" y2="14" strokeWidth="1.8" />
      <path d="M12 28 C12 18 17 11 24 11 C31 11 36 18 36 28" strokeWidth="1.2" opacity="0.5" />
      <path d="M6 28 C6 14 14 6 24 6 C34 6 42 14 42 28" strokeWidth="1" opacity="0.25" />
      <line x1="21" y1="28" x2="19" y2="30" strokeWidth="1.2" opacity="0.5" />
      <line x1="27" y1="28" x2="29" y2="30" strokeWidth="1.2" opacity="0.5" />
    </svg>
  ),
  // Binaural Theta — premium headphones with frequency wave
  '14': (
    <svg viewBox="0 0 48 48" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 26 C10 14 16 7 24 7 C32 7 38 14 38 26" strokeWidth="2" />
      <rect x="5"  y="24" width="10" height="14" rx="5" fill="white" fillOpacity="0.15" />
      <rect x="33" y="24" width="10" height="14" rx="5" fill="white" fillOpacity="0.15" />
      <path d="M14 38 L14 41 C14 42 15 43 16 43 L20 43" strokeWidth="1.4" />
      <path d="M10 36 Q14 33 18 36" strokeWidth="1.2" opacity="0.5" />
      <path d="M30 36 Q34 33 38 36" strokeWidth="1.2" opacity="0.5" />
    </svg>
  ),
};

// ─── Category color gradients ──────────────────────────────────────────────────
const SOUND_GRADIENTS: Record<string, string> = {
  '1':  'linear-gradient(135deg, #4A90D9, #64B5F6)',  // Rain: blue
  '4':  'linear-gradient(135deg, #5B8A72, #7BA38C)',  // Birds: green
  '7':  'linear-gradient(135deg, #2979B8, #4FC3F7)',  // Ocean: deep blue
  '8':  'linear-gradient(135deg, #00838F, #4DB6AC)',  // Creek: teal
  '9':  'linear-gradient(135deg, #7B1FA2, #CE93D8)',  // White noise: purple
  '3':  'linear-gradient(135deg, #6D4C41, #A1887F)',  // Brown noise: brown-purple
  '10': 'linear-gradient(135deg, #AD1457, #F48FB1)',  // Pink noise: rose
  '11': 'linear-gradient(135deg, #C62828, #EF9A9A)',  // Heartbeat: red
  '12': 'linear-gradient(135deg, #E91E63, #F48FB1)',  // Piano: pink-rose
  '5':  'linear-gradient(135deg, #3F51B5, #7986CB)',  // Sleep: indigo
  '13': 'linear-gradient(135deg, #E65100, #FFAB40)',  // Purring: orange
  '14': 'linear-gradient(135deg, #283593, #5C6BC0)',  // Binaural: deep indigo
};

const CATEGORY_LABELS: Record<string, string> = {
  'Nature':     'Nature',
  'White Noise': 'Noise',
  'Classical':  'Therapy',
  'Specialized': 'Binaural',
};

const SOUND_CATEGORY_DISPLAY: Record<string, string> = {
  '1':  'Nature',
  '4':  'Nature',
  '7':  'Nature',
  '8':  'Nature',
  '9':  'Noise',
  '3':  'Noise',
  '10': 'Noise',
  '11': 'Therapy',
  '12': 'Therapy',
  '5':  'Binaural',
  '13': 'Binaural',
  '14': 'Binaural',
};

// ─── Animated Waveform bars ───────────────────────────────────────────────────
const WaveformBars: React.FC<{ playing: boolean; color?: string }> = ({ playing, color = 'white' }) => (
  <div className="flex items-end gap-[2px]" style={{ height: 16 }}>
    {[0, 1, 2, 3].map(i => (
      <motion.div
        key={i}
        style={{ width: 3, borderRadius: 2, backgroundColor: color, originY: 1 }}
        animate={playing ? { scaleY: [0.3, 1, 0.5, 0.8, 0.3] } : { scaleY: 0.2 }}
        transition={playing ? {
          duration: 0.8,
          repeat: Infinity,
          delay: i * 0.15,
          ease: 'easeInOut',
        } : { duration: 0.2 }}
        initial={{ scaleY: 0.2 }}
      />
    ))}
  </div>
);

interface SoundsProps {
  pet?: Pet;
}

export const Sounds: React.FC<SoundsProps> = ({ pet }) => {
  const { isPro, openPaywall } = usePro();
  const [activeSoundId, setActiveSoundId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [category, setCategory] = useState('All');

  // Mix slot
  const [mixSoundId, setMixSoundId] = useState<string | null>(null);
  const [mixVolume, setMixVolume] = useState(50);
  const mixAudioRef = useRef<HTMLAudioElement | null>(null);
  const mixNoiseRef = useRef<NoiseGenerator | null>(null);

  // Favorites via Dexie
  const { value: favorites, save: saveFavorites } = useSetting<string[]>('sound_favorites', []);

  // Audio Controls State
  const [volume, setVolume] = useState(80);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [showControls, setShowControls] = useState(false);
  const [sleepTimer, setSleepTimer] = useState<number | null>(null);
  const sleepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Error & loading states
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isBuffering, setIsBuffering] = useState(false);

  // Dual Audio Engine (primary)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const noiseRef = useRef<NoiseGenerator | null>(null);

  const activeSound = MOCK_SOUNDS.find(s => s.id === activeSoundId);
  const mixSound = MOCK_SOUNDS.find(s => s.id === mixSoundId);
  const isNoise = activeSound ? isGeneratedNoise(activeSound.url) : false;

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id];
    saveFavorites(updated);
  };

  const categories = ['All', 'Favorites', 'Nature', 'Noise', 'Therapy', 'Binaural'];
  const speeds = [0.5, 1.0, 1.25, 1.5];
  const timerOptions = [null, 15, 30, 60];

  const stopAll = () => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if (noiseRef.current) { noiseRef.current.stop(); noiseRef.current = null; }
  };

  const stopMix = () => {
    if (mixAudioRef.current) { mixAudioRef.current.pause(); mixAudioRef.current = null; }
    if (mixNoiseRef.current) { mixNoiseRef.current.stop(); mixNoiseRef.current = null; }
  };

  const startSleepTimer = (minutes: number | null) => {
    if (sleepTimerRef.current) clearInterval(sleepTimerRef.current);
    if (minutes === null) { setSleepTimer(null); return; }
    setSleepTimer(minutes);
    sleepTimerRef.current = setInterval(() => {
      setSleepTimer(prev => {
        if (prev === null || prev <= 1) {
          if (sleepTimerRef.current) clearInterval(sleepTimerRef.current);
          stopAll();
          stopMix();
          setIsPlaying(false);
          setMixSoundId(null);
          return null;
        }
        return prev - 1;
      });
    }, 60000);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAll();
      stopMix();
      if (sleepTimerRef.current) clearInterval(sleepTimerRef.current);
    };
  }, []);

  // Handle primary track changes
  useEffect(() => {
    const sound = MOCK_SOUNDS.find(s => s.id === activeSoundId);
    if (!sound) { stopAll(); return; }
    stopAll();
    setAudioError(null);
    setIsBuffering(false);

    if (isGeneratedNoise(sound.url)) {
      noiseRef.current = new NoiseGenerator();
    } else {
      const audio = new Audio(sound.url);
      audio.loop = true;
      audio.addEventListener('waiting', () => setIsBuffering(true));
      audio.addEventListener('canplay', () => setIsBuffering(false));
      audio.addEventListener('error', () => {
        setAudioError('Could not load this track. Check your connection.');
        setIsPlaying(false);
        setIsBuffering(false);
      });
      audioRef.current = audio;
    }
  }, [activeSoundId]);

  // Handle mix track changes
  useEffect(() => {
    const sound = MOCK_SOUNDS.find(s => s.id === mixSoundId);
    stopMix();
    if (!sound) return;
    if (isGeneratedNoise(sound.url)) {
      const gen = new NoiseGenerator();
      mixNoiseRef.current = gen;
      try { gen.play(getNoiseType(sound.url), mixVolume / 100); } catch (_) {}
    } else {
      const audio = new Audio(sound.url);
      audio.loop = true;
      audio.volume = mixVolume / 100;
      audio.play().catch(() => {});
      mixAudioRef.current = audio;
    }
  }, [mixSoundId]);

  // Sync mix volume
  useEffect(() => {
    if (mixAudioRef.current) mixAudioRef.current.volume = mixVolume / 100;
    if (mixNoiseRef.current) mixNoiseRef.current.setVolume(mixVolume / 100);
  }, [mixVolume]);

  // Handle play/pause + volume + speed for primary
  useEffect(() => {
    const sound = MOCK_SOUNDS.find(s => s.id === activeSoundId);
    if (!sound) return;
    if (isGeneratedNoise(sound.url)) {
      const gen = noiseRef.current;
      if (!gen) return;
      if (isPlaying) {
        try {
          if (gen.isPlaying) { gen.resume(); } else { gen.play(getNoiseType(sound.url), volume / 100); }
        } catch (err) {
          setAudioError('Audio unavailable in this browser.');
          setIsPlaying(false);
        }
      } else { gen.pause(); }
      gen.setVolume(volume / 100);
    } else {
      const audio = audioRef.current;
      if (!audio) return;
      audio.volume = volume / 100;
      audio.playbackRate = playbackSpeed;
      if (isPlaying) {
        audio.play().catch(() => { setAudioError('Playback failed. Tap to try again.'); setIsPlaying(false); });
      } else { audio.pause(); }
    }
  }, [isPlaying, volume, playbackSpeed, activeSoundId]);

  const handlePlay = (id: string) => {
    const sound = MOCK_SOUNDS.find(s => s.id === id);
    if (sound?.isPremium && !isPro) { openPaywall(); return; }
    if (activeSoundId === id) {
      setIsPlaying(!isPlaying);
    } else {
      setActiveSoundId(id);
      setIsPlaying(true);
      setShowControls(false);
    }
  };

  const handleToggleMix = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const sound = MOCK_SOUNDS.find(s => s.id === id);
    if (sound?.isPremium && !isPro) { openPaywall(); return; }
    if (mixSoundId === id) { stopMix(); setMixSoundId(null); } else { setMixSoundId(id); }
  };

  // Category filter — map display category names to Sound.category values
  const filteredSounds = useMemo(() => {
    if (category === 'All') return MOCK_SOUNDS;
    if (category === 'Favorites') return MOCK_SOUNDS.filter(s => favorites.includes(s.id));
    if (category === 'Nature') return MOCK_SOUNDS.filter(s => s.category === 'Nature');
    if (category === 'Noise') return MOCK_SOUNDS.filter(s => s.category === 'White Noise');
    if (category === 'Therapy') return MOCK_SOUNDS.filter(s => s.category === 'Classical');
    if (category === 'Binaural') return MOCK_SOUNDS.filter(s => s.category === 'Specialized');
    return MOCK_SOUNDS;
  }, [category, favorites]);

  // Recommended sounds based on pet's anxiety triggers
  const recommendedSounds = useMemo(() => {
    if (!pet?.triggers?.length) return [];
    const freq: Record<string, number> = {};
    pet.triggers.forEach(trigger => {
      (TRIGGER_SOUND_MAP[trigger] || []).forEach((id, i) => {
        freq[id] = (freq[id] || 0) + (3 - i);
      });
    });
    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id]) => MOCK_SOUNDS.find(s => s.id === id))
      .filter(Boolean) as typeof MOCK_SOUNDS;
  }, [pet?.triggers]);

  const triggerLabels = (soundId: string) =>
    (pet?.triggers || []).filter(t => TRIGGER_SOUND_MAP[t]?.includes(soundId));

  return (
    <div className="pb-40 pt-0 relative min-h-full">
      {/* ── Sticky Glass Header ─────────────────────────────────────────── */}
      <div className="sticky top-0 z-30 nav-glass px-5 pt-5 pb-3">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold text-neutral-text">Calming Sounds</h1>
          <AnimatePresence>
            {activeSoundId && activeSound && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.8, x: 20 }}
                className="flex items-center gap-1.5 bg-primary/20 border border-primary/40 rounded-full px-3 py-1"
              >
                <WaveformBars playing={isPlaying} color="#5B8A72" />
                <span className="text-xs font-semibold text-primary truncate max-w-[100px]">{activeSound.title}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Category filter pills */}
        <div className="flex flex-wrap gap-2 pb-1">
          {categories.map(c => (
            <motion.button
              key={c}
              onClick={() => setCategory(c)}
              whileTap={{ scale: 0.95 }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex-shrink-0 ${
                category === c
                  ? 'text-white shadow-md'
                  : 'bg-white/50 dark:bg-white/10 text-neutral-subtext border border-neutral-200 dark:border-white/10'
              }`}
              style={category === c ? { background: 'linear-gradient(135deg, #5B8A72, #7BA3A8)' } : {}}
            >
              {c}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="px-4 pt-4">
        {/* ── Recommended Strip ─────────────────────────────────────────── */}
        {recommendedSounds.length > 0 && category === 'All' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5"
          >
            <div className="flex items-baseline gap-2 mb-2.5">
              <span className="text-sm font-bold text-neutral-text">For {pet?.name}'s anxiety</span>
              <span className="text-[11px] text-neutral-subtext">
                {pet?.triggers?.slice(0, 2).join(' · ')}
                {pet?.triggers && pet.triggers.length > 2 ? ` +${pet.triggers.length - 2}` : ''}
              </span>
            </div>
            <div className="flex gap-2.5 overflow-x-auto pb-1 hide-scrollbar">
              {recommendedSounds.map(sound => {
                const isLocked = sound.isPremium && !isPro;
                const isPrimary = activeSoundId === sound.id;
                const labels = triggerLabels(sound.id);
                return (
                  <motion.div
                    key={sound.id}
                    onClick={() => handlePlay(sound.id)}
                    whileTap={{ scale: 0.96 }}
                    className="flex-shrink-0 w-[104px] h-[90px] rounded-2xl overflow-hidden relative cursor-pointer shadow-md"
                    style={{ background: SOUND_GRADIENTS[sound.id] || 'linear-gradient(135deg,#5B8A72,#7BA3A8)' }}
                  >
                    {isLocked && (
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center z-10 backdrop-blur-[1px]">
                        <Crown size={16} className="text-amber-300" />
                      </div>
                    )}
                    <div className="relative z-5 p-2.5 flex flex-col justify-between h-full">
                      <span className="text-[10px] font-bold text-white leading-tight line-clamp-2">{sound.title}</span>
                      <div className="flex items-center justify-between">
                        {labels.length > 0 && (
                          <div className="bg-black/20 rounded-md px-1.5 py-0.5 flex-1 mr-1">
                            <p className="text-[8px] text-white/80 font-medium truncate">{labels[0]}</p>
                          </div>
                        )}
                        {!isLocked && (
                          <div className={`w-7 h-7 flex-shrink-0 rounded-full bg-white/90 flex items-center justify-center shadow transition-transform ${isPrimary && isPlaying ? 'scale-110' : ''}`}>
                            {isPrimary && isPlaying
                              ? <Pause size={10} className="text-neutral-700" fill="currentColor" />
                              : <Play size={10} className="text-neutral-700 ml-0.5" fill="currentColor" />}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ── Error Toast ───────────────────────────────────────────────── */}
        <AnimatePresence>
          {audioError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-4 px-4 py-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-2xl flex items-center gap-2 text-sm text-red-700 dark:text-red-300"
            >
              <AlertCircle size={16} className="flex-shrink-0 text-red-500" />
              <span className="flex-1">{audioError}</span>
              <button onClick={() => setAudioError(null)} className="text-red-400 hover:text-red-600"><X size={14} /></button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Sound Grid ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-3">
          {filteredSounds.map((sound, i) => {
            const isMixed = mixSoundId === sound.id;
            const isPrimary = activeSoundId === sound.id;
            const isLocked = sound.isPremium && !isPro;
            const isFav = favorites.includes(sound.id);
            const gradient = SOUND_GRADIENTS[sound.id] || 'linear-gradient(135deg,#5B8A72,#7BA3A8)';
            const catLabel = SOUND_CATEGORY_DISPLAY[sound.id] || 'Sound';

            return (
              <motion.div
                key={sound.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.35, ease: 'easeOut' }}
                onClick={() => handlePlay(sound.id)}
                className={`clay rounded-3xl p-4 cursor-pointer relative overflow-hidden transition-all ${
                  isPrimary ? 'ring-2 ring-primary/60' : ''
                }`}
                style={isPrimary ? { boxShadow: '0 0 0 2px rgba(91,138,114,0.4), var(--clay-shadow)' } : {}}
                whileTap={{ scale: 0.97 }}
              >
                {/* Primary tint overlay when playing */}
                {isPrimary && (
                  <div className="absolute inset-0 rounded-3xl opacity-5 pointer-events-none" style={{ background: gradient }} />
                )}

                {/* Icon row: gradient circle + crown badge (if locked) OR heart (if unlocked) */}
                <div className="flex items-start justify-between mb-3">
                  <div className="relative">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-md flex-shrink-0"
                      style={{ background: isLocked ? 'linear-gradient(135deg, #C4C4C4, #A0A0A0)' : gradient }}
                    >
                      <div className="w-7 h-7" style={{ opacity: isLocked ? 0.55 : 1 }}>{SOUND_ICONS[sound.id]}</div>
                    </div>
                    {/* Small crown badge anchored to icon — not a full overlay */}
                    {isLocked && (
                      <div
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center shadow-md"
                        style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)', zIndex: 10 }}
                        onClick={(e) => { e.stopPropagation(); openPaywall(); }}
                      >
                        <Crown size={10} color="#fff" />
                      </div>
                    )}
                  </div>
                  {/* Favorite heart (only when unlocked) */}
                  {!isLocked ? (
                  <motion.button
                    onClick={(e) => { e.stopPropagation(); toggleFavorite(sound.id, e); }}
                    whileTap={{ scale: 0.8 }}
                    className="p-1 -mr-1 -mt-1"
                  >
                    <Heart
                      size={16}
                      className={isFav ? 'text-rose-500' : 'text-neutral-300'}
                      fill={isFav ? 'currentColor' : 'none'}
                    />
                  </motion.button>
                  ) : (
                    <div className="w-6 h-6" />
                  )}
                </div>

                {/* Sound name */}
                <p className="font-bold text-sm text-neutral-text leading-tight mb-1 line-clamp-2">{sound.title}</p>

                {/* Category pill */}
                <div className="mb-3">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: gradient + '33', color: 'var(--tw-color-neutral-text, #374151)' }}>
                    <span className="opacity-70">{catLabel}</span>
                  </span>
                </div>

                {/* Bottom row: play button + mix + timer */}
                <div className="flex items-center justify-between gap-2">
                  {/* Mix button — only shown when another sound is primary */}
                  {!isLocked && activeSoundId && !isPrimary && (
                    <motion.button
                      onClick={(e) => handleToggleMix(sound.id, e)}
                      whileTap={{ scale: 0.9 }}
                      className={`flex items-center gap-0.5 text-[10px] px-2 py-1 rounded-full font-semibold transition-all ${
                        isMixed ? 'bg-primary text-white' : 'bg-neutral-100 dark:bg-white/10 text-neutral-500 dark:text-neutral-400'
                      }`}
                    >
                      {isMixed ? <X size={9} /> : <Plus size={9} />}
                      {isMixed ? 'Mixed' : 'Mix'}
                    </motion.button>
                  )}

                  {/* Sleep timer badge if active and primary */}
                  {isPrimary && sleepTimer !== null && (
                    <span className="text-[9px] text-primary font-bold flex items-center gap-0.5">
                      <Timer size={9} />{sleepTimer}m
                    </span>
                  )}

                  <div className="flex-1" />

                  {/* Play/Pause button */}
                  {!isLocked && (
                    <motion.div
                      whileTap={{ scale: 0.9 }}
                      className="w-9 h-9 rounded-full flex items-center justify-center shadow-md flex-shrink-0"
                      style={{ background: isPrimary && isPlaying ? gradient : 'rgba(91,138,114,0.15)' }}
                    >
                      {isPrimary && isBuffering ? (
                        <Loader2 size={14} className="text-primary animate-spin" />
                      ) : isPrimary && isPlaying ? (
                        <Pause size={14} className="text-white" fill="currentColor" />
                      ) : (
                        <Play size={14} className="text-primary ml-0.5" fill="currentColor" />
                      )}
                    </motion.div>
                  )}
                </div>

                {/* Waveform shown when this card is playing */}
                {isPrimary && isPlaying && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-2 flex justify-center"
                  >
                    <WaveformBars playing={isPlaying} color="#5B8A72" />
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ── Active Player Bar (fixed above nav) ──────────────────────────── */}
      <AnimatePresence>
        {activeSoundId && activeSound && (
          <motion.div
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="fixed bottom-20 left-0 right-0 z-40 flex justify-center pointer-events-none"
          >
            <div className="w-full max-w-md px-4 pointer-events-auto">
              {/* Expanded Controls Panel */}
              <AnimatePresence>
                {showControls && (
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.97 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    className="glass rounded-3xl p-5 mb-3 shadow-2xl"
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xs font-bold text-neutral-subtext uppercase tracking-wider">Audio Settings</h3>
                      <button onClick={() => setShowControls(false)} className="text-neutral-400 hover:text-neutral-text">
                        <X size={16} />
                      </button>
                    </div>

                    {/* Primary Volume */}
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-neutral-subtext mb-2">
                        <span className="flex items-center gap-1.5"><Volume1 size={13} /> Primary Volume</span>
                        <span className="font-semibold text-neutral-text">{volume}%</span>
                      </div>
                      <div className="relative h-2 bg-neutral-200 dark:bg-white/10 rounded-full overflow-hidden">
                        <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${volume}%`, background: 'linear-gradient(90deg,#5B8A72,#7BA3A8)' }} />
                        <input type="range" min="0" max="100" value={volume}
                          onChange={(e) => setVolume(Number(e.target.value))}
                          className="absolute inset-0 w-full opacity-0 cursor-pointer h-full" />
                      </div>
                    </div>

                    {/* Mix Volume */}
                    {mixSoundId && (
                      <div className="mb-4">
                        <div className="flex justify-between text-xs text-neutral-subtext mb-2">
                          <span className="flex items-center gap-1.5"><Volume1 size={13} /> Mix: {mixSound?.title}</span>
                          <span className="font-semibold text-neutral-text">{mixVolume}%</span>
                        </div>
                        <div className="relative h-2 bg-neutral-200 dark:bg-white/10 rounded-full overflow-hidden">
                          <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${mixVolume}%`, background: 'linear-gradient(90deg,#D4A574,#E8C49A)' }} />
                          <input type="range" min="0" max="100" value={mixVolume}
                            onChange={(e) => setMixVolume(Number(e.target.value))}
                            className="absolute inset-0 w-full opacity-0 cursor-pointer h-full" />
                        </div>
                      </div>
                    )}

                    {/* Speed Control */}
                    {!isNoise && (
                      <div className="mb-4">
                        <div className="flex items-center gap-1.5 text-xs text-neutral-subtext mb-2">
                          <Gauge size={13} /> Playback Speed
                        </div>
                        <div className="flex bg-neutral-100 dark:bg-white/10 p-1 rounded-2xl gap-1">
                          {speeds.map(s => (
                            <button key={s} onClick={() => setPlaybackSpeed(s)}
                              className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all ${
                                playbackSpeed === s ? 'bg-white dark:bg-white/20 text-primary shadow-sm' : 'text-neutral-400 hover:text-neutral-600'
                              }`}
                            >{s}x</button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Sleep Timer */}
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-neutral-subtext mb-2">
                        <Timer size={13} /> Sleep Timer
                        {sleepTimer !== null && <span className="text-primary font-bold">({sleepTimer}m left)</span>}
                      </div>
                      <div className="flex bg-neutral-100 dark:bg-white/10 p-1 rounded-2xl gap-1">
                        {timerOptions.map(t => (
                          <button key={t ?? 'off'} onClick={() => startSleepTimer(t)}
                            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all ${
                              sleepTimer === t || (t === null && sleepTimer === null)
                                ? 'bg-white dark:bg-white/20 text-primary shadow-sm' : 'text-neutral-400 hover:text-neutral-600'
                            }`}
                          >{t === null ? 'Off' : `${t}m`}</button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Main Player Bar */}
              <div className="glass rounded-2xl shadow-2xl overflow-hidden border border-white/20">
                <div className="p-3 px-4 flex items-center gap-3">
                  {/* Sound icon thumbnail */}
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md"
                    style={{ background: SOUND_GRADIENTS[activeSound.id] || 'linear-gradient(135deg,#5B8A72,#7BA3A8)' }}>
                    <div className="w-6 h-6">{SOUND_ICONS[activeSound.id]}</div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-neutral-text truncate">{activeSound.title}</h4>
                      <WaveformBars playing={isPlaying} color="#5B8A72" />
                    </div>
                    <p className="text-[10px] text-neutral-subtext flex items-center gap-1.5 mt-0.5">
                      {isNoise ? <span>Generated</span> : <span>{playbackSpeed}x</span>}
                      <span className="w-1 h-1 bg-neutral-400 rounded-full" />
                      <span>Vol {volume}%</span>
                      {sleepTimer !== null && (
                        <><span className="w-1 h-1 bg-neutral-400 rounded-full" /><span>{sleepTimer}m</span></>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setShowControls(!showControls)}
                      className={`p-2 rounded-full transition-colors ${showControls ? 'bg-primary/20 text-primary' : 'text-neutral-400 hover:text-neutral-text'}`}
                    >
                      <Sliders size={18} />
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="w-10 h-10 rounded-full flex items-center justify-center shadow-md text-white"
                      style={{ background: 'linear-gradient(135deg,#5B8A72,#7BA3A8)' }}
                    >
                      {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => { stopAll(); stopMix(); setActiveSoundId(null); setIsPlaying(false); setMixSoundId(null); }}
                      className="p-2 rounded-full text-neutral-400 hover:text-neutral-text"
                    >
                      <X size={18} />
                    </motion.button>
                  </div>
                </div>

                {/* Mix row */}
                {mixSoundId && mixSound && (
                  <div className="px-4 py-2 border-t border-white/10 flex items-center gap-2">
                    <div className="w-4 h-4 rounded flex-shrink-0"
                      style={{ background: SOUND_GRADIENTS[mixSound.id] || '#D4A574' }} />
                    <span className="text-[10px] text-neutral-subtext flex-1 truncate">+ {mixSound.title} ({mixVolume}%)</span>
                    <button onClick={() => { stopMix(); setMixSoundId(null); }} className="text-neutral-400 hover:text-neutral-text">
                      <X size={12} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
