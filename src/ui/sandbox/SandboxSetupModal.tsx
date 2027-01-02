import { useState } from 'react';
import { HOME_HEARTHS, STARTER_DECKS } from '../../data/starterDecks';
import { DOMAIN_META } from '../../data/types';
import type { MatchOptions, SeatController, SeatSetupConfig } from '../../game/matchTypes';

interface SandboxSetupModalProps {
  initialSeats: SeatSetupConfig[];
  initialOptions: MatchOptions;
  hasExistingMatch: boolean;
  onStart: (seats: SeatSetupConfig[], options: MatchOptions) => void;
  onCancel: () => void;
}

export function SandboxSetupModal({
  initialSeats,
  initialOptions,
  hasExistingMatch,
  onStart,
  onCancel,
}: SandboxSetupModalProps) {
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(
    (initialSeats.length >= 2 && initialSeats.length <= 4 ? initialSeats.length : 2) as 2 | 3 | 4,
  );
  const [seats, setSeats] = useState<SeatSetupConfig[]>(() => {
    const filled: SeatSetupConfig[] = [];
    for (let i = 0; i < 4; i++) {
      filled.push(
        initialSeats[i]
          ? { ...initialSeats[i] }
          : {
              seatIndex: i,
              controller: i === 0 ? 'human' : 'ai',
              deckId: STARTER_DECKS[i % STARTER_DECKS.length].id,
            },
      );
    }
    return filled;
  });
  const [seat2BonusMode2p, setSeat2BonusMode2p] = useState<'hand6' | 'stability2'>(
    initialOptions.seat2BonusMode2p ?? 'hand6',
  );
  const [mistTideVariant, setMistTideVariant] = useState<boolean>(
    Boolean(initialOptions.mistTideVariant),
  );

  const updateSeat = (idx: number, patch: Partial<SeatSetupConfig>) => {
    setSeats((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, ...patch, seatIndex: idx } : s)),
    );
  };

  const handleLaunch = () => {
    const active = seats.slice(0, playerCount).map((s, idx) => ({ ...s, seatIndex: idx }));
    onStart(active, {
      seed: Math.floor(Date.now() & 0xfffff),
      seat2BonusMode2p,
      mistTideVariant,
    });
  };

  return (
    <div className="sb-modal-backdrop" role="dialog" aria-modal="true" aria-label="Sandbox Match Setup">
      <div className="sb-modal">
        <h2>Frontier Match Setup</h2>
        <p>
          Configure a 2–4 player greybox rules playtest using the 4 canonical 40-card Starter Decks
          to test Ember Core ramp (1→10), Overbuild (-2 Ember), and the 20 Prosperity vs. Hearth Collapse race.
        </p>

        <div className="sb-setup-row">
          <span>Table Size:</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {([2, 3, 4] as const).map((cnt) => (
              <button
                key={cnt}
                id={`btn-setup-players-${cnt}`}
                type="button"
                className={`sb-btn ${playerCount === cnt ? 'is-primary' : ''}`}
                onClick={() => setPlayerCount(cnt)}
              >
                {cnt} Players
              </button>
            ))}
          </div>
        </div>

        <div className="sb-setup-seats">
          {seats.slice(0, playerCount).map((seat, idx) => {
            const deck = STARTER_DECKS.find((d) => d.id === seat.deckId) ?? STARTER_DECKS[0];
            const hearth = HOME_HEARTHS.find((h) => h.id === deck.hearthId);
            const catchUpLabel =
              playerCount === 2
                ? idx === 0
                  ? 'Bell · 5 cards · +0 HP'
                  : seat2BonusMode2p === 'hand6'
                    ? '6 cards · +0 HP'
                    : '5 cards · +2 HP'
                : idx === 0
                  ? 'Bell · 5 cards · +0 HP'
                  : idx === 1
                    ? '5 cards · +2 HP'
                    : '6 cards · +2 HP';

            return (
              <div key={idx} className="sb-setup-seat-card">
                <div className="sb-setup-row">
                  <strong style={{ fontFamily: 'var(--font-display)', fontSize: '0.74rem' }}>
                    Seat {idx + 1}
                  </strong>
                  <span style={{ fontSize: '0.68rem', color: 'var(--brass-bright)' }}>
                    {catchUpLabel}
                  </span>
                </div>

                <div className="sb-setup-row">
                  <label htmlFor={`sel-deck-${idx}`}>Deck</label>
                  <select
                    id={`sel-deck-${idx}`}
                    className="sb-select"
                    value={seat.deckId}
                    onChange={(e) => updateSeat(idx, { deckId: e.target.value })}
                  >
                    {STARTER_DECKS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.primaryDomain}+{d.secondaryDomain})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sb-setup-row">
                  <label htmlFor={`sel-ctrl-${idx}`}>Controller</label>
                  <select
                    id={`sel-ctrl-${idx}`}
                    className="sb-select"
                    value={seat.controller}
                    onChange={(e) =>
                      updateSeat(idx, { controller: e.target.value as SeatController })
                    }
                  >
                    <option value="human">Human</option>
                    <option value="ai">AI Bot</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', fontSize: '0.68rem' }}>
                  <span
                    className="sb-kw"
                    style={{
                      background: DOMAIN_META[deck.primaryDomain].badgeBg,
                      borderColor: DOMAIN_META[deck.primaryDomain].badgeBorder,
                    }}
                  >
                    {deck.primaryDomain}
                  </span>
                  <span
                    className="sb-kw"
                    style={{
                      background: DOMAIN_META[deck.secondaryDomain].badgeBg,
                      borderColor: DOMAIN_META[deck.secondaryDomain].badgeBorder,
                    }}
                  >
                    {deck.secondaryDomain}
                  </span>
                  {hearth && (
                    <span className="sb-kw">
                      {hearth.name} ({hearth.stability} HP)
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="sb-setup-row">
          <label htmlFor="sel-seat2-mode">2p Seat 2 Catch-Up:</label>
          <select
            id="sel-seat2-mode"
            className="sb-select"
            value={seat2BonusMode2p}
            onChange={(e) => setSeat2BonusMode2p(e.target.value as 'hand6' | 'stability2')}
          >
            <option value="hand6">6 opening cards (+0 Stability)</option>
            <option value="stability2">5 opening cards (+2 Stability)</option>
          </select>
        </div>

        <label className="sb-setup-row" style={{ justifyContent: 'flex-start', cursor: 'pointer' }}>
          <input
            id="chk-mist-tide"
            type="checkbox"
            checked={mistTideVariant}
            onChange={(e) => setMistTideVariant(e.target.checked)}
          />
          <span>Enable experimental Dusk Mist Tide weather shifts (every 2 rounds)</span>
        </label>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
          {hasExistingMatch && (
            <button id="btn-setup-cancel" type="button" className="sb-btn" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button
            id="btn-setup-start"
            type="button"
            className="sb-btn is-primary"
            onClick={handleLaunch}
          >
            Start Match
          </button>
        </div>
      </div>
    </div>
  );
}
