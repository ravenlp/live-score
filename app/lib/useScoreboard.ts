import { useCallback, useEffect, useRef, useState } from "react";
import PartySocket from "partysocket";
import type { ClientMessage, GameState, ServerMessage } from "./types";

const PARTYKIT_HOST = process.env.NEXT_PUBLIC_PARTYKIT_HOST ?? "localhost:1999";

export function useScoreboard(sessionCode: string | null) {
  const [state, setState] = useState<GameState>({ players: [] });
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<PartySocket | null>(null);

  useEffect(() => {
    if (!sessionCode) return;

    const socket = new PartySocket({ host: PARTYKIT_HOST, room: sessionCode });
    socketRef.current = socket;

    socket.addEventListener("open", () => setConnected(true));
    socket.addEventListener("close", () => setConnected(false));

    socket.addEventListener("message", (event: MessageEvent) => {
      const msg = JSON.parse(event.data as string) as ServerMessage;
      if (msg.type === "STATE") setState(msg.state);
    });

    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, [sessionCode]);

  function send(msg: ClientMessage) {
    socketRef.current?.send(JSON.stringify(msg));
  }

  const addPlayer = useCallback((id: string, name: string) => {
    send({ type: "ADD_PLAYER", id, name });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateScore(playerId: string, delta: number) {
    // Optimistic update — apply locally before server round-trip
    setState((prev) => ({
      players: prev.players.map((p) =>
        p.id === playerId ? { ...p, score: p.score + delta } : p
      ),
    }));
    send({ type: "UPDATE_SCORE", playerId, delta });
  }

  return { state, connected, addPlayer, updateScore };
}
