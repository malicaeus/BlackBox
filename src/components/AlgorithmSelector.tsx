import React from 'react';
import { ShieldCheck, Waves, Orbit, Fingerprint } from 'lucide-react';
import { Algorithm } from '../types/crypto';

interface AlgorithmSelectorProps {
  selectedAlgorithm: Algorithm;
  setSelectedAlgorithm: (algorithm: Algorithm) => void;
}

const algorithms: {
  id: Algorithm;
  name: string;
  tagline: string;
  icon: React.ElementType;
}[] = [
  { id: 'aes', name: 'AES-256', tagline: 'Norme industrielle', icon: ShieldCheck },
  { id: 'chacha', name: 'ChaCha20', tagline: 'Haute performance', icon: Waves },
  { id: 'kyber', name: 'Kyber', tagline: 'Post-quantique', icon: Orbit },
  { id: 'custom', name: 'Custom', tagline: 'Hybride propriétaire', icon: Fingerprint },
];

const AlgorithmSelector: React.FC<AlgorithmSelectorProps> = ({
  selectedAlgorithm,
  setSelectedAlgorithm
}) => {
  return (
    <div className="grid grid-cols-2 gap-3">
      {algorithms.map(({ id, name, tagline, icon: Icon }) => {
        const active = selectedAlgorithm === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setSelectedAlgorithm(id)}
            className={`algo-selector text-center focus:outline-none focus-visible:ring-1 focus-visible:ring-gold/70 ${active ? 'active' : ''}`}
            aria-pressed={active}
          >
            <div className="flex flex-col items-center gap-2">
              <Icon className={`w-6 h-6 transition-colors duration-300 ${active ? 'text-gold' : 'text-paper-dim'}`} />
              <h3 className={`font-display text-lg transition-colors duration-300 ${active ? 'text-paper' : 'text-paper-dim'}`}>
                {name}
              </h3>
              <p className="text-[0.68rem] uppercase tracking-[0.12em] text-paper-dim/70">{tagline}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default AlgorithmSelector;
