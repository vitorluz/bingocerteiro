import { CreateRoomForm } from "@/components/CreateRoomForm";

const BALLS = [
  { n: 7, c: "#2563eb", d: "0s" },
  { n: 22, c: "#e11d48", d: "0.4s" },
  { n: 33, c: "#16a34a", d: "0.8s" },
  { n: 51, c: "#f59e0b", d: "1.2s" },
  { n: 69, c: "#7c3aed", d: "1.6s" },
];

export default function Home() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 gap-10">
      <div className="text-center flex flex-col items-center gap-4">
        <div className="flex gap-2">
          {BALLS.map((b) => (
            <span
              key={b.n}
              className="w-12 h-12 rounded-full border-[3px] border-ink flex items-center justify-center font-display font-bold text-white text-lg shadow-[3px_3px_0_#1f1235] animate-float"
              style={{ background: b.c, animationDelay: b.d }}
            >
              {b.n}
            </span>
          ))}
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight leading-none">
          Bingo <span className="text-col-i">sem</span> <span className="text-col-b">engolir</span>{" "}
          <span className="text-col-n">barriga</span>
        </h1>
        <p className="text-ink/70 max-w-md text-lg">
          Crie a sala, mostre o QR code e todo mundo joga pelo celular. A cartela se marca sozinha e o app canta a pedra.
        </p>
      </div>
      <CreateRoomForm />
      <ul className="text-ink/70 text-sm grid gap-1 max-w-md text-center">
        <li>🎒 Sacuda o saco para sortear a pedra</li>
        <li>📣 Linha, coluna ou cartela cheia, você escolhe a regra</li>
        <li>⚖️ Empatou? Cada um tira uma pedra, a maior leva</li>
      </ul>
    </main>
  );
}
