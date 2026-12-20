import { test } from "node:test";
import assert from "node:assert/strict";
import { generateCard, checkPattern, drawNext, resolveTie, missingForPattern, generateRoomCode } from "./engine";

test("generateCard: colunas corretas, sem repetição, centro livre", () => {
  for (let i = 0; i < 200; i++) {
    const card = generateCard();
    assert.equal(card.length, 5);
    assert.equal(card[2][2], 0);
    for (let c = 0; c < 5; c++) {
      const vals = card.map((row) => row[c]).filter((v) => v !== 0);
      assert.equal(new Set(vals).size, vals.length, "repetição na coluna");
      for (const v of vals) {
        assert.ok(v >= c * 15 + 1 && v <= c * 15 + 15, `valor ${v} fora da coluna ${c}`);
      }
    }
  }
});

const card = [
  [1, 16, 31, 46, 61],
  [2, 17, 32, 47, 62],
  [3, 18, 0, 48, 63],
  [4, 19, 34, 49, 64],
  [5, 20, 35, 50, 65],
];

test("checkPattern horizontal", () => {
  assert.equal(checkPattern(card, new Set([1, 16, 31, 46]), "linha-horizontal"), false);
  assert.equal(checkPattern(card, new Set([1, 16, 31, 46, 61]), "linha-horizontal"), true);
  // linha do meio usa centro livre
  assert.equal(checkPattern(card, new Set([3, 18, 48, 63]), "linha-horizontal"), true);
});

test("checkPattern vertical", () => {
  assert.equal(checkPattern(card, new Set([1, 2, 3, 4]), "linha-vertical"), false);
  assert.equal(checkPattern(card, new Set([1, 2, 3, 4, 5]), "linha-vertical"), true);
  assert.equal(checkPattern(card, new Set([31, 32, 34, 35]), "linha-vertical"), true);
});

test("checkPattern cheia e missingForPattern", () => {
  const all = new Set(card.flat().filter((v) => v !== 0));
  assert.equal(checkPattern(card, all, "cartela-cheia"), true);
  assert.equal(missingForPattern(card, new Set(), "cartela-cheia"), 24);
  all.delete(65);
  assert.equal(checkPattern(card, all, "cartela-cheia"), false);
  assert.equal(missingForPattern(card, all, "cartela-cheia"), 1);
  assert.equal(missingForPattern(card, new Set(), "linha-horizontal"), 4);
});

test("drawNext nunca repete e esgota em 75", () => {
  const drawn: number[] = [];
  for (let i = 0; i < 75; i++) {
    const n = drawNext(drawn);
    assert.ok(n !== null && n >= 1 && n <= 75);
    assert.ok(!drawn.includes(n));
    drawn.push(n);
  }
  assert.equal(drawNext(drawn), null);
});

test("resolveTie escolhe o maior roll e re-rola empates", () => {
  const seq = [0.1, 0.9, 0.9, 0.2, 0.8]; // a=8, b=68, c=68 -> b,c re-rolam: b=16, c=61
  let i = 0;
  const rng = () => seq[i++];
  const { winner, rolls } = resolveTie(["a", "b", "c"], rng);
  assert.equal(winner, "c");
  assert.equal(rolls.length, 5);
  assert.deepEqual(resolveTie(["x"]).winner, "x");
});

test("generateRoomCode sem caracteres ambíguos", () => {
  for (let i = 0; i < 100; i++) assert.match(generateRoomCode(), /^[A-HJ-NP-Z2-9]{4}$/);
});
