"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { generateCode } from "./lib/session";

function HomeForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteCode = searchParams.get("code") ?? "";
  const [name, setName] = useState("");
  const [joinCode, setJoinCode] = useState(inviteCode);
  const [error, setError] = useState("");

  function handleNewGame() {
    if (!name.trim()) { setError("Enter your name first."); return; }
    const code = generateCode();
    router.push(`/game/${code}?name=${encodeURIComponent(name.trim())}`);
  }

  function handleJoinGame() {
    if (!name.trim()) { setError("Enter your name first."); return; }
    if (!joinCode.trim()) { setError("Enter a game code."); return; }
    const code = joinCode.trim().toUpperCase();
    router.push(`/game/${code}?name=${encodeURIComponent(name.trim())}`);
  }

  function clear() { setError(""); }

  return (
    <div className="wood-panel w-full max-w-sm flex flex-col gap-5 p-6">

      {/* Name */}
      <div className="flex flex-col gap-2">
        <label className="text-sm text-wood-text tracking-widest uppercase">
          Your name
        </label>
        <div className="wood-screen">
          <input
            type="text"
            placeholder="e.g. Jorge"
            value={name}
            onChange={(e) => { setName(e.target.value); clear(); }}
            className="wood-input"
          />
        </div>
      </div>

      {/* Code */}
      <div className="flex flex-col gap-2">
        <label className="text-sm text-wood-text tracking-widest uppercase">
          Game code
        </label>
        <div className="wood-screen">
          <input
            type="text"
            placeholder="ABCD"
            value={joinCode}
            onChange={(e) => { setJoinCode(e.target.value); clear(); }}
            className="wood-input uppercase tracking-[0.3em] text-center text-2xl"
            maxLength={4}
          />
        </div>
      </div>

      {/* Join — always primary when a code is present */}
      <button onClick={handleJoinGame} className="btn-green w-full py-3 text-xl">
        JOIN GAME
      </button>

      {!inviteCode && (
        <>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-wood-shadow" />
            <span className="text-wood-text text-sm tracking-widest">OR</span>
            <div className="flex-1 h-px bg-wood-shadow" />
          </div>

          <button onClick={handleNewGame} className="btn-wood w-full py-3 text-xl">
            NEW GAME
          </button>
        </>
      )}

      {error && (
        <p className="text-center text-sm text-[#f5a060]">{error}</p>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 bg-navy">
      <div className="wood-banner w-full max-w-sm px-6 py-4 text-center">
        <h1 className="text-4xl text-wood-text tracking-wide">SCOREBOARD</h1>
      </div>

      <Suspense>
        <HomeForm />
      </Suspense>
    </main>
  );
}
