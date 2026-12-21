/** Mensagem única de sala inexistente, usada pelo servidor e pelo cliente. */
export const ROOM_NOT_FOUND = "Sala não encontrada";

/** Formato do código: 4 caracteres sem os ambíguos 0, O, 1 e I. */
export const ROOM_CODE_RE = /^[A-HJ-NP-Z2-9]{4}$/;

export type Pattern = "linha-horizontal" | "linha-vertical" | "cartela-cheia";

export const PATTERN_LABELS: Record<Pattern, string> = {
  "linha-horizontal": "Linha horizontal",
  "linha-vertical": "Linha vertical",
  "cartela-cheia": "Cartela cheia",
};

/** 5x5, [linha][coluna]; 0 = centro livre */
export type Card = number[][];

export type RoundStatus = "em-andamento" | "encerrada";

export interface Winner {
  playerId: string;
  name: string;
  card: Card;
  tiebreakRoll?: number;
}

export interface TiebreakRoll {
  playerId: string;
  name: string;
  roll: number;
}

export interface RoundPublic {
  id: number;
  pattern: Pattern;
  prizeName: string;
  excludePastWinners: boolean;
  autoDrawSeconds: number | null;
  autoDrawEnabled: boolean;
  status: RoundStatus;
  winners: Winner[];
  tiebreak: TiebreakRoll[] | null;
}

export interface PlayerPublic {
  id: string;
  name: string;
  connected: boolean;
  wonBefore: boolean;
}

export interface Snapshot {
  code: string;
  prizeName: string;
  drawn: number[];
  round: RoundPublic | null;
  players: PlayerPublic[];
  /** cartela do jogador que recebe o snapshot (ausente para host/telão) */
  card?: Card;
}

export interface StartRoundInput {
  pattern: Pattern;
  prizeName: string;
  excludePastWinners: boolean;
  autoDrawSeconds: number | null;
}

export type Ack<T> = (res: { ok: true; data: T } | { ok: false; error: string }) => void;

export interface ClientToServerEvents {
  "host:create": (input: { prizeName: string }, ack: Ack<{ code: string; hostToken: string }>) => void;
  "host:auth": (input: { code: string; hostToken: string }, ack: Ack<Snapshot>) => void;
  "host:startRound": (input: { code: string; hostToken: string } & StartRoundInput, ack: Ack<Snapshot>) => void;
  "host:draw": (input: { code: string; hostToken: string }, ack: Ack<{ number: number } | null>) => void;
  "host:toggleAuto": (input: { code: string; hostToken: string; enabled: boolean }, ack: Ack<Snapshot>) => void;
  "host:endRound": (input: { code: string; hostToken: string }, ack: Ack<Snapshot>) => void;
  "room:join": (input: { code: string; name: string; playerId?: string }, ack: Ack<{ playerId: string; snapshot: Snapshot }>) => void;
  "room:watch": (input: { code: string }, ack: Ack<Snapshot>) => void;
  "room:exists": (input: { code: string }, ack: Ack<{ exists: boolean }>) => void;
}

export interface ServerToClientEvents {
  "room:snapshot": (snapshot: Snapshot) => void;
  "ball:drawn": (payload: { number: number; nickname: string | null; drawn: number[]; remaining: number }) => void;
  "round:won": (payload: { winners: Winner[]; pattern: Pattern; prizeName: string; tiebreak: TiebreakRoll[] | null }) => void;
  "players:update": (payload: { players: PlayerPublic[] }) => void;
}
