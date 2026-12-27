import { useRef, useState } from "react";

import type { BoardCommand, BoardCommandResult } from "../../board-workspace";
export function useBoardCommand(action: (command: BoardCommand) => Promise<BoardCommandResult>) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  async function submit(command: BoardCommand): Promise<BoardCommandResult> {
    if (lock.current) return { error: "A change is already in progress.", ok: false };
    lock.current = true;
    setPending(true);
    setError("");
    try {
      const result = await action(command);
      if (!result.ok) setError(result.error);
      return result;
    } catch {
      const message = "Studio could not confirm the change. Reload the board before retrying.";
      setError(message);
      return { error: message, ok: false };
    } finally {
      lock.current = false;
      setPending(false);
    }
  }

  return { error, pending, setError, submit };
}
