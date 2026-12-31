import { useEffect } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { usePackStore } from '../state/packStore';
import { CardMesh } from './CardMesh';

export function CardStack() {
  const phase = usePackStore((s) => s.phase);
  const activeCards = usePackStore((s) => s.activeCards);
  const sweepingOutCards = usePackStore((s) => s.sweepingOutCards);
  const sweepVersion = usePackStore((s) => s.sweepVersion);
  const clearSweepingCards = usePackStore((s) => s.clearSweepingCards);

  // Trigger sweep-off audio and clean up swept meshes once their glide completes
  useEffect(() => {
    if (sweepingOutCards.length === 0) return;
    soundEngine.playSweepOff();
    const timer = window.setTimeout(() => {
      clearSweepingCards(sweepVersion);
    }, 820);
    return () => window.clearTimeout(timer);
  }, [sweepVersion, sweepingOutCards.length, clearSweepingCards]);

  const showActiveDeck =
    phase === 'CARDS_REVEALING' || phase === 'PACK_SUMMARY';

  return (
    <group>
      {showActiveDeck &&
        activeCards.map((instance) => (
          <CardMesh
            key={instance.instanceId}
            instance={instance}
            totalCards={activeCards.length}
          />
        ))}

      {sweepingOutCards.map((instance, idx) => (
        <CardMesh
          key={`sweep-${sweepVersion}-${instance.instanceId}`}
          instance={instance}
          totalCards={sweepingOutCards.length}
          sweepOut
          sweepDelay={idx * 0.03}
        />
      ))}
    </group>
  );
}
