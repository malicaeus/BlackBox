import React, { useState } from 'react';
import AlgorithmSelector from './AlgorithmSelector';
import Encryptor from './Encryptor';
import Visualizer from './Visualizer';
import VisualObfuscation from './VisualObfuscation';
import { Algorithm } from '../types/crypto';

const algorithmInfo: Record<Algorithm, { label: string; description: string; status: string; quantum: 'Faible' | 'Moyenne' | 'Élevée' }> = {
  aes: {
    label: 'AES-256 (Advanced Encryption Standard)',
    description: "Algorithme symétrique à clés de 128, 192 ou 256 bits. Norme mondiale pour la protection des données sensibles.",
    status: 'Actif',
    quantum: 'Faible',
  },
  chacha: {
    label: 'ChaCha20-Poly1305',
    description: "Chiffrement de flux conçu pour une vitesse élevée sur tout processeur. Utilisé dans TLS pour sécuriser HTTPS.",
    status: 'Actif',
    quantum: 'Faible',
  },
  kyber: {
    label: 'ML-KEM-768 (Kyber, FIPS 203)',
    description: "Mécanisme d'encapsulation de clé post-quantique, fondé sur des réseaux euclidiens réputés résistants aux attaques quantiques. Le secret encapsulé chiffre ensuite le message en AES-256-GCM.",
    status: 'Actif',
    quantum: 'Élevée',
  },
  custom: {
    label: 'BlackBox — algorithme propriétaire',
    description: "Chiffrement hybride combinant plusieurs chiffres en séquence, avec étirement de clé et obfuscation multi-couches.",
    status: 'Prototype',
    quantum: 'Moyenne',
  },
};

const BlackBox: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<Algorithm>('aes');
  const [isEncrypting, setIsEncrypting] = useState(true);
  const [showVisualObfuscation, setShowVisualObfuscation] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [encryptionKey, setEncryptionKey] = useState('');

  const info = algorithmInfo[selectedAlgorithm];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 animate-fade-up">
      <div className="lg:col-span-3 space-y-6">
        <section className="cyberpunk-border">
          <div className="p-5 md:p-6">
            <div className="mb-5 text-center md:text-left">
              <p className="label-gold mb-1.5">Interface cryptographique</p>
              <h2 className="font-display text-2xl text-paper">Chiffrer ou déchiffrer un message</h2>
            </div>

            <Encryptor
              inputText={inputText}
              setInputText={setInputText}
              outputText={outputText}
              setOutputText={setOutputText}
              isEncrypting={isEncrypting}
              setIsEncrypting={setIsEncrypting}
              isProcessing={isProcessing}
              setIsProcessing={setIsProcessing}
              encryptionKey={encryptionKey}
              setEncryptionKey={setEncryptionKey}
              selectedAlgorithm={selectedAlgorithm}
            />
          </div>
        </section>

        <section className="cyberpunk-border">
          <div className="p-5 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
              <div className="text-center sm:text-left">
                <p className="label-gold mb-1.5">Représentation visuelle</p>
                <h2 className="font-display text-2xl text-paper">
                  {isProcessing ? 'Chiffrement en cours…' : 'Structure des données'}
                </h2>
              </div>

              <label className="inline-flex items-center gap-3 cursor-pointer self-center sm:self-auto">
                <span className="text-[0.68rem] uppercase tracking-[0.14em] text-paper-dim">Mode obfuscation</span>
                <span className="relative inline-flex">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={showVisualObfuscation}
                    onChange={() => setShowVisualObfuscation(!showVisualObfuscation)}
                  />
                  <span className="w-10 h-5 rounded-full bg-white/[0.06] border border-gold/25 peer-checked:border-gold/70 peer-checked:bg-gold/20 transition-colors duration-300" />
                  <span className={`absolute top-1 left-1 w-3 h-3 rounded-full bg-gold-soft shadow transition-transform duration-300 ${showVisualObfuscation ? 'translate-x-5' : ''}`} />
                </span>
              </label>
            </div>

            {showVisualObfuscation ? (
              <VisualObfuscation
                text={outputText}
                algorithm={selectedAlgorithm}
              />
            ) : (
              <Visualizer
                inputText={inputText}
                outputText={outputText}
                algorithm={selectedAlgorithm}
                isEncrypting={isEncrypting}
                isProcessing={isProcessing}
              />
            )}
          </div>
        </section>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <section className="cyberpunk-border">
          <div className="p-5 md:p-6">
            <div className="mb-5 text-center">
              <p className="label-gold mb-1.5">Sélection</p>
              <h2 className="font-display text-2xl text-paper">Algorithme</h2>
            </div>

            <AlgorithmSelector
              selectedAlgorithm={selectedAlgorithm}
              setSelectedAlgorithm={setSelectedAlgorithm}
            />
          </div>
        </section>

        <section className="cyberpunk-border">
          <div className="p-5 md:p-6">
            <p className="label-gold mb-1.5 text-center">À propos</p>
            <h3 className="font-display text-xl text-paper text-center mb-4">{info.label}</h3>
            <p className="text-sm text-paper-dim leading-relaxed text-center">
              {info.description}
            </p>
            <div className="mt-5 flex items-center justify-center gap-2">
              <span className="glass-chip">{info.status}</span>
              <span className="glass-chip">Résistance quantique · {info.quantum}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default BlackBox;
