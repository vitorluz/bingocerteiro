"use client";

import { io, type Socket } from "socket.io-client";
import type { ClientToServerEvents, ServerToClientEvents } from "./bingo/types";

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: AppSocket | null = null;

export function getSocket(): AppSocket {
  if (!socket) {
    socket = io({ autoConnect: true, transports: ["websocket", "polling"] });
  }
  return socket;
}

/** Promisifica um emit com ack */
export function request<K extends keyof ClientToServerEvents>(
  event: K,
  payload: Parameters<ClientToServerEvents[K]>[0],
): Promise<Parameters<Parameters<ClientToServerEvents[K]>[1]>[0] extends infer R ? (R extends { ok: true; data: infer D } ? D : never) : never> {
  return new Promise((resolve, reject) => {
    const s = getSocket();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (s as any).timeout(8000).emit(event, payload, (err: Error | null, res: { ok: true; data: unknown } | { ok: false; error: string }) => {
      if (err) return reject(new Error("Sem resposta do servidor"));
      if (res.ok) resolve(res.data as never);
      else reject(new Error(res.error));
    });
  });
}
