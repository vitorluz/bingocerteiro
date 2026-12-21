/** Apelidos populares das pedras no bingo brasileiro. */
export const APELIDOS: Record<number, string> = {
  1: "começou o jogo",
  2: "o casal",
  3: "a Trindade",
  5: "cinco sentidos",
  7: "sete da sorte",
  10: "craque de bola",
  11: "um atrás do outro",
  12: "uma dúzia",
  13: "azar ou sorte",
  15: "a debutante",
  17: "a desgraça",
  18: "chegou a maioridade",
  20: "duas dezenas",
  21: "bateu o blackjack",
  22: "dois patinhos",
  24: "um dia inteiro",
  25: "o Natal",
  30: "trintou",
  31: "o Réveillon",
  33: "a idade de Cristo",
  40: "a vida começa",
  44: "cadeira de rodas",
  45: "fim do primeiro tempo",
  50: "meio caminho andado",
  51: "boa ideia",
  55: "dois cachorrinhos",
  60: "bodas de diamante",
  65: "a aposentadoria",
  66: "dois ganchinhos",
  69: "tá na cara",
  70: "é fim de papo",
  75: "fim da fila",
};

export function apelidoDe(n: number): string | null {
  return APELIDOS[n] ?? null;
}
