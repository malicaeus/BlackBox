import React from 'react';
import { Github, ShieldCheck } from 'lucide-react';
import { APP_VERSION } from './StealthMode';

const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-gold/10 mt-10">
      <div className="w-full max-w-5xl mx-auto px-4 md:px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div className="flex items-center gap-2 text-paper-dim">
          <ShieldCheck className="w-4 h-4 text-gold" />
          <span className="font-body text-xs uppercase tracking-[0.14em]">Cryptographie open source</span>
        </div>

        <div className="flex items-center gap-6">
          <a
            href="https://github.com/malicaeus/BlackBox"
            className="flex items-center gap-1.5 text-paper-dim hover:text-gold transition-colors duration-300 font-body text-xs uppercase tracking-[0.14em]"
          >
            <Github className="w-4 h-4" />
            <span>Code source</span>
          </a>
          <span className="text-paper-dim/60 font-body text-xs uppercase tracking-[0.14em]">
            100&nbsp;% côté client
          </span>
          <span className="text-paper-dim/60 font-body text-xs uppercase tracking-[0.14em]">
            v{APP_VERSION}
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;