import React, { useState } from 'react';
import { X, Sparkles, CheckCircle, RotateCcw, Loader2 } from 'lucide-react';
import { purchasePlan, restorePurchases, PLANS, PlanId } from '../services/purchases';

interface PaywallModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const BENEFITS = [
  'All 10 vet-backed training programs — 7 more beyond the free tier',
  'Full sound library: specialized generators, classical & nature packs',
  'AI weekly behavior insights, unlimited log history & PDF vet reports',
  'Binaural theta, purring frequency & psychoacoustic music tracks',
];

export const PaywallModal: React.FC<PaywallModalProps> = ({ onClose, onSuccess }) => {
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('yearly');
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handlePurchase = async () => {
    setLoading(true);
    setErrorMsg('');
    const success = await purchasePlan(selectedPlan);
    setLoading(false);
    if (success) {
      onSuccess();
    } else {
      setErrorMsg('Purchase was cancelled or failed. Please try again.');
    }
  };

  const handleRestore = async () => {
    setRestoring(true);
    setErrorMsg('');
    const isPro = await restorePurchases();
    setRestoring(false);
    if (isPro) {
      onSuccess();
    } else {
      setErrorMsg('No active Pro subscription found on this account.');
    }
  };

  const plan = PLANS[selectedPlan];

  const ctaLabel = () => {
    if (loading) return null;
    if (selectedPlan === 'yearly' && PLANS.yearly.trial) return `Start ${PLANS.yearly.trial}`;
    return `Get Pro — ${plan.price}${plan.period}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Sheet */}
      <div className="relative w-full max-w-md bg-white rounded-t-3xl shadow-2xl overflow-hidden">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400 hover:text-neutral-600 z-10"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className="bg-gradient-to-br from-primary to-primary-dark px-6 pt-8 pb-6 text-white text-center">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Sparkles size={28} />
          </div>
          <h2 className="text-2xl font-bold mb-1">PetCalm Pro</h2>
          <p className="text-sm text-white/80">Everything your anxious pet needs, unlocked</p>
        </div>

        <div className="px-6 py-5">
          {/* Benefits */}
          <ul className="space-y-2.5 mb-5">
            {BENEFITS.map((b, i) => (
              <li key={i} className="flex items-start gap-3">
                <CheckCircle size={17} className="text-primary mt-0.5 flex-shrink-0" />
                <span className="text-sm text-neutral-700 leading-snug">{b}</span>
              </li>
            ))}
          </ul>

          {/* Plan selector */}
          <div className="flex gap-2 mb-4">
            {(Object.entries(PLANS) as [PlanId, typeof PLANS[PlanId]][]).map(([id, p]) => (
              <button
                key={id}
                onClick={() => setSelectedPlan(id)}
                className={`flex-1 p-2.5 rounded-2xl border-2 text-left relative transition-all ${
                  selectedPlan === id ? 'border-primary bg-primary/5' : 'border-neutral-200 bg-white'
                }`}
              >
                {id === 'yearly' && (
                  <span className="absolute -top-2 left-2 text-[9px] font-bold bg-primary text-white px-1.5 py-0.5 rounded-full">
                    BEST VALUE
                  </span>
                )}
                <div className="font-bold text-neutral-text text-xs">{p.label}</div>
                <div className="text-base font-bold text-primary leading-tight">
                  {p.price}<span className="text-[10px] font-normal text-neutral-400">{p.period}</span>
                </div>
                {p.trial && (
                  <div className="text-[10px] text-status-success font-medium">{p.trial}</div>
                )}
              </button>
            ))}
          </div>

          {/* CTA */}
          <button
            onClick={handlePurchase}
            disabled={loading}
            className="w-full py-4 bg-primary text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-primary-dark transition-colors disabled:opacity-60"
          >
            {loading
              ? <><Loader2 size={18} className="animate-spin" /> Processing…</>
              : ctaLabel()
            }
          </button>

          {/* Error */}
          {errorMsg && (
            <p className="text-center text-xs text-red-500 mt-2">{errorMsg}</p>
          )}

          {/* Restore + dismiss */}
          <div className="flex justify-between items-center mt-4 pb-1">
            <button
              onClick={handleRestore}
              disabled={restoring}
              className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-neutral-600 transition-colors"
            >
              {restoring
                ? <Loader2 size={12} className="animate-spin" />
                : <RotateCcw size={12} />}
              {restoring ? 'Checking…' : 'Restore Purchases'}
            </button>
            <button onClick={onClose} className="text-xs text-neutral-400 hover:text-neutral-600 transition-colors">
              Continue with Free
            </button>
          </div>

          <p className="text-center text-[10px] text-neutral-300 mt-3">
            Billed via Google Play · Cancel anytime in Play Store settings
          </p>
        </div>
      </div>
    </div>
  );
};
