import { type CSSProperties, useEffect, useRef } from 'react';
import type { CardDefinition, CardFrameTreatment } from '../data/types';
import {
  renderCardBackToCanvas,
  renderCardFaceToCanvas,
  subscribeTextureRefresh,
} from '../render/cardCanvasRenderer';

interface BinderCardCanvasProps {
  card: CardDefinition;
  frameTreatment: CardFrameTreatment;
  isGildedFoil: boolean;
  side?: 'front' | 'back';
  width?: number;
  height?: number;
  className?: string;
  foilX?: number;
  foilY?: number;
}

export function BinderCardCanvas({
  card,
  frameTreatment,
  isGildedFoil,
  side = 'front',
  width = 360,
  height = 504,
  className = '',
  foilX = 0.35,
  foilY = 0.32,
}: BinderCardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let active = true;
    const draw = () => {
      if (!active || !canvasRef.current) return;
      if (side === 'back') {
        renderCardBackToCanvas(canvasRef.current, draw);
      } else {
        renderCardFaceToCanvas(canvasRef.current, card, frameTreatment, isGildedFoil, draw);
      }
    };

    draw();

    const unsubscribe = subscribeTextureRefresh(draw);

    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    if (fonts?.ready) {
      void fonts.ready.then(() => {
        if (active) draw();
      });
    }

    return () => {
      active = false;
      unsubscribe();
    };
  }, [card, frameTreatment, isGildedFoil, side, width, height]);

  const foilStyle = {
    '--foil-x': `${(foilX * 100).toFixed(1)}%`,
    '--foil-y': `${(foilY * 100).toFixed(1)}%`,
  } as CSSProperties;

  return (
    <div
      className={`binder-card-frame ${isGildedFoil && side === 'front' ? 'is-foil' : ''} ${className}`}
      style={foilStyle}
    >
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="binder-card-canvas"
        aria-label={side === 'back' ? 'Ink & Ember card back' : card.name}
      />
      {isGildedFoil && side === 'front' && (
        <span className="binder-card-foil-sheen" aria-hidden="true" />
      )}
    </div>
  );
}
