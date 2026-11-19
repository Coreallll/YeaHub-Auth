import { authSession, type SessionSnapshot } from "@/shared/lib/authSession.ts";
import { withAuthRequestLock } from "@/shared/lib/authLocks.ts";

export type RefreshResponse = { kind: "success"; token: string } | { kind: "rejected" };

export type RefreshOutcome =
  { kind: "ready" } | { kind: "stale" } | { kind: "expired" } | { kind: "error"; error: unknown };

type RequestRefresh = () => Promise<RefreshResponse>;

const pending = new Map<string, Promise<RefreshOutcome>>();

async function runRefresh(
  expected: SessionSnapshot,
  requestRefresh: RequestRefresh,
): Promise<RefreshOutcome> {
  return withAuthRequestLock(async (): Promise<RefreshOutcome> => {
    const current = await authSession.current();

    if (
      current.epoch !== expected.epoch ||
      current.status === "anonymous" ||
      current.status === "authenticating"
    ) {
      return { kind: "stale" };
    }

    if (current.revision !== expected.revision && current.token !== null) {
      return { kind: "ready" };
    }

    let response: RefreshResponse;

    try {
      response = await requestRefresh();
    } catch (error) {
      const latest = await authSession.current();

      if (latest.epoch !== expected.epoch) {
        return { kind: "stale" };
      }

      return { kind: "error", error };
    }

    if (response.kind === "rejected") {
      const ended = await authSession.end(expected.epoch);

      return ended ? { kind: "expired" } : { kind: "stale" };
    }

    const saved = await authSession.saveToken(expected.epoch, response.token);

    return saved ? { kind: "ready" } : { kind: "stale" };
  });
}

export function refreshSession(
  expected: SessionSnapshot,
  requestRefresh: RequestRefresh,
): Promise<RefreshOutcome> {
  const key = `${expected.epoch}:${expected.revision}`;

  const existing = pending.get(key);

  if (existing) {
    return existing;
  }

  const operation = runRefresh(expected, requestRefresh);
  pending.set(key, operation);

  const clear = () => {
    if (pending.get(key) === operation) {
      pending.delete(key);
    }
  };

  void operation.then(clear, clear);

  return operation;
}
