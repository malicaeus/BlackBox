import React, { useEffect, useRef } from 'react';
import { Algorithm } from '../types/crypto';

interface VisualObfuscationProps {
  text: string;
  algorithm: Algorithm;
}

const GOLD_H = 38;   // hue for #c9a96e
const PLUM_H = 300;
const SAGE_H = 100;

const VisualObfuscation: React.FC<VisualObfuscationProps> = ({ text, algorithm }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !text) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      ctx.fillStyle = '#0f0d0b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      switch (algorithm) {
        case 'aes':
          generateCipherMatrix(ctx, canvas, text);
          break;
        case 'chacha':
          generateStreamPattern(ctx, canvas, text);
          break;
        case 'kyber':
          generateQuantumPattern(ctx, canvas, text);
          break;
        case 'custom':
          generateHybridPattern(ctx, canvas, text);
          break;
      }

      addNoiseOverlay(ctx, canvas);
      frameRef.current = requestAnimationFrame(render);
    };

    // Continuous rAF loop — previously this canvas only ever rendered a
    // single static frame per text/algorithm change, so the time-based
    // motion in each generator never actually played.
    frameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [text, algorithm]);

  // AES: data matrix built from the real ciphertext characters
  const generateCipherMatrix = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    text: string
  ) => {
    const charSize = 13;
    const cols = Math.floor(canvas.width / charSize);
    const rows = Math.floor(canvas.height / charSize);

    ctx.font = '11px "JetBrains Mono", monospace';

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const index = (i * cols + j) % text.length;
        const char = text.charAt(index);
        const charCode = text.charCodeAt(index);

        const opacity = 0.12 + (charCode % 128) / 400;
        ctx.fillStyle = `hsla(${GOLD_H}, 42%, 62%, ${opacity})`;
        ctx.fillText(char, j * charSize, i * charSize + 12);

        if ((i + j) % 5 === 0) {
          ctx.strokeStyle = `hsla(${GOLD_H}, 42%, 62%, 0.14)`;
          ctx.strokeRect(j * charSize, i * charSize, charSize * 2, charSize * 2);
        }
      }
    }
  };

  // ChaCha: flowing sinusoidal streams keyed by the ciphertext
  const generateStreamPattern = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    text: string
  ) => {
    const time = Date.now() / 1000;
    const sampleCount = Math.min(text.length, 24);

    for (let i = 0; i < sampleCount; i++) {
      const charCode = text.charCodeAt(i);
      const x = (i / sampleCount) * canvas.width;
      const amplitude = canvas.height / 5;
      const frequency = 0.015 + (charCode % 10) * 0.0008;
      const phase = time * 0.6 + i * 0.15;

      ctx.beginPath();
      ctx.strokeStyle = `hsla(${SAGE_H}, 28%, 55%, 0.28)`;
      ctx.lineWidth = 1.6;
      for (let j = 0; j < canvas.height; j += 3) {
        const waveX = x + Math.sin(j * frequency + phase) * amplitude;
        j === 0 ? ctx.moveTo(waveX, j) : ctx.lineTo(waveX, j);
      }
      ctx.stroke();
    }
  };

  // Kyber: lattice-style connections between points derived from the text
  const generateQuantumPattern = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    text: string
  ) => {
    const time = Date.now() / 1000;
    const points = [];
    for (let i = 0; i < Math.min(text.length, 40); i++) {
      const charCode = text.charCodeAt(i);
      points.push({
        x: (charCode * 17 + i * 5) % canvas.width,
        y: (charCode * 23 + i * 9) % canvas.height,
        value: charCode
      });
    }

    ctx.lineWidth = 1;
    for (let i = 0; i < points.length; i++) {
      const p1 = points[i];
      for (let j = i + 1; j < points.length; j++) {
        const p2 = points[j];
        const dx = p2.x - p1.x, dy = p2.y - p1.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 130) {
          const alpha = (1 - distance / 130) * 0.28;
          ctx.strokeStyle = `hsla(${PLUM_H}, 18%, 68%, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
      const pulse = 2.4 + Math.sin(time * 2 + i) * 1.2;
      ctx.fillStyle = `hsla(${PLUM_H}, 18%, 70%, 0.55)`;
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, pulse, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  // Custom: rotating layered rings, radius/hue driven by the ciphertext
  const generateHybridPattern = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    text: string
  ) => {
    const time = Date.now() / 1000;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    const layers = 4;
    for (let layer = 0; layer < layers; layer++) {
      const radius = Math.min(canvas.width, canvas.height) * (0.16 + layer * 0.1);
      const points = 8 + layer * 3;
      const rotation = time * (layer % 2 ? 0.14 : -0.14);

      ctx.beginPath();
      ctx.strokeStyle = `hsla(${GOLD_H}, 32%, 60%, 0.22)`;

      for (let i = 0; i < points; i++) {
        const angle = rotation + (i * Math.PI * 2) / points;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);

        if (i < text.length) {
          const charCode = text.charCodeAt(i);
          const pointRadius = 2 + (charCode % 4);
          ctx.fillStyle = `hsla(${GOLD_H}, 38%, 64%, 0.45)`;
          ctx.beginPath();
          ctx.arc(x, y, pointRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.closePath();
      ctx.stroke();
    }
  };

  // Subtle grain + scanlines so the pattern reads as generated texture
  const addNoiseOverlay = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement
  ) => {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * 8;
      data[i] = Math.min(255, Math.max(0, data[i] + noise));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise));
    }
    ctx.putImageData(imageData, 0, 0);

    for (let y = 0; y < canvas.height; y += 4) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
      ctx.fillRect(0, y, canvas.width, 1);
    }
  };

  return (
    <div className="rounded-xl border border-gold/12 bg-white/[0.015] h-64 overflow-hidden">
      {text ? (
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          style={{ display: 'block' }}
        ></canvas>
      ) : (
        <div className="flex items-center justify-center h-full px-6">
          <p className="text-center text-[0.7rem] uppercase tracking-[0.14em] text-paper-dim/60">
            Chiffrez un message pour générer l'obfuscation visuelle
          </p>
        </div>
      )}
    </div>
  );
};

export default VisualObfuscation;
