import React, { useEffect, useRef } from 'react';
import { Algorithm } from '../types/crypto';

interface VisualizerProps {
  inputText: string;
  outputText: string;
  algorithm: Algorithm;
  isEncrypting: boolean;
  isProcessing: boolean;
}

// Palette matches the app's gold / glass identity instead of neon.
const GOLD = '201, 169, 110';     // #c9a96e
const PLUM = '169, 152, 174';     // #a998ae
const SAGE = '147, 170, 141';     // #93aa8d
const CREAM = '244, 239, 228';    // #f4efe4

const Visualizer: React.FC<VisualizerProps> = ({
  inputText,
  outputText,
  algorithm,
  isEncrypting,
  isProcessing
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.clientWidth * (window.devicePixelRatio || 1);
      canvas.height = canvas.clientHeight * (window.devicePixelRatio || 1);
      ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      switch (algorithm) {
        case 'aes':
          drawAes(ctx, w, h, inputText, isEncrypting, isProcessing);
          break;
        case 'chacha':
          drawChaCha(ctx, w, h, inputText, isProcessing);
          break;
        case 'kyber':
          drawKyber(ctx, w, h, inputText, isProcessing);
          break;
        case 'custom':
          drawCustom(ctx, w, h, inputText, isProcessing);
          break;
      }

      frameRef.current = requestAnimationFrame(render);
    };

    // This is the fix for the non-functional visualizer: previously the
    // canvas only redrew on prop change, so "processing" animations never
    // actually played. A real rAF loop now drives continuous motion whose
    // speed and intensity respond to isProcessing.
    frameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [inputText, outputText, algorithm, isEncrypting, isProcessing]);

  // AES — block grid, one cell per 16-byte block, rotating while processing
  const drawAes = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    input: string,
    isEncrypting: boolean,
    isProcessing: boolean
  ) => {
    const blockSize = 34;
    const margin = 8;
    const numBlocks = Math.max(1, Math.min(Math.ceil(input.length / 16), 48));
    const cols = Math.min(Math.ceil(Math.sqrt(numBlocks)), 8);
    const rows = Math.ceil(numBlocks / cols);

    const gridWidth = cols * (blockSize + margin) - margin;
    const gridHeight = rows * (blockSize + margin) - margin;
    const startX = (w - gridWidth) / 2;
    const startY = (h - gridHeight) / 2;

    const time = Date.now() / 1000;
    const speed = isProcessing ? 3 : 0.6;
    const color = isEncrypting ? GOLD : PLUM;

    if (isProcessing) {
      ctx.strokeStyle = `rgba(${color}, 0.18)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < numBlocks - 1; i++) {
        const c1 = i % cols, r1 = Math.floor(i / cols);
        const c2 = (i + 1) % cols, r2 = Math.floor((i + 1) / cols);
        ctx.moveTo(startX + c1 * (blockSize + margin) + blockSize / 2, startY + r1 * (blockSize + margin) + blockSize / 2);
        ctx.lineTo(startX + c2 * (blockSize + margin) + blockSize / 2, startY + r2 * (blockSize + margin) + blockSize / 2);
      }
      ctx.stroke();
    }

    for (let i = 0; i < numBlocks; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (blockSize + margin);
      const y = startY + row * (blockSize + margin);

      ctx.save();
      ctx.translate(x + blockSize / 2, y + blockSize / 2);
      ctx.rotate((Math.sin(time * speed + i) * Math.PI) / (isProcessing ? 10 : 40));
      const scale = 1 + Math.sin(time * speed * 1.4 + i) * (isProcessing ? 0.08 : 0.02);
      ctx.scale(scale, scale);

      const progress = Math.sin(time * speed + i) * 0.5 + 0.5;
      const alpha = 0.16 + progress * (isProcessing ? 0.5 : 0.22);

      ctx.beginPath();
      const r = 6;
      ctx.moveTo(-blockSize / 2 + r, -blockSize / 2);
      ctx.arcTo(blockSize / 2, -blockSize / 2, blockSize / 2, blockSize / 2, r);
      ctx.arcTo(blockSize / 2, blockSize / 2, -blockSize / 2, blockSize / 2, r);
      ctx.arcTo(-blockSize / 2, blockSize / 2, -blockSize / 2, -blockSize / 2, r);
      ctx.arcTo(-blockSize / 2, -blockSize / 2, blockSize / 2, -blockSize / 2, r);
      ctx.closePath();
      ctx.fillStyle = `rgba(${color}, ${alpha})`;
      ctx.strokeStyle = `rgba(${color}, 0.55)`;
      ctx.lineWidth = 1;
      ctx.fill();
      ctx.stroke();

      if (input.length) {
        const blockText = input.substr(i * 16, 16) || input;
        const charCode = blockText.charCodeAt(0) || 0;
        const pattern = charCode % 4;
        ctx.strokeStyle = `rgba(${CREAM}, 0.5)`;
        ctx.lineWidth = 1;
        const s = blockSize / 3.2;
        if (pattern === 0) {
          ctx.beginPath();
          ctx.moveTo(-s, -s); ctx.lineTo(s, s);
          ctx.moveTo(s, -s); ctx.lineTo(-s, s);
          ctx.stroke();
        } else if (pattern === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, s, 0, Math.PI * 2);
          ctx.stroke();
        } else if (pattern === 2) {
          ctx.strokeRect(-s, -s, s * 2, s * 2);
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -s); ctx.lineTo(s, 0); ctx.lineTo(0, s); ctx.lineTo(-s, 0);
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  };

  // ChaCha — orbiting state nodes with per-bit particles from the real input
  const drawChaCha = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    input: string,
    isProcessing: boolean
  ) => {
    const time = Date.now() / 1000;
    const centerX = w / 2;
    const centerY = h / 2;
    const radius = Math.min(w, h) / 3.1;
    const speed = isProcessing ? 0.6 : 0.15;

    ctx.strokeStyle = `rgba(${SAGE}, 0.35)`;
    ctx.lineWidth = 1.4;

    const nodes: { x: number; y: number }[] = [];
    for (let i = 0; i < 4; i++) {
      const angle = (time * (i + 1) * speed) % (Math.PI * 2);
      const x = centerX + Math.cos(angle) * radius * 0.82;
      const y = centerY + Math.sin(angle) * radius * 0.82;
      nodes.push({ x, y });

      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.stroke();

      if (input) {
        const charCode = input.charCodeAt(i % input.length);
        for (let j = 0; j < 8; j++) {
          const bit = (charCode >> j) & 1;
          const bitAngle = (j / 8) * Math.PI * 2 + angle;
          const bx = x + Math.cos(bitAngle) * 21;
          const by = y + Math.sin(bitAngle) * 21;
          ctx.fillStyle = bit ? `rgba(${SAGE}, 0.9)` : `rgba(${SAGE}, 0.15)`;
          ctx.beginPath();
          ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.strokeStyle = `rgba(${SAGE}, 0.18)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
      }
    }
    ctx.stroke();

    if (input) {
      const particles = Math.min(input.length, 28);
      for (let i = 0; i < particles; i++) {
        const t = (time * (isProcessing ? 0.9 : 0.3) + i * 0.1) % 1;
        const angle = (i / particles) * Math.PI * 2;
        const x = centerX + Math.cos(angle) * radius * t;
        const y = centerY + Math.sin(angle) * radius * t;
        ctx.fillStyle = `rgba(${SAGE}, ${(1 - t) * 0.8})`;
        ctx.beginPath();
        ctx.arc(x, y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  // Kyber — lattice grid with connected points derived from the input
  const drawKyber = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    input: string,
    isProcessing: boolean
  ) => {
    const time = Date.now() / 1000;
    const gridSize = 10;
    const cellW = w / gridSize;
    const cellH = h / gridSize;

    ctx.strokeStyle = `rgba(${PLUM}, 0.12)`;
    ctx.lineWidth = 1;
    for (let i = 0; i <= gridSize; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellW, 0); ctx.lineTo(i * cellW, h);
      ctx.moveTo(0, i * cellH); ctx.lineTo(w, i * cellH);
      ctx.stroke();
    }

    if (!input) return;

    const points = [];
    const count = Math.min(input.length * 2, 40);
    for (let i = 0; i < count; i++) {
      const charCode = input.charCodeAt(i % input.length);
      const x = ((charCode * 17 + i * 7) % gridSize) * cellW + cellW / 2;
      const y = ((charCode * 23 + i * 11) % gridSize) * cellH + cellH / 2;
      points.push({ x, y, charCode });
    }

    if (isProcessing) {
      ctx.strokeStyle = `rgba(${PLUM}, 0.28)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i], p2 = points[i + 1];
        const progress = (Math.sin(time * 1.6 + i) + 1) / 2;
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p1.x + (p2.x - p1.x) * progress, p1.y + (p2.y - p1.y) * progress);
      }
      ctx.stroke();
    }

    points.forEach((point, i) => {
      const size = 3 + Math.sin(time * (isProcessing ? 2.4 : 0.8) + i) * 1.4;
      ctx.fillStyle = `rgba(${PLUM}, 0.85)`;
      ctx.beginPath();
      ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
      ctx.fill();

      if (isProcessing) {
        for (let j = 0; j < 3; j++) {
          const angle = (j / 3) * Math.PI * 2 + time * 1.6;
          const r = 8 + Math.sin(time * 3 + i) * 3;
          ctx.fillStyle = `rgba(${PLUM}, 0.18)`;
          ctx.beginPath();
          ctx.arc(point.x + Math.cos(angle) * r, point.y + Math.sin(angle) * r, size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
  };

  // Custom — layered radial pattern; layer count and hue derive from input
  const drawCustom = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    input: string,
    isProcessing: boolean
  ) => {
    const time = Date.now() / 1000;
    const centerX = w / 2;
    const centerY = h / 2;
    const maxRadius = Math.min(centerX, centerY) * 0.82;

    if (!input) return;

    const layers = Math.min(input.length, 6);
    const angleStep = (Math.PI * 2) / layers;

    for (let layer = 0; layer < layers; layer++) {
      const radius = maxRadius * (1 - layer / layers);
      const baseAngle = time * (layer % 2 ? 0.28 : -0.28) * (isProcessing ? 2 : 1) + layer * angleStep;
      const arms = 5 + layer;

      ctx.strokeStyle = `rgba(${GOLD}, ${0.5 - layer * 0.05})`;
      ctx.lineWidth = 1.4;

      for (let arm = 0; arm < arms; arm++) {
        const angle = baseAngle + (arm * Math.PI * 2) / arms;
        const x1 = centerX + Math.cos(angle) * radius * 0.5;
        const y1 = centerY + Math.sin(angle) * radius * 0.5;
        const x2 = centerX + Math.cos(angle) * radius;
        const y2 = centerY + Math.sin(angle) * radius;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        if (isProcessing) {
          const progress = (time * 1.6) % 1;
          const px = x1 + (x2 - x1) * progress;
          const py = y1 + (y2 - y1) * progress;
          ctx.fillStyle = `rgba(${GOLD}, ${1 - progress})`;
          ctx.beginPath();
          ctx.arc(px, py, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  };

  return (
    <div className="rounded-xl border border-gold/12 bg-white/[0.015] h-64 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ display: 'block' }}
      ></canvas>
      {!inputText && (
        <div className="relative -mt-64 h-64 flex items-center justify-center pointer-events-none">
          <p className="text-center text-[0.7rem] uppercase tracking-[0.14em] text-paper-dim/60">
            Saisissez un texte pour visualiser la structure
          </p>
        </div>
      )}
    </div>
  );
};

export default Visualizer;
