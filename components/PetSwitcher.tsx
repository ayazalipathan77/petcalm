import React from 'react';
import { Pet } from '../types';
import { PlusCircle, ChevronRight, Crown } from 'lucide-react';

interface PetSwitcherProps {
  pets: Pet[];
  activePetId: string | null;
  onSwitch: (id: string) => void;
  onAdd?: () => void;
  isPro?: boolean;
}

const isImage = (url?: string) => url && (url.startsWith('http') || url.startsWith('data:'));

export const PetSwitcher: React.FC<PetSwitcherProps> = ({ pets, activePetId, onSwitch, onAdd, isPro = true }) => {
  // Single pet — nothing to switch, don't render
  if (pets.length <= 1 && !onAdd) return null;

  const activePet = pets.find(p => p.id === activePetId);

  return (
    <div className="flex gap-1.5 mt-1 items-center">
      {/* When multiple pets: show avatar row with names on active */}
      {pets.length > 1 ? (
        <>
          {pets.map(p => {
            const isActive = p.id === activePetId;
            return (
              <button
                key={p.id}
                onClick={() => onSwitch(p.id)}
                aria-label={`Switch to ${p.name}`}
                className={`flex items-center gap-1 rounded-full transition-all ${
                  isActive
                    ? 'bg-primary/10 pr-2 pl-0.5 py-0.5 border border-primary/30'
                    : 'border border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] overflow-hidden border-2 flex-shrink-0 ${
                  isActive ? 'border-primary' : 'border-neutral-200'
                }`}>
                  {isImage(p.photoUrl) ? (
                    <img src={p.photoUrl} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{p.photoUrl || (p.type === 'cat' ? '🐱' : '🐶')}</span>
                  )}
                </div>
                {isActive && (
                  <span className="text-[10px] font-semibold text-primary leading-none">{p.name}</span>
                )}
              </button>
            );
          })}
          {onAdd && (
            <button
              onClick={onAdd}
              aria-label="Add another pet"
              title={isPro ? 'Add another pet' : 'Pro: Add another pet'}
              className="w-5 h-5 rounded-full flex items-center justify-center text-neutral-400 hover:text-primary transition-colors relative"
            >
              <PlusCircle size={14} />
              {!isPro && <Crown size={7} className="absolute -top-0.5 -right-0.5 text-amber-500" />}
            </button>
          )}
        </>
      ) : (
        /* Single pet with onAdd — show add button only */
        onAdd && (
          <button
            onClick={onAdd}
            className="flex items-center gap-1 text-[10px] text-neutral-400 hover:text-primary transition-colors mt-0.5"
          >
            <PlusCircle size={12} />
            <span>Add pet</span>
            {!isPro && <Crown size={10} className="text-amber-500" />}
            {isPro && <ChevronRight size={10} />}
          </button>
        )
      )}
    </div>
  );
};
