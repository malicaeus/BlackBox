import React from 'react';
import { ShieldCheck } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="w-full border-b border-gold/10">
      <div className="w-full max-w-5xl mx-auto px-4 md:px-6 py-6 flex flex-col items-center text-center gap-3">
        <div className="flex items-center gap-2 text-gold/70">
          <span className="h-px w-8 bg-gold/30" />
          <span className="label-gold">Chiffrement de bout en bout</span>
          <span className="h-px w-8 bg-gold/30" />
        </div>

        <h1 className="font-display text-4xl md:text-5xl tracking-tight text-paper">
          Black<span className="italic text-gold">Box</span>
        </h1>

        <p className="max-w-md text-sm text-paper-dim font-body">
          Un coffre-fort cryptographique multi-algorithmes, entièrement exécuté dans votre navigateur.
        </p>

        <div
          className="glass-chip mt-1"
          title="Raccourci : Ctrl+Alt+S pour activer le mode furtif"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-gold" />
          <span>Mode furtif — Ctrl + Alt + S</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
