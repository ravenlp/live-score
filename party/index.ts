import type * as Party from "partykit/server";
import type { ClientMessage, GameState, Player } from "../app/lib/types";

export default class ScoreboardParty implements Party.Server {
  private state: GameState = { players: [] };

  constructor(readonly room: Party.Room) {}

  private sync(conn: Party.Connection) {
    conn.send(JSON.stringify({ type: "STATE", state: this.state }));
  }

  private broadcast() {
    this.room.broadcast(JSON.stringify({ type: "STATE", state: this.state }));
  }

  onConnect(conn: Party.Connection) {
    this.sync(conn);
  }

  onMessage(message: string) {
    const msg = JSON.parse(message) as ClientMessage;

    switch (msg.type) {
      case "ADD_PLAYER": {
        // Idempotent: skip if a player with this ID already exists (e.g. on page refresh)
        const alreadyExists = this.state.players.some((p) => p.id === msg.id);
        if (alreadyExists) return;

        const player: Player = { id: msg.id, name: msg.name, score: 0 };
        this.state.players.push(player);
        break;
      }

      case "UPDATE_SCORE": {
        const player = this.state.players.find((p) => p.id === msg.playerId);
        if (player) player.score += msg.delta;
        break;
      }
    }

    this.broadcast();
  }
}
