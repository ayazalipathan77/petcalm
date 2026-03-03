import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MOCK_SOUNDS, TRIGGER_SOUND_MAP } from '../constants';
import { Pet } from '../types';
import { Play, Pause, Heart, Lock, Volume1, Sliders, X, Gauge, Timer, AlertCircle, Loader2, Plus, Crown } from 'lucide-react';
import { NoiseGenerator, isGeneratedNoise, getNoiseType } from '../services/audioEngine';
import { useSetting } from '../services/db';
import { usePro } from '../context/ProContext';

// Stylish SVG icons representing each sound's character
const SOUND_ICONS: Record<string, React.ReactNode> = {
  // Gentle Rain — cloud with diagonal raindrops
  '1': (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 27c-4 0-6-3.5-3.5-6.5 1.5-2 4-2.5 6-1C16 15 21 12 26 14s6.5 6 4.5 9.5L14 27" />
      <line x1="15" y1="32" x2="13" y2="39" />
      <line x1="23" y1="32" x2="21" y2="39" />
      <line x1="31" y1="32" x2="29" y2="39" />
    </svg>
  ),
  // Forest Birds — three V-shaped birds in flight at different heights
  '4': (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 22 Q10 15 14 22" />
      <path d="M19 14 Q24 7 29 14" />
      <path d="M32 24 Q36 17 40 24" />
      <path d="M13 34 Q16 31 19 34" />
    </svg>
  ),
  // Ocean Waves — three layered sinusoidal curves
  '7': (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M2 18 Q8 11 14 18 Q20 25 26 18 Q32 11 38 18 Q42 22 46 18" />
      <path d="M2 27 Q8 20 14 27 Q20 34 26 27 Q32 20 38 27 Q42 31 46 27" strokeWidth="1.4" opacity="0.6" />
      <path d="M2 36 Q10 30 16 36 Q22 42 28 36 Q34 30 42 36" strokeWidth="1" opacity="0.35" />
    </svg>
  ),
  // Creek Water — flowing stream curves
  '8': (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M4 16 C10 12 16 20 22 16 C28 12 34 20 44 16" />
      <path d="M4 25 C10 21 18 31 24 25 C30 19 38 29 44 25" strokeWidth="1.6" opacity="0.7" />
      <path d="M4 34 C12 30 18 38 24 34 C30 30 38 38 44 34" strokeWidth="1.2" opacity="0.4" />
    </svg>
  ),
  // White Noise — equalizer bars of random heights
  '9': (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <line x1="7"  y1="38" x2="7"  y2="20" />
      <line x1="13" y1="38" x2="13" y2="10" />
      <line x1="19" y1="38" x2="19" y2="24" />
      <line x1="25" y1="38" x2="25" y2="14" />
      <line x1="31" y1="38" x2="31" y2="28" />
      <line x1="37" y1="38" x2="37" y2="16" />
      <line x1="43" y1="38" x2="43" y2="22" />
    </svg>
  ),
  // Brown Noise — single wide low-frequency wave
  '3': (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M2 24 C8 36 16 12 24 24 C32 36 40 12 46 24" />
    </svg>
  ),
  // Pink Noise — two overlapping waves at different scales
  '10': (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M2 24 C7 17 12 31 17 24 C22 17 27 31 32 24 C37 17 42 31 46 24" />
      <path d="M2 24 C10 10 18 38 24 24 C30 10 38 38 46 24" strokeWidth="1.2" opacity="0.4" />
    </svg>
  ),
  // Heartbeat — heart shape with ECG pulse line
  '11': (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M24 38 L7 22 C4 17 7 10 13 10 C17 10 21 13 23 17 L24 19 L25 17 C27 13 31 10 35 10 C41 10 44 17 41 22 Z" />
      <polyline points="2,26 10,26 14,18 19,35 24,22 29,26 46,26" strokeWidth="1.5" />
    </svg>
  ),
  // Slow Piano — two eighth notes with beam
  '12': (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="14" cy="36" rx="5" ry="3.5" transform="rotate(-12 14 36)" />
      <line x1="19" y1="35" x2="19" y2="12" />
      <ellipse cx="32" cy="32" rx="5" ry="3.5" transform="rotate(-12 32 32)" />
      <line x1="37" y1="31" x2="37" y2="12" />
      <line x1="19" y1="12" x2="37" y2="12" />
    </svg>
  ),
  // Deep Sleep — crescent moon and stars
  '5': (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M30 10 A14 14 0 1 1 14 32 A10 10 0 0 0 30 10 Z" />
      <circle cx="40" cy="14" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="44" cy="22" r="1" fill="currentColor" stroke="none" />
      <circle cx="37" cy="8"  r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  // Purring — concentric ripple circles (vibration frequency)
  '13': (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="24" cy="24" r="5" />
      <circle cx="24" cy="24" r="11" opacity="0.5" />
      <circle cx="24" cy="24" r="18" opacity="0.25" />
      <line x1="17" y1="10" x2="14" y2="6" strokeWidth="1.8" />
      <line x1="31" y1="10" x2="34" y2="6" strokeWidth="1.8" />
    </svg>
  ),
  // Binaural Theta — headphones
  '14': (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 26 C10 14 16 8 24 8 C32 8 38 14 38 26" />
      <rect x="6"  y="26" width="8" height="12" rx="4" />
      <rect x="34" y="26" width="8" height="12" rx="4" />
    </svg>
  ),
};

interface SoundsProps {
  pet?: Pet;
}

export const Sounds: React.FC<SoundsProps> = ({ pet }) => {
  const { isPro, openPaywall } = usePro();
  const [activeSoundId, setActiveSoundId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [category, setCategory] = useState('All');

  // Mix slot — second sound plays simultaneously
  const [mixSoundId, setMixSoundId] = useState<string | null>(null);
  const [mixVolume, setMixVolume] = useState(50);
  const mixAudioRef = useRef<HTMLAudioElement | null>(null);
  const mixNoiseRef = useRef<NoiseGenerator | null>(null);

  // Favorites via Dexie
  const { value: favorites, save: saveFavorites, loaded: favoritesLoaded } = useSetting<string[]>('sound_favorites', []);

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

  const categories = ['All', 'Favorites', 'Nature', 'Classical', 'White Noise', 'Specialized'];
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
    if (!sound) {
      stopAll();
      return;
    }

    stopAll();
    setAudioError(null);
    setIsBuffering(false);

    if (isGeneratedNoise(sound.url)) {
      const gen = new NoiseGenerator();
      noiseRef.current = gen;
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
      try {
        gen.play(getNoiseType(sound.url), mixVolume / 100);
      } catch (_) {
        // silent fail for mix
      }
    } else {
      const audio = new Audio(sound.url);
      audio.loop = true;
      audio.volume = mixVolume / 100;
      audio.play().catch(() => {}); // best-effort autoplay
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
          if (gen.isPlaying) {
            gen.resume();
          } else {
            gen.play(getNoiseType(sound.url), volume / 100);
          }
        } catch (err) {
          console.error("Audio generation failed:", err);
          setAudioError('Audio unavailable in this browser.');
          setIsPlaying(false);
        }
      } else {
        gen.pause();
      }
      gen.setVolume(volume / 100);
    } else {
      const audio = audioRef.current;
      if (!audio) return;

      audio.volume = volume / 100;
      audio.playbackRate = playbackSpeed;

      if (isPlaying) {
        audio.play().catch(err => {
          console.error("Playback failed:", err);
          setAudioError('Playback failed. Tap to try again.');
          setIsPlaying(false);
        });
      } else {
        audio.pause();
      }
    }
  }, [isPlaying, volume, playbackSpeed, activeSoundId]);

  const handlePlay = (id: string) => {
    const sound = MOCK_SOUNDS.find(s => s.id === id);
    if (sound?.isPremium && !isPro) {
      openPaywall();
      return;
    }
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
    if (sound?.isPremium && !isPro) {
      openPaywall();
      return;
    }
    if (mixSoundId === id) {
      stopMix();
      setMixSoundId(null);
    } else {
      setMixSoundId(id);
    }
  };

  const filteredSounds = category === 'All'
    ? MOCK_SOUNDS
    : category === 'Favorites'
    ? MOCK_SOUNDS.filter(s => favorites.includes(s.id))
    : MOCK_SOUNDS.filter(s => s.category === category);

  // Recommended sounds based on pet's anxiety triggers
  const recommendedSounds = useMemo(() => {
    if (!pet?.triggers?.length) return [];
    const freq: Record<string, number> = {};
    pet.triggers.forEach(trigger => {
      (TRIGGER_SOUND_MAP[trigger] || []).forEach((id, i) => {
        freq[id] = (freq[id] || 0) + (3 - i); // weight by position: first=3, second=2, third=1
      });
    });
    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id]) => MOCK_SOUNDS.find(s => s.id === id))
      .filter(Boolean) as typeof MOCK_SOUNDS;
  }, [pet?.triggers]);

  // Returns which of the pet's triggers recommend a given sound
  const triggerLabels = (soundId: string) =>
    (pet?.triggers || []).filter(t => TRIGGER_SOUND_MAP[t]?.includes(soundId));

  return (
    <div className="pb-24 pt-6 px-6 relative min-h-full">
      <h1 className="text-2xl font-bold text-neutral-text mb-4">Calming Sounds</h1>

      {/* Recommended sounds based on pet's triggers */}
      {recommendedSounds.length > 0 && category === 'All' && (
        <div className="mb-5">
          <div className="flex items-baseline gap-2 mb-2">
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
                <div
                  key={sound.id}
                  onClick={() => handlePlay(sound.id)}
                  className={`flex-shrink-0 w-[104px] h-[88px] rounded-xl overflow-hidden relative cursor-pointer shadow-sm hover:shadow-md transition-all ${isLocked ? 'opacity-80' : ''}`}
                >
                  <div className={`absolute inset-0 ${sound.color} opacity-60`} />
                  {isLocked && (
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-10">
                      <Crown size={14} className="text-amber-400" />
                    </div>
                  )}
                  <div className="relative z-5 p-2 flex flex-col justify-between h-full">
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-[10px] font-bold text-neutral-text leading-tight line-clamp-2 flex-1">{sound.title}</span>
                      {!isLocked && (
                        <div className={`w-6 h-6 flex-shrink-0 rounded-full bg-white flex items-center justify-center shadow transition-transform ${isPrimary && isPlaying ? 'scale-110' : ''}`}>
                          {isPrimary && isPlaying
                            ? <Pause size={10} className="text-secondary" fill="currentColor" />
                            : <Play size={10} className="text-secondary ml-0.5" fill="currentColor" />}
                        </div>
                      )}
                    </div>
                    {labels.length > 0 && (
                      <div className="bg-white/50 rounded-md px-1.5 py-0.5">
                        <p className="text-[9px] text-neutral-subtext font-medium truncate">
                          {labels[0]}{labels.length > 1 ? ` +${labels.length - 1}` : ''}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Error Toast */}
      {audioError && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700">
          <AlertCircle size={16} className="flex-shrink-0 text-red-500" />
          <span className="flex-1">{audioError}</span>
          <button onClick={() => setAudioError(null)} className="text-red-400 hover:text-red-600"><X size={14} /></button>
        </div>
      )}

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-4 hide-scrollbar mb-4">
        {categories.map(c => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              category === c
                ? 'bg-secondary text-white shadow-md'
                : 'bg-white text-neutral-subtext border border-neutral-200'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-4 pb-20">
        {filteredSounds.map(sound => {
          const isMixed = mixSoundId === sound.id;
          const isPrimary = activeSoundId === sound.id;
          const isLocked = sound.isPremium && !isPro;
          return (
            <div key={sound.id} className={`group relative aspect-square rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-md transition-all ${isLocked ? 'opacity-80' : ''}`} onClick={() => handlePlay(sound.id)}>
              <div className={`absolute inset-0 ${sound.color} opacity-50 group-hover:opacity-60 transition-opacity`}></div>
              {/* Sound identity icon */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.18] text-neutral-700">
                <div className="w-16 h-16">{SOUND_ICONS[sound.id]}</div>
              </div>

              {/* Pro lock overlay */}
              {isLocked && (
                <div className="absolute inset-0 bg-black/20 flex flex-col items-center justify-center gap-1 z-10">
                  <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center shadow-md">
                    <Crown size={18} className="text-amber-500" />
                  </div>
                  <span className="text-[9px] font-bold text-white bg-amber-500/90 px-2 py-0.5 rounded-full uppercase tracking-wide">Pro</span>
                </div>
              )}

              <div className="absolute inset-0 p-4 flex flex-col justify-between z-5">
                <div className="flex justify-between items-start">
                   {isLocked
                     ? <Lock size={14} className="text-white/70" />
                     : <div />
                   }
                   <button onClick={(e) => { e.stopPropagation(); if (!isLocked) toggleFavorite(sound.id, e); }} className="ml-auto">
                     <Heart size={16} className={!isLocked && favorites.includes(sound.id) ? 'text-rose-500 fill-rose-500' : 'text-white/60'} />
                   </button>
                </div>

                {!isLocked && (
                  <div className="flex items-center justify-center">
                     <div className={`w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-lg transition-transform ${isPrimary && isPlaying ? 'scale-110' : 'scale-100'}`}>
                        {isPrimary && isBuffering ? (
                           <Loader2 size={20} className="text-secondary animate-spin" />
                        ) : isPrimary && isPlaying ? (
                           <Pause size={20} className="text-secondary" fill="currentColor" />
                        ) : (
                           <Play size={20} className="text-secondary ml-1" fill="currentColor" />
                        )}
                     </div>
                  </div>
                )}

                <div>
                  <h3 className="text-sm font-bold text-neutral-text leading-tight mb-0.5">{sound.title}</h3>
                  <div className="flex justify-end items-center">
                      {/* Mix button — only visible when a primary sound is active and this isn't it */}
                      {!isLocked && activeSoundId && !isPrimary && (
                        <button
                          onClick={(e) => handleToggleMix(sound.id, e)}
                          className={`flex gap-0.5 text-[10px] px-1.5 py-0.5 rounded-full font-medium transition-colors ${
                            isMixed ? 'bg-primary text-white' : 'bg-white/50 text-neutral-500 hover:bg-primary/20'
                          }`}
                        >
                          {isMixed ? <X size={10} className="mt-0.5" /> : <Plus size={10} className="mt-0.5" />}
                          {isMixed ? 'Mixed' : 'Mix'}
                        </button>
                      )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mini Player & Controls */}
      {activeSoundId && (
        <div className="fixed bottom-20 left-0 right-0 z-40 flex justify-center pointer-events-none">
           <div className="w-full max-w-md px-6 pointer-events-auto">
             <div className="relative">

               {/* Expandable Controls Panel */}
               {showControls && (
                 <div className="absolute bottom-full mb-3 left-0 right-0 bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-neutral-200 animate-slide-up origin-bottom">
                   <div className="flex justify-between items-center mb-4">
                     <h3 className="text-xs font-bold text-neutral-subtext uppercase tracking-wider">Audio Settings</h3>
                     <button onClick={() => setShowControls(false)} className="text-neutral-400 hover:text-neutral-text">
                       <X size={16} />
                     </button>
                   </div>

                   {/* Primary Volume Slider */}
                   <div className="mb-4">
                     <div className="flex justify-between text-xs text-neutral-500 mb-2">
                        <span className="flex items-center gap-1"><Volume1 size={14} /> Primary Volume</span>
                        <span className="font-medium">{volume}%</span>
                     </div>
                     <input
                        type="range"
                        min="0"
                        max="100"
                        value={volume}
                        onChange={(e) => setVolume(Number(e.target.value))}
                        className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-secondary"
                     />
                   </div>

                   {/* Mix Volume (only shown when mix is active) */}
                   {mixSoundId && (
                     <div className="mb-4">
                       <div className="flex justify-between text-xs text-neutral-500 mb-2">
                         <span className="flex items-center gap-1"><Volume1 size={14} /> Mix Volume ({mixSound?.title})</span>
                         <span className="font-medium">{mixVolume}%</span>
                       </div>
                       <input
                         type="range"
                         min="0"
                         max="100"
                         value={mixVolume}
                         onChange={(e) => setMixVolume(Number(e.target.value))}
                         className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-primary"
                       />
                     </div>
                   )}

                   {/* Speed Control - only for file-based sounds */}
                   {!isNoise && (
                     <div className="mb-4">
                        <div className="flex items-center gap-1 text-xs text-neutral-500 mb-2">
                          <Gauge size={14} /> Playback Speed
                        </div>
                        <div className="flex bg-neutral-100 p-1 rounded-xl">
                          {speeds.map(s => (
                            <button
                              key={s}
                              onClick={() => setPlaybackSpeed(s)}
                              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                                playbackSpeed === s
                                  ? 'bg-white text-secondary shadow-sm'
                                  : 'text-neutral-400 hover:text-neutral-600'
                              }`}
                            >
                              {s}x
                            </button>
                          ))}
                        </div>
                     </div>
                   )}

                   {/* Sleep Timer */}
                   <div>
                      <div className="flex items-center gap-1 text-xs text-neutral-500 mb-2">
                        <Timer size={14} /> Sleep Timer {sleepTimer !== null && <span className="text-secondary font-bold">({sleepTimer}m left)</span>}
                      </div>
                      <div className="flex bg-neutral-100 p-1 rounded-xl">
                        {timerOptions.map(t => (
                          <button
                            key={t ?? 'off'}
                            onClick={() => startSleepTimer(t)}
                            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                              sleepTimer === t || (t === null && sleepTimer === null)
                                ? 'bg-white text-secondary shadow-sm'
                                : 'text-neutral-400 hover:text-neutral-600'
                            }`}
                          >
                            {t === null ? 'Off' : `${t}m`}
                          </button>
                        ))}
                      </div>
                   </div>
                 </div>
               )}

               {/* Main Player Bar */}
               <div className="bg-neutral-text rounded-2xl shadow-2xl overflow-hidden">
                 <div className="p-3 pl-4 flex items-center gap-3 text-white">
                    <div className={`w-10 h-10 rounded-lg ${activeSound?.color} opacity-80 flex items-center justify-center`}>
                      <div className={`w-2 bg-white/50 rounded-full animate-bounce ${isPlaying ? 'h-4' : 'h-1'}`} style={{animationDelay: '0ms'}}></div>
                      <div className={`w-2 bg-white/50 rounded-full animate-bounce mx-0.5 ${isPlaying ? 'h-6' : 'h-1'}`} style={{animationDelay: '150ms'}}></div>
                      <div className={`w-2 bg-white/50 rounded-full animate-bounce ${isPlaying ? 'h-3' : 'h-1'}`} style={{animationDelay: '300ms'}}></div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-sm truncate">{activeSound?.title}</h4>
                      <p className="text-[10px] text-gray-400 flex items-center gap-2">
                        {isNoise ? (
                          <span>Generated</span>
                        ) : (
                          <span>{playbackSpeed}x Speed</span>
                        )}
                        <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
                        <span>Vol: {volume}%</span>
                        {sleepTimer !== null && (<><span className="w-1 h-1 bg-gray-600 rounded-full"></span><span>{sleepTimer}m</span></>)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setShowControls(!showControls)}
                        className={`p-2 rounded-full transition-colors ${showControls ? 'bg-white/20 text-white' : 'text-gray-400 hover:text-white'}`}
                      >
                        <Sliders size={20} />
                      </button>
                      <button onClick={() => setIsPlaying(!isPlaying)} className="p-2 bg-white text-neutral-text rounded-full hover:scale-105 active:scale-95 transition-all">
                        {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
                      </button>
                    </div>
                 </div>

                 {/* Mix row */}
                 {mixSoundId && mixSound && (
                   <div className="px-4 py-2 bg-white/10 flex items-center gap-2">
                     <div className={`w-4 h-4 rounded ${mixSound.color} opacity-80`}></div>
                     <span className="text-[10px] text-gray-300 flex-1 truncate">+ {mixSound.title} ({mixVolume}%)</span>
                     <button
                       onClick={() => { stopMix(); setMixSoundId(null); }}
                       className="text-gray-400 hover:text-white"
                     >
                       <X size={12} />
                     </button>
                   </div>
                 )}
               </div>
             </div>
           </div>
        </div>
      )}
    </div>
  );
};
