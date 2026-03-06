"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useScoreboard } from "../../lib/useScoreboard";
import { getOrCreatePlayerId } from "../../lib/session";
import { CopyCode } from "./CopyCode";
import type { Player } from "../../lib/types";

export default function GamePage() {
  const { code } = useParams<{ code: string }>();
  const searchParams = useSearchParams();
  const playerName = searchParams.get("name") ?? "";

  const { state, connected, addPlayer, updateScore } = useScoreboard(code);

  const addedRef = useRef(false);
  useEffect(() => {
    if (connected && playerName && !addedRef.current) {
      addedRef.current = true;
      // Stable ID persisted in sessionStorage — safe to call on every refresh.
      // The server will ignore it if a player with this ID already exists.
      const playerId = getOrCreatePlayerId(code);
      addPlayer(playerId, playerName);
    }
  }, [connected, playerName, addPlayer, code]);

  return (
    <main className="flex min-h-screen flex-col items-center gap-6 p-4 bg-navy">

      {/* Title banner */}
      <div className="wood-banner w-full max-w-2xl flex items-center justify-between px-6 py-4">
        <Link href="/" className="text-3xl text-wood-text tracking-wide hover:opacity-75 transition-opacity">
          SCOREBOARD
        </Link>
        <div className="flex flex-col items-end gap-0.5">
          <CopyCode code={code} className="text-xl" />
          <span className="text-xs text-wood-text opacity-70">
            {connected ? "● live" : "○ connecting…"}
          </span>
        </div>
      </div>

      {/* Player grid — 1 col on mobile, 2 on sm+ */}
      <section className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-4">
        {state.players.length === 0 && connected && (
          <p className="col-span-full text-center text-score-text opacity-60 text-lg mt-8">
            Waiting for players…
          </p>
        )}
        {state.players.map((player) => (
          <PlayerCard
            key={player.id}
            player={player}
            onScore={(delta) => updateScore(player.id, delta)}
          />
        ))}
      </section>

      {/* Bottom bar */}
      <div className="wood-banner w-full max-w-2xl mt-auto flex items-center justify-center gap-3 px-6 py-3">
        <span className="text-wood-text text-sm tracking-widest uppercase opacity-80">
          Invite:
        </span>
        <CopyCode code={code} className="text-lg" />
      </div>

    </main>
  );
}

function PlayerCard({
  player,
  onScore,
}: {
  player: Player;
  onScore: (delta: number) => void;
}) {
  return (
    <div className="wood-panel flex flex-col items-center gap-4 p-5">
      {/* Player name */}
      <span className="text-wood-text text-xl tracking-widest uppercase">
        {player.name}
      </span>

      {/* Score screen */}
      <div className="wood-screen w-full flex items-center justify-center py-6">
        <span className="text-score-text text-7xl tabular-nums leading-none">
          {player.score}
        </span>
      </div>

      {/* +/- buttons */}
      <div className="flex gap-4 w-full">
        <button
          onClick={() => onScore(1)}
          className="btn-green flex-1 py-4 text-4xl"
          aria-label="Add point"
        >
          +
        </button>
        <button
          onClick={() => onScore(-1)}
          className="btn-red flex-1 py-4 text-4xl"
          aria-label="Remove point"
        >
          −
        </button>
      </div>
    </div>
  );
}
