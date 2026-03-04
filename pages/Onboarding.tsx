import React, { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Pet } from '../types';
import { TRIGGERS } from '../constants';
import { Dog, Cat, Check, X, ArrowLeft, ChevronRight, Shield, Award } from 'lucide-react';
import {
  AppIconSVG,
  WelcomeIllustration,
  DSCCIcon,
  FearFreeIcon,
  LIMAIcon,
  TTouchIcon,
  PetSetupIllustration,
  TriggersIllustration,
} from '../components/illustrations/PetIllustrations';

interface OnboardingProps {
  onComplete: (pet: Pet) => void;
  onCancel?: () => void;
}

const PROTOCOLS = [
  {
    id: 'dscc',
    Icon: DSCCIcon,
    name: 'Desensitization & Counter-Conditioning',
    short: 'DSCC',
    description: 'Gradually reduce fear responses by pairing triggers with positive rewards — the gold standard in veterinary behaviorology.',
    badge: 'AVSAB Recommended',
    color: 'from-rose-50 to-orange-50',
    accent: 'text-rose-600',
    border: 'border-rose-100',
  },
  {
    id: 'fearfree',
    Icon: FearFreeIcon,
    name: 'Fear Free Protocol',
    short: 'Fear Free',
    description: 'Minimize emotional distress by controlling environment, scent, and gentle handling — reducing cortisol & adrenaline in pets.',
    badge: 'Fear Free Certified',
    color: 'from-emerald-50 to-teal-50',
    accent: 'text-emerald-700',
    border: 'border-emerald-100',
  },
  {
    id: 'lima',
    Icon: LIMAIcon,
    name: 'LIMA Approach',
    short: 'LIMA',
    description: 'Always start with the Least Intrusive, Minimally Aversive technique. Positive reinforcement before anything else.',
    badge: 'IAABC Standard',
    color: 'from-amber-50 to-yellow-50',
    accent: 'text-amber-700',
    border: 'border-amber-100',
  },
  {
    id: 'ttouch',
    Icon: TTouchIcon,
    name: 'TTouch Therapy',
    short: 'TTouch',
    description: 'Tellington TTouch circular body touches activate the nervous system to promote relaxation and reduce anxiety behaviors.',
    badge: 'TTEAM Certified',
    color: 'from-violet-50 to-purple-50',
    accent: 'text-violet-700',
    border: 'border-violet-100',
  },
];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete, onCancel }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<Pet>>({
    name: '',
    type: 'dog',
    breed: '',
    age: 24,
    triggers: [],
  });

  const totalSteps = 3;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      onComplete({
        id: Math.random().toString(36).substring(2, 11),
        ...formData,
      } as Pet);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const toggleTrigger = (trigger: string) => {
    const current = formData.triggers || [];
    const newTriggers = current.includes(trigger)
      ? current.filter(t => t !== trigger)
      : [...current, trigger];
    setFormData({ ...formData, triggers: newTriggers });
  };

  const isStep2Valid = !!(formData.name && formData.name.trim().length > 0);

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-neutral-surface to-neutral-bg max-w-md mx-auto overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 pt-safe pt-4 pb-0 min-h-[52px] flex-shrink-0">
        {step > 1 ? (
          <button
            onClick={handleBack}
            className="flex items-center gap-1 text-sm text-neutral-subtext hover:text-primary transition-colors"
          >
            <ArrowLeft size={16} /> Back
          </button>
        ) : (
          <div />
        )}

        {onCancel ? (
          <>
            <span className="text-sm font-semibold text-primary">Add Another Pet</span>
            <button
              onClick={onCancel}
              className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500 hover:text-neutral-800 transition-colors"
            >
              <X size={16} />
            </button>
          </>
        ) : (
          <span className="text-xs text-neutral-subtext font-medium">Step {step} of {totalSteps}</span>
        )}
      </div>

      {/* Progress Bar */}
      <div className="h-1 bg-neutral-200 w-full mt-3 flex-shrink-0">
        <div
          className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500 ease-out"
          style={{ width: `${(step / totalSteps) * 100}%` }}
        />
      </div>

      {/* ── STEP 1: Welcome + Protocol Education ─────────────────────────── */}
      {step === 1 && (
        <div className="flex-1 overflow-y-auto">
          {/* Hero section */}
          <div className="flex flex-col items-center text-center px-6 pt-6 pb-4">
            <AppIconSVG size={72} className="mb-4 drop-shadow-lg" />
            <h1 className="text-2xl font-bold text-primary-dark mb-1">Welcome to PetCalm</h1>
            <p className="text-sm text-neutral-subtext max-w-xs leading-relaxed">
              Evidence-based anxiety relief trusted by pet owners and behaviorists worldwide.
            </p>
          </div>

          {/* Illustration */}
          <div className="flex justify-center px-4 pb-2">
            <WelcomeIllustration className="w-full max-w-xs" />
          </div>

          {/* Science section heading */}
          <div className="px-6 pb-3">
            <div className="flex items-center gap-2 mb-1">
              <Shield size={14} className="text-primary" />
              <span className="text-[11px] font-bold text-primary uppercase tracking-widest">The Science Behind PetCalm</span>
            </div>
            <p className="text-xs text-neutral-subtext">
              Our methods are built on four medically recognised protocols used by certified veterinary behaviorists.
            </p>
          </div>

          {/* Protocol Cards – horizontal scroll */}
          <div className="flex gap-3 overflow-x-auto pb-3 px-6 hide-scrollbar">
            {PROTOCOLS.map(({ id, Icon, name, short, description, badge, color, accent, border }) => (
              <div
                key={id}
                className={`min-w-[220px] max-w-[240px] p-4 rounded-2xl bg-gradient-to-br ${color} border ${border} flex-shrink-0`}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 flex-shrink-0">
                    <Icon className="w-full h-full" />
                  </div>
                  <div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${accent}`}>{short}</span>
                    <h3 className="text-xs font-bold text-neutral-text leading-tight mt-0.5">{name}</h3>
                  </div>
                </div>
                <p className="text-xs text-neutral-subtext leading-relaxed mb-3">{description}</p>
                <div className="flex items-center gap-1">
                  <Award size={10} className={accent} />
                  <span className={`text-[10px] font-semibold ${accent}`}>{badge}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Trust badge */}
          <div className="mx-6 mb-4 p-3 bg-primary/5 rounded-xl border border-primary/10 flex items-center gap-2">
            <Shield size={16} className="text-primary flex-shrink-0" />
            <p className="text-[11px] text-neutral-subtext leading-snug">
              <span className="font-semibold text-primary-dark">Developed with veterinary guidance.</span>{' '}
              Protocols endorsed by AVSAB, IAABC &amp; Fear Free Veterinary organisations.
            </p>
          </div>

          {/* CTA */}
          <div className="px-6 pb-8">
            <Button onClick={handleNext} fullWidth size="lg" className="shadow-xl shadow-primary/25">
              <span className="flex items-center gap-2">Get Started <ChevronRight size={18} /></span>
            </Button>
          </div>
        </div>
      )}

      {/* ── STEP 2: Pet Details ──────────────────────────────────────────── */}
      {step === 2 && (
        <div className="flex-1 overflow-y-auto">
          {/* Step illustration */}
          <div className="flex justify-center px-6 pt-4 pb-2">
            <PetSetupIllustration type={formData.type || 'dog'} className="w-40 h-auto" />
          </div>

          <div className="px-6 pb-6">
            <h2 className="text-2xl font-bold text-neutral-text mb-1">Tell us about your pet</h2>
            <p className="text-sm text-neutral-subtext mb-5">We'll personalise the calm plan just for them.</p>

            {/* Type selector */}
            <div className="flex gap-3 mb-6">
              <button
                onClick={() => setFormData({ ...formData, type: 'dog' })}
                className={`flex-1 p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
                  formData.type === 'dog'
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-neutral-200 bg-white'
                }`}
              >
                <Dog size={32} className={formData.type === 'dog' ? 'text-primary' : 'text-neutral-400'} />
                <span className={`font-semibold text-sm ${formData.type === 'dog' ? 'text-primary' : 'text-neutral-500'}`}>Dog</span>
              </button>
              <button
                onClick={() => setFormData({ ...formData, type: 'cat' })}
                className={`flex-1 p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
                  formData.type === 'cat'
                    ? 'border-secondary bg-secondary/5 shadow-sm'
                    : 'border-neutral-200 bg-white'
                }`}
              >
                <Cat size={32} className={formData.type === 'cat' ? 'text-secondary' : 'text-neutral-400'} />
                <span className={`font-semibold text-sm ${formData.type === 'cat' ? 'text-secondary-dark' : 'text-neutral-500'}`}>Cat</span>
              </button>
            </div>

            {/* Fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-neutral-subtext mb-1.5">
                  Name <span className="text-status-error">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 bg-white text-gray-900 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                  placeholder="e.g. Luna"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-subtext mb-1.5">Breed <span className="text-neutral-300 font-normal">(Optional)</span></label>
                <input
                  type="text"
                  value={formData.breed}
                  onChange={e => setFormData({ ...formData, breed: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 bg-white text-gray-900 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                  placeholder="e.g. Golden Retriever"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-subtext mb-1.5">Age <span className="text-neutral-400 font-normal">(months)</span></label>
                <input
                  type="number"
                  min="1"
                  max="300"
                  value={formData.age || ''}
                  onChange={e => setFormData({ ...formData, age: Math.max(1, Number(e.target.value) || 1) })}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 bg-white text-gray-900 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                  placeholder="e.g. 24"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── STEP 3: Triggers ─────────────────────────────────────────────── */}
      {step === 3 && (
        <div className="flex-1 overflow-y-auto">
          {/* Illustration */}
          <div className="flex justify-center px-6 pt-4 pb-1">
            <TriggersIllustration className="w-56 h-auto" />
          </div>

          <div className="px-6 pb-4">
            <h2 className="text-2xl font-bold text-neutral-text mb-1">What triggers anxiety?</h2>
            <p className="text-sm text-neutral-subtext mb-5">
              Select all that apply — we'll tailor your sound and training recommendations.
            </p>

            <div className="grid grid-cols-2 gap-2.5 mb-4">
              {TRIGGERS.map(trigger => {
                const isSelected = formData.triggers?.includes(trigger);
                return (
                  <button
                    key={trigger}
                    onClick={() => toggleTrigger(trigger)}
                    className={`p-3 rounded-xl text-left text-sm font-medium transition-all relative overflow-hidden ${
                      isSelected
                        ? 'bg-secondary text-white shadow-md shadow-secondary/30'
                        : 'bg-white text-neutral-text border border-neutral-200 hover:border-secondary/40'
                    }`}
                  >
                    {trigger}
                    {isSelected && <Check size={14} className="absolute top-2.5 right-2.5 opacity-60" />}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-neutral-subtext text-center pb-2">
              {formData.triggers?.length
                ? `${formData.triggers.length} trigger${formData.triggers.length > 1 ? 's' : ''} selected · We'll build a personalised plan`
                : 'Skip if unsure — you can add triggers later in Profile'}
            </p>
          </div>
        </div>
      )}

      {/* ── Pinned footer button for steps 2 & 3 ──────────────────────────── */}
      {step > 1 && (
        <div className="flex-shrink-0 px-6 pt-4 pb-8 bg-white border-t border-neutral-100">
          <Button
            onClick={handleNext}
            fullWidth
            disabled={step === 2 && !isStep2Valid}
          >
            {step === 3 ? 'Complete Setup' : 'Continue'}
          </Button>
        </div>
      )}
    </div>
  );
};
