"use client";

import { useEffect, useState } from "react";
import { getSocket, request } from "@/lib/socket-client";
import { ROOM_CODE_RE } from "@/lib/bingo/types";

export type RoomExistence = "checking" | "exists" | "missing";

/** Confere no servidor se a sala existe. Códigos fora do formato nem vão ao servidor. */
export function useRoomExists(code: string): RoomExistence {
  const validFormat = ROOM_CODE_RE.test(code);
  const [state, setState] = useState<{ code: string; value: RoomExistence } | null>(null);

  useEffect(() => {
    if (!validFormat) return;
    const socket = getSocket();
    let alive = true;
    const check = () => {
      request("room:exists", { code })
        .then((r) => alive && setState({ code, value: r.exists ? "exists" : "missing" }))
        .catch(() => {
          /* sem resposta: tenta de novo no próximo connect */
        });
    };
    socket.on("connect", check);
    if (socket.connected) check();
    return () => {
      alive = false;
      socket.off("connect", check);
    };
  }, [code, validFormat]);

  if (!validFormat) return "missing";
  return state?.code === code ? state.value : "checking";
}
