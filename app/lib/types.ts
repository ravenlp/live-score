export interface Player {
  id: string;
  name: string;
  score: number;
}

export interface GameState {
  players: Player[];
}

// Messages client -> server
export type ClientMessage =
  | { type: "ADD_PLAYER"; id: string; name: string }
  | { type: "UPDATE_SCORE"; playerId: string; delta: number };

// Messages server -> client
export type ServerMessage = { type: "STATE"; state: GameState };
