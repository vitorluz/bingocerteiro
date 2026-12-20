import { test } from "node:test";
import assert from "node:assert/strict";
import { RoomManager, type RoomEvents } from "./rooms";

function harness() {
  const log: { type: string; payload?: unknown }[] = [];
  const events: RoomEvents = {
    snapshot: () => log.push({ type: "snapshot" }),
    ballDrawn: (_r, p) => log.push({ type: "ball", payload: p }),
    roundWon: (_r, p) => log.push({ type: "won", payload: p }),
    playersUpdate: () => log.push({ type: "players" }),
  };
  return { log, mgr: new RoomManager(events) };
}

test("fluxo: criar, entrar, rodada, sortear até vencer", () => {
  const { log, mgr } = harness();
  const room = mgr.create("Panetone");
  const { player } = mgr.join(room.code, "Ana");
  mgr.join(room.code, "Beto");
  mgr.startRound(room.code, room.hostToken, {
    pattern: "linha-horizontal",
    prizeName: "Panetone",
    excludePastWinners: false,
    autoDrawSeconds: null,
  });
  let guard = 0;
  while (room.round?.status === "em-andamento" && guard++ < 80) mgr.draw(room.code, room.hostToken);
  const won = log.find((e) => e.type === "won");
  assert.ok(won, "alguém deveria ter vencido");
  assert.equal(room.round?.status, "encerrada");
  assert.equal(room.pastWinners.size, 1);
  // reconexão devolve a mesma cartela
  const again = mgr.join(room.code, "", player.id);
  assert.equal(again.player.id, player.id);
  assert.deepEqual(mgr.snapshot(room, player.id).card, player.card);
});

test("empate: duas cartelas iguais geram tiebreak e um único vencedor", () => {
  const { log, mgr } = harness();
  const room = mgr.create("Perfume");
  const a = mgr.join(room.code, "A").player;
  const b = mgr.join(room.code, "B").player;
  mgr.startRound(room.code, room.hostToken, {
    pattern: "linha-horizontal",
    prizeName: "Perfume",
    excludePastWinners: false,
    autoDrawSeconds: null,
  });
  b.card = a.card.map((row) => [...row]);
  const row = a.card[0];
  room.drawn = row.slice(0, 4);
  // força a próxima pedra ser a última da linha
  const mgr2 = mgr as unknown as { rng: () => number };
  const target = row[4];
  const remaining = Array.from({ length: 75 }, (_, i) => i + 1).filter((n) => !room.drawn.includes(n));
  const idx = remaining.indexOf(target);
  let calls = 0;
  mgr2.rng = () => (calls++ === 0 ? idx / remaining.length + 1e-9 : Math.random());
  mgr.draw(room.code, room.hostToken);
  const won = log.find((e) => e.type === "won")?.payload as { winners: unknown[]; tiebreak: unknown[] | null };
  assert.ok(won);
  assert.equal(won.winners.length, 1);
  assert.ok(won.tiebreak && won.tiebreak.length >= 2);
});

test("quem ganhou não participa da próxima rodada", () => {
  const { mgr } = harness();
  const room = mgr.create("X");
  const a = mgr.join(room.code, "A").player;
  mgr.join(room.code, "B");
  room.pastWinners.add(a.id);
  mgr.startRound(room.code, room.hostToken, {
    pattern: "cartela-cheia",
    prizeName: "X",
    excludePastWinners: true,
    autoDrawSeconds: null,
  });
  for (let n = 1; n <= 75; n++) room.drawn.push(n);
  room.drawn.pop();
  mgr.draw(room.code, room.hostToken); // sorteia a última pedra -> todos completam
  assert.equal(room.round?.winners[0]?.playerId !== a.id, true);
});

test("hostToken errado é rejeitado e sweep limpa sala inativa", () => {
  const { mgr } = harness();
  const room = mgr.create("Y");
  assert.throws(() => mgr.draw(room.code, "nope"));
  assert.equal(mgr.sweep(Date.now() + 3 * 60 * 60 * 1000), 1);
  assert.equal(mgr.get(room.code), undefined);
});
