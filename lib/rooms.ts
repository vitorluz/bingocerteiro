import { randomUUID } from "node:crypto";
import { checkPattern, drawNext, generateCard, generateRoomCode, resolveTie } from "./bingo/engine";
import { apelidoDe } from "./bingo/apelidos";
import type {
  Card,
  Pattern,
  PlayerPublic,
  RoundPublic,
  Snapshot,
  StartRoundInput,
  TiebreakRoll,
  Winner,
} from "./bingo/types";
import { ROOM_NOT_FOUND } from "./bingo/types";

export interface Player {
  id: string;
  name: string;
  card: Card;
  connections: number;
}

export interface Round {
  id: number;
  pattern: Pattern;
  prizeName: string;
  excludePastWinners: boolean;
  autoDrawSeconds: number | null;
  autoDrawEnabled: boolean;
  status: "em-andamento" | "encerrada";
  winners: Winner[];
  tiebreak: TiebreakRoll[] | null;
}

export interface Room {
  code: string;
  hostToken: string;
  prizeName: string;
  players: Map<string, Player>;
  drawn: number[];
  round: Round | null;
  roundCounter: number;
  pastWinners: Set<string>;
  timer: ReturnType<typeof setInterval> | null;
  lastActivity: number;
}

export interface RoomEvents {
  snapshot(room: Room): void;
  ballDrawn(room: Room, payload: { number: number; nickname: string | null; drawn: number[]; remaining: number }): void;
  roundWon(room: Room, payload: { winners: Winner[]; pattern: Pattern; prizeName: string; tiebreak: TiebreakRoll[] | null }): void;
  playersUpdate(room: Room): void;
}

export class RoomError extends Error {}

const ROOM_TTL_MS = 2 * 60 * 60 * 1000;
const MIN_AUTO_SECONDS = 3;
const MAX_AUTO_SECONDS = 60 * 60;

export class RoomManager {
  private rooms = new Map<string, Room>();

  constructor(
    private events: RoomEvents,
    private rng: () => number = Math.random,
  ) {}

  /* ----------------------------- consultas ----------------------------- */

  get(code: string): Room | undefined {
    return this.rooms.get(String(code ?? "").toUpperCase());
  }

  exists(code: string): boolean {
    return this.get(code) !== undefined;
  }

  private require(code: string): Room {
    const room = this.get(code);
    if (!room) throw new RoomError(ROOM_NOT_FOUND);
    room.lastActivity = Date.now();
    return room;
  }

  private requireHost(code: string, hostToken: string): Room {
    const room = this.require(code);
    if (room.hostToken !== hostToken) throw new RoomError("Você não é o anfitrião desta sala");
    return room;
  }

  publicPlayers(room: Room): PlayerPublic[] {
    return [...room.players.values()].map((p) => ({
      id: p.id,
      name: p.name,
      connected: p.connections > 0,
      wonBefore: room.pastWinners.has(p.id),
    }));
  }

  publicRound(room: Room): RoundPublic | null {
    if (!room.round) return null;
    const { ...rest } = room.round;
    return rest;
  }

  snapshot(room: Room, playerId?: string): Snapshot {
    const snap: Snapshot = {
      code: room.code,
      prizeName: room.round?.prizeName ?? room.prizeName,
      drawn: [...room.drawn],
      round: this.publicRound(room),
      players: this.publicPlayers(room),
    };
    if (playerId) {
      const p = room.players.get(playerId);
      if (p) snap.card = p.card;
    }
    return snap;
  }

  /* ------------------------------ host -------------------------------- */

  create(prizeName: string): Room {
    let code = generateRoomCode(4, this.rng);
    while (this.rooms.has(code)) code = generateRoomCode(4, this.rng);
    const room: Room = {
      code,
      hostToken: randomUUID(),
      prizeName: prizeName.trim() || "Prêmio surpresa",
      players: new Map(),
      drawn: [],
      round: null,
      roundCounter: 0,
      pastWinners: new Set(),
      timer: null,
      lastActivity: Date.now(),
    };
    this.rooms.set(code, room);
    return room;
  }

  auth(code: string, hostToken: string): Room {
    return this.requireHost(code, hostToken);
  }

  startRound(code: string, hostToken: string, input: StartRoundInput): Room {
    const room = this.requireHost(code, hostToken);
    this.stopTimer(room);
    const autoDrawSeconds =
      input.autoDrawSeconds && input.autoDrawSeconds > 0
        ? Math.min(MAX_AUTO_SECONDS, Math.max(MIN_AUTO_SECONDS, Math.round(input.autoDrawSeconds)))
        : null;
    room.roundCounter += 1;
    room.drawn = [];
    room.prizeName = input.prizeName.trim() || room.prizeName;
    room.round = {
      id: room.roundCounter,
      pattern: input.pattern,
      prizeName: room.prizeName,
      excludePastWinners: input.excludePastWinners,
      autoDrawSeconds,
      autoDrawEnabled: autoDrawSeconds !== null,
      status: "em-andamento",
      winners: [],
      tiebreak: null,
    };
    // novas cartelas a cada rodada
    for (const p of room.players.values()) p.card = generateCard(this.rng);
    if (autoDrawSeconds) this.startTimer(room);
    this.events.snapshot(room);
    return room;
  }

  draw(code: string, hostToken: string): number | null {
    const room = this.requireHost(code, hostToken);
    return this.drawInternal(room);
  }

  private drawInternal(room: Room): number | null {
    if (!room.round || room.round.status !== "em-andamento") return null;
    const n = drawNext(room.drawn, this.rng);
    if (n === null) {
      this.finishRound(room, []);
      return null;
    }
    room.drawn.push(n);
    this.events.ballDrawn(room, {
      number: n,
      nickname: apelidoDe(n),
      drawn: [...room.drawn],
      remaining: 75 - room.drawn.length,
    });
    this.checkWinners(room);
    return n;
  }

  toggleAuto(code: string, hostToken: string, enabled: boolean): Room {
    const room = this.requireHost(code, hostToken);
    if (!room.round) throw new RoomError("Nenhuma rodada em andamento");
    room.round.autoDrawEnabled = enabled && room.round.autoDrawSeconds !== null;
    if (room.round.autoDrawEnabled) this.startTimer(room);
    else this.stopTimer(room);
    this.events.snapshot(room);
    return room;
  }

  endRound(code: string, hostToken: string): Room {
    const room = this.requireHost(code, hostToken);
    if (room.round && room.round.status === "em-andamento") this.finishRound(room, []);
    return room;
  }

  /* ----------------------------- jogadores ----------------------------- */

  join(code: string, name: string, playerId?: string): { room: Room; player: Player } {
    const room = this.require(code);
    const clean = name.trim().slice(0, 24);
    let player = playerId ? room.players.get(playerId) : undefined;
    if (!player) {
      if (!clean) throw new RoomError("Diga seu nome para entrar");
      if (room.players.size >= 500) throw new RoomError("Sala lotada");
      player = { id: randomUUID(), name: clean, card: generateCard(this.rng), connections: 0 };
      room.players.set(player.id, player);
    } else if (clean) {
      player.name = clean;
    }
    player.connections += 1;
    this.events.playersUpdate(room);
    return { room, player };
  }

  leave(code: string, playerId: string): void {
    const room = this.get(code);
    const p = room?.players.get(playerId);
    if (!room || !p) return;
    p.connections = Math.max(0, p.connections - 1);
    this.events.playersUpdate(room);
  }

  /* ------------------------------ interno ------------------------------ */

  private checkWinners(room: Room): void {
    const round = room.round;
    if (!round || round.status !== "em-andamento") return;
    const drawnSet = new Set(room.drawn);
    const candidates = [...room.players.values()].filter(
      (p) => !(round.excludePastWinners && room.pastWinners.has(p.id)) && checkPattern(p.card, drawnSet, round.pattern),
    );
    if (candidates.length === 0) return;
    this.finishRound(room, candidates);
  }

  private finishRound(room: Room, candidates: Player[]): void {
    const round = room.round;
    if (!round) return;
    this.stopTimer(room);
    round.status = "encerrada";
    round.autoDrawEnabled = false;
    if (candidates.length > 0) {
      let tiebreak: TiebreakRoll[] | null = null;
      let winner = candidates[0];
      if (candidates.length > 1) {
        const res = resolveTie(candidates, this.rng);
        winner = res.winner;
        tiebreak = res.rolls.map((r) => ({ playerId: r.item.id, name: r.item.name, roll: r.roll }));
      }
      round.tiebreak = tiebreak;
      round.winners = [{ playerId: winner.id, name: winner.name, card: winner.card }];
      room.pastWinners.add(winner.id);
      this.events.roundWon(room, {
        winners: round.winners,
        pattern: round.pattern,
        prizeName: round.prizeName,
        tiebreak,
      });
    }
    this.events.snapshot(room);
  }

  private startTimer(room: Room): void {
    this.stopTimer(room);
    const secs = room.round?.autoDrawSeconds;
    if (!secs) return;
    room.timer = setInterval(() => {
      if (!room.round || room.round.status !== "em-andamento" || !room.round.autoDrawEnabled) {
        this.stopTimer(room);
        return;
      }
      this.drawInternal(room);
    }, secs * 1000);
  }

  private stopTimer(room: Room): void {
    if (room.timer) clearInterval(room.timer);
    room.timer = null;
  }

  /** Remove salas sem atividade há mais de 2h. Retorna quantas removeu. */
  sweep(now = Date.now()): number {
    let n = 0;
    for (const [code, room] of this.rooms) {
      const anyoneConnected = [...room.players.values()].some((p) => p.connections > 0);
      if (!anyoneConnected && now - room.lastActivity > ROOM_TTL_MS) {
        this.stopTimer(room);
        this.rooms.delete(code);
        n++;
      }
    }
    return n;
  }
}
