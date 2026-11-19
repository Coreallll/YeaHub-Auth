import { withSessionLock } from "@/shared/lib/authLocks.ts";

const SESSION_KEY = "yeahub:session";

const SESSION_CHANGED_EVENT = "yeahub:session-changed";

type SessionStatus = "unknown" | "authenticating" | "authenticated" | "anonymous";

export interface SessionSnapshot {
  epoch: string;
  revision: number;
  status: SessionStatus;
  token: string | null;
}

function writeSession(session: SessionSnapshot): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));

  window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
}

function readSession(): SessionSnapshot {
  const stored = localStorage.getItem(SESSION_KEY);

  if (stored !== null) {
    const value: unknown = JSON.parse(stored);

    if (
      typeof value !== "object" ||
      value === null ||
      !("epoch" in value) ||
      typeof value.epoch !== "string" ||
      !("revision" in value) ||
      typeof value.revision !== "number" ||
      !("status" in value) ||
      !["unknown", "authenticating", "authenticated", "anonymous"].includes(String(value.status)) ||
      !("token" in value) ||
      !(value.token === null || typeof value.token === "string")
    ) {
      throw new Error("Некорректное состояние сессии");
    }

    return value as SessionSnapshot;
  }

  const initial: SessionSnapshot = {
    epoch: crypto.randomUUID(),
    revision: 0,
    status: "unknown",
    token: null,
  };

  writeSession(initial);
  return initial;
}

export const authSession = {
  current(): Promise<SessionSnapshot> {
    return withSessionLock(() => readSession());
  },
  beginLogin(epoch: string): Promise<SessionSnapshot> {
    return withSessionLock(() => {
      const session: SessionSnapshot = {
        epoch,
        revision: 0,
        status: "authenticating",
        token: null,
      };

      writeSession(session);
      return session;
    });
  },
  saveToken(expectedEpoch: string, token: string): Promise<boolean> {
    return withSessionLock(() => {
      const current = readSession();

      if (current.epoch !== expectedEpoch || current.status === "anonymous") {
        return false;
      }

      writeSession({
        ...current,
        revision: current.revision + 1,
        status: "authenticated",
        token,
      });

      return true;
    });
  },
  end(expectedEpoch: string): Promise<SessionSnapshot | null> {
    return withSessionLock(() => {
      const current = readSession();

      if (current.epoch !== expectedEpoch) {
        return null;
      }

      const ended: SessionSnapshot = {
        epoch: crypto.randomUUID(),
        revision: 0,
        status: "anonymous",
        token: null,
      };

      writeSession(ended);
      return ended;
    });
  },
};
export function subscribeToSession(
  onChange: (session: SessionSnapshot) => void,
  onError: (error: unknown) => void,
): () => void {
  let disposed = false;

  const notify = () => {
    void withSessionLock(() => {
      if (disposed) return;

      const session = readSession();

      onChange(session);
    }).catch((error: unknown) => {
      if (!disposed) {
        onError(error);
      }
    });
  };

  const onStorage = (event: StorageEvent) => {
    if (event.storageArea === localStorage && (event.key === SESSION_KEY || event.key === null)) {
      notify();
    }
  };

  window.addEventListener(SESSION_CHANGED_EVENT, notify);
  window.addEventListener("storage", onStorage);

  notify();

  return () => {
    disposed = true;

    window.removeEventListener(SESSION_CHANGED_EVENT, notify);
    window.removeEventListener("storage", onStorage);
  };
}
