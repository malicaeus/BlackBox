import React, { useState } from 'react';
import { Lock, Unlock, RefreshCw, Copy, Check, ArrowRight } from 'lucide-react';
import * as cryptoService from '../services/crypto';
import { Algorithm } from '../types/crypto';

interface EncryptorProps {
  inputText: string;
  setInputText: (text: string) => void;
  outputText: string;
  setOutputText: (text: string) => void;
  isEncrypting: boolean;
  setIsEncrypting: (isEncrypting: boolean) => void;
  isProcessing: boolean;
  setIsProcessing: (isProcessing: boolean) => void;
  encryptionKey: string;
  setEncryptionKey: (key: string) => void;
  selectedAlgorithm: Algorithm;
}

// Keeps the processing state visible long enough for the visualizer to
// actually show something, even when the underlying WebCrypto call
// resolves in a handful of milliseconds. The call itself is never delayed
// or faked — only the minimum time the UI reports "processing" is floored.
const MIN_VISIBLE_PROCESSING_MS = 650;

const Encryptor: React.FC<EncryptorProps> = ({
  inputText,
  setInputText,
  outputText,
  setOutputText,
  isEncrypting,
  setIsEncrypting,
  isProcessing,
  setIsProcessing,
  encryptionKey,
  setEncryptionKey,
  selectedAlgorithm
}) => {
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleProcess = async () => {
    if (!inputText || !encryptionKey || isProcessing) return;

    setError(null);
    setOutputText('');
    setIsProcessing(true);

    const startedAt = Date.now();

    try {
      const result = isEncrypting
        ? await cryptoService.encrypt(inputText, encryptionKey, selectedAlgorithm)
        : await cryptoService.decrypt(inputText, encryptionKey, selectedAlgorithm);

      if (!result.success || !result.result) {
        throw new Error(result.error || "Échec de l'opération");
      }

      const elapsed = Date.now() - startedAt;
      if (elapsed < MIN_VISIBLE_PROCESSING_MS) {
        await new Promise((resolve) => setTimeout(resolve, MIN_VISIBLE_PROCESSING_MS - elapsed));
      }

      setOutputText(result.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Échec de l'opération");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // Calculate password strength
  const calculatePasswordStrength = (password: string): {
    score: number;
    color: string;
    label: string;
  } => {
    let score = 0;

    if (password.length >= 20) score += 5;
    else if (password.length >= 16) score += 4;
    else if (password.length >= 12) score += 3;
    else if (password.length >= 8) score += 2;
    else if (password.length >= 6) score += 1;

    if (/[A-Z]/.test(password)) score += 2;
    if (/[a-z]/.test(password)) score += 2;
    if (/[0-9]/.test(password)) score += 2;
    if (/[^A-Za-z0-9]/.test(password)) score += 2;

    if (/[!@#$%^&*()_+={}\[\]|\\:";'<>?,.\/~`]/.test(password)) score += 2;
    if (/[À-ÿ]/.test(password)) score += 1;
    if (password.length >= 24) score += 2;
    if (password.length >= 32) score += 2;

    if (!/(.)\1{2,}/.test(password)) score += 2;
    if (!/(.)\1/.test(password)) score += 1;

    if (/[a-z].*[A-Z]|[A-Z].*[a-z]/.test(password) && password.length >= 8) score += 2;

    if (/[0-9]/.test(password) && !/\d+$/.test(password)) score += 1;

    if (/(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9])/.test(password)) score += 3;

    const charTypes = [
      /[a-z]/.test(password),
      /[A-Z]/.test(password),
      /[0-9]/.test(password),
      /[!@#$%^&*()_+={}\[\]|\\:";'<>?,.\/~`]/.test(password),
      /[À-ÿ]/.test(password)
    ].filter(Boolean).length;
    if (charTypes >= 4) score += 2;

    const hasSequential = /(?:abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|123|234|345|456|567|678|789|012|987|876|765|654|543|432|321|210)/i.test(password);
    if (hasSequential) score -= 4;

    const commonPatterns = /(?:password|passwd|pass|123456|654321|qwerty|azerty|admin|login|welcome|letmein|monkey|dragon|master|shadow|abc123|123abc|password123|admin123|root|user|guest|test|demo|sample|example|default|temp|temporary)/i;
    if (commonPatterns.test(password)) score -= 6;

    const keyboardPatterns = /(?:qwer|wert|erty|rtyu|tyui|yuio|uiop|asdf|sdfg|dfgh|fghj|ghjk|hjkl|zxcv|xcvb|cvbn|vbnm|1234|2345|3456|4567|5678|6789|7890|0987|9876|8765|7654|6543|5432|4321|3210)/i;
    if (keyboardPatterns.test(password)) score -= 4;

    const datePatterns = /(?:19\d{2}|20\d{2}|21\d{2}|\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}|\d{8})/;
    if (datePatterns.test(password)) score -= 3;

    const phonePatterns = /(?:\d{10}|\d{3}[-.\s]?\d{3}[-.\s]?\d{4}|\+\d{1,3}[-.\s]?\d{3,4}[-.\s]?\d{3,4}[-.\s]?\d{3,4})/;
    if (phonePatterns.test(password)) score -= 3;

    const repetitivePatterns = /(.{2,})\1{2,}/;
    if (repetitivePatterns.test(password)) score -= 3;

    if (password === password.toLowerCase() || password === password.toUpperCase()) {
      if (password.length > 6) score -= 2;
    }

    if (/^\d+$/.test(password) || /^[a-zA-Z]+$/i.test(password)) {
      if (password.length > 6) score -= 3;
    }

    const personalPatterns = /(?:john|jane|mike|sarah|david|maria|alex|chris|admin|user|guest|[a-z]+\d{1,4}$|^\d{1,4}[a-z]+)/i;
    if (personalPatterns.test(password)) score -= 2;

    score = Math.max(0, score);

    if (password.length < 6) score = Math.max(0, score - 5);
    if (password.length < 4) score = 0;

    switch (true) {
      case score === 0:
        return { score, color: '#8f4a43', label: 'Très faible' };
      case score <= 3:
        return { score, color: '#b56f66', label: 'Faible' };
      case score <= 6:
        return { score, color: '#c08464', label: 'Médiocre' };
      case score <= 10:
        return { score, color: '#cd9c6a', label: 'Correcte' };
      case score <= 14:
        return { score, color: '#d9c08b', label: 'Modérée' };
      case score <= 18:
        return { score, color: '#c3c084', label: 'Bonne' };
      case score <= 22:
        return { score, color: '#a9bf8d', label: 'Forte' };
      case score <= 26:
        return { score, color: '#93aa8d', label: 'Très forte' };
      default:
        return { score, color: '#c9a96e', label: 'Exceptionnelle' };
    }
  };

  const strength = calculatePasswordStrength(encryptionKey);
  const strengthSegments = 7;
  const activeSegments = Math.ceil((strength.score / 30) * strengthSegments);

  return (
    <div className="space-y-5">
      <div className="flex justify-center">
        <div className="inline-flex items-center rounded-lg border border-gold/20 bg-white/[0.02] p-1 gap-1">
          <button
            className={`flex items-center gap-1.5 rounded-md px-4 py-2 font-body text-xs font-medium uppercase tracking-[0.12em] transition-all duration-300 ${
              isEncrypting ? 'bg-gold text-ink' : 'text-paper-dim hover:text-paper'
            }`}
            onClick={() => setIsEncrypting(true)}
          >
            <Lock className="w-3.5 h-3.5" />
            Chiffrer
          </button>
          <button
            className={`flex items-center gap-1.5 rounded-md px-4 py-2 font-body text-xs font-medium uppercase tracking-[0.12em] transition-all duration-300 ${
              !isEncrypting ? 'bg-gold text-ink' : 'text-paper-dim hover:text-paper'
            }`}
            onClick={() => setIsEncrypting(false)}
          >
            <Unlock className="w-3.5 h-3.5" />
            Déchiffrer
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-[0.68rem] uppercase tracking-[0.14em] text-gold-dim mb-1.5">
            Clé de chiffrement
          </label>
          <div className="space-y-2">
            <input
              type="password"
              value={encryptionKey}
              onChange={(e) => setEncryptionKey(e.target.value)}
              className="cyber-input"
              placeholder="Saisissez votre clé"
            />
            {encryptionKey && (
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <div className="flex-1 grid grid-cols-7 gap-1">
                    {Array.from({ length: strengthSegments }).map((_, i) => (
                      <div
                        key={i}
                        className="h-1 rounded-full transition-all duration-300"
                        style={{
                          backgroundColor: i < activeSegments ? strength.color : 'rgba(255, 255, 255, 0.08)'
                        }}
                      />
                    ))}
                  </div>
                  <span
                    className="ml-3 text-[0.68rem] uppercase tracking-[0.1em]"
                    style={{ color: strength.color }}
                  >
                    {strength.label}
                  </span>
                </div>
                {strength.score < 4 && (
                  <div className="text-[0.68rem] text-paper-dim/70">
                    Astuce&nbsp;: mélangez majuscules, minuscules, chiffres et symboles.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-[0.68rem] uppercase tracking-[0.14em] text-gold-dim mb-1.5">
            {isEncrypting ? 'Texte en clair' : 'Texte chiffré'}
          </label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="cyber-input h-32 resize-none font-data text-sm"
            placeholder={isEncrypting ? 'Saisissez le texte à chiffrer…' : 'Collez le texte à déchiffrer…'}
          />
        </div>

        {error && (
          <div className="rounded-lg border border-cyber-red/40 bg-cyber-red/10 px-3 py-2 text-sm text-cyber-red">
            {error}
          </div>
        )}

        <div className="flex justify-center pt-1">
          <button
            className="btn-primary min-w-[10rem]"
            onClick={handleProcess}
            disabled={isProcessing || !inputText || !encryptionKey}
          >
            {isProcessing ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
            {isEncrypting ? 'Chiffrer' : 'Déchiffrer'}
          </button>
        </div>

        {outputText && (
          <div className="animate-fade-up">
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[0.68rem] uppercase tracking-[0.14em] text-gold-dim">
                {isEncrypting ? 'Résultat chiffré' : 'Résultat déchiffré'}
              </label>
              <button
                onClick={handleCopyToClipboard}
                className="text-paper-dim hover:text-gold transition-colors duration-200"
                title="Copier dans le presse-papiers"
              >
                {copied ? <Check className="w-4 h-4 text-cyber-green" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <div className="rounded-lg border border-gold/15 bg-white/[0.02] p-3 font-data text-sm text-paper break-all overflow-x-auto">
              {outputText}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Encryptor;
