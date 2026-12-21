import { createServer } from "node:http";
import next from "next";
import { Server } from "socket.io";
import { RoomManager, RoomError } from "./lib/rooms";
import { ROOM_NOT_FOUND, type ClientToServerEvents, type ServerToClientEvents } from "./lib/bingo/types";

const port = parseInt(process.env.PORT || "3000", 10);
const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

interface SocketData {
  code?: string;
  playerId?: string;
  role?: "host" | "player" | "watcher";
}

app.prepare().then(() => {
  const httpServer = createServer((req, res) => handle(req, res));
  const io = new Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>(httpServer, {
    cors: { origin: process.env.ALLOWED_ORIGIN ?? true },
  });

  const roomChannel = (code: string) => `room:${code}`;

  const rooms = new RoomManager({
    snapshot: (room) => {
      // cada jogador precisa do próprio card; host/telão recebem sem card
      for (const sock of io.sockets.adapter.rooms.get(roomChannel(room.code)) ?? []) {
        const s = io.sockets.sockets.get(sock);
        if (!s) continue;
        s.emit("room:snapshot", rooms.snapshot(room, s.data.playerId));
      }
    },
    ballDrawn: (room, payload) => io.to(roomChannel(room.code)).emit("ball:drawn", payload),
    roundWon: (room, payload) => io.to(roomChannel(room.code)).emit("round:won", payload),
    playersUpdate: (room) => io.to(roomChannel(room.code)).emit("players:update", { players: rooms.publicPlayers(room) }),
  });

  setInterval(() => rooms.sweep(), 10 * 60 * 1000).unref();

  const fail = (err: unknown) => ({
    ok: false as const,
    error: err instanceof RoomError ? err.message : "Erro inesperado",
  });

  io.on("connection", (socket) => {
    const guard = <T>(fn: () => T): { ok: true; data: T } | { ok: false; error: string } => {
      try {
        return { ok: true, data: fn() };
      } catch (err) {
        if (!(err instanceof RoomError)) console.error(err);
        return fail(err);
      }
    };

    socket.on("host:create", ({ prizeName }, ack) => {
      ack(
        guard(() => {
          const room = rooms.create(String(prizeName ?? ""));
          return { code: room.code, hostToken: room.hostToken };
        }),
      );
    });

    socket.on("host:auth", ({ code, hostToken }, ack) => {
      ack(
        guard(() => {
          const room = rooms.auth(code, hostToken);
          socket.data = { code: room.code, role: "host" };
          socket.join(roomChannel(room.code));
          return rooms.snapshot(room);
        }),
      );
    });

    socket.on("host:startRound", ({ code, hostToken, ...input }, ack) => {
      ack(guard(() => rooms.snapshot(rooms.startRound(code, hostToken, input))));
    });

    socket.on("host:draw", ({ code, hostToken }, ack) => {
      ack(
        guard(() => {
          const n = rooms.draw(code, hostToken);
          return n === null ? null : { number: n };
        }),
      );
    });

    socket.on("host:toggleAuto", ({ code, hostToken, enabled }, ack) => {
      ack(guard(() => rooms.snapshot(rooms.toggleAuto(code, hostToken, Boolean(enabled)))));
    });

    socket.on("host:endRound", ({ code, hostToken }, ack) => {
      ack(guard(() => rooms.snapshot(rooms.endRound(code, hostToken))));
    });

    socket.on("room:join", ({ code, name, playerId }, ack) => {
      ack(
        guard(() => {
          const { room, player } = rooms.join(code, String(name ?? ""), playerId);
          socket.data = { code: room.code, playerId: player.id, role: "player" };
          socket.join(roomChannel(room.code));
          return { playerId: player.id, snapshot: rooms.snapshot(room, player.id) };
        }),
      );
    });

    socket.on("room:watch", ({ code }, ack) => {
      ack(
        guard(() => {
          const room = rooms.get(code);
          if (!room) throw new RoomError(ROOM_NOT_FOUND);
          socket.data = { code: room.code, role: "watcher" };
          socket.join(roomChannel(room.code));
          return rooms.snapshot(room);
        }),
      );
    });

    socket.on("room:exists", ({ code }, ack) => {
      ack(guard(() => ({ exists: rooms.exists(code) })));
    });

    socket.on("disconnect", () => {
      const { code, playerId } = socket.data;
      if (code && playerId) rooms.leave(code, playerId);
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Bingo em http://localhost:${port} (${dev ? "dev" : "production"})`);
  });
});
