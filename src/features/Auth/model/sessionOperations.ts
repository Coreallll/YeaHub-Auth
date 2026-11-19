import { authSession } from "@/shared/lib/authSession";
import { withAuthRequestLock, withLoginAttemptLock } from "@/shared/lib/authLocks";

interface TokenResponse {
  access_token: string;
}

type SignInOutcome<T> = { kind: "success"; epoch: string; data: T } | { kind: "stale" };

export async function signInSession<T extends TokenResponse>(
  request: () => Promise<T>,
): Promise<SignInOutcome<T>> {
  const epoch = crypto.randomUUID();

  return withLoginAttemptLock(epoch, async () => {
    const attempt = await authSession.beginLogin(epoch);

    return withAuthRequestLock(async (): Promise<SignInOutcome<T>> => {
      const current = await authSession.current();

      if (current.epoch !== attempt.epoch) {
        return { kind: "stale" };
      }

      try {
        const data = await request();

        if (typeof data.access_token !== "string" || data.access_token.trim() === "") {
          throw new Error("Сервер не вернул корректный access_token");
        }

        const saved = await authSession.saveToken(attempt.epoch, data.access_token);

        if (!saved) {
          return { kind: "stale" };
        }

        return {
          kind: "success",
          epoch: attempt.epoch,
          data,
        };
      } catch (error) {
        const ended = await authSession.end(attempt.epoch);

        if (ended === null) {
          return { kind: "stale" };
        }

        throw error;
      }
    });
  });
}

export async function signOutSession(
  request: (token: string | null) => Promise<void>,
): Promise<void> {
  const previous = await authSession.current();

  const ended = await authSession.end(previous.epoch);

  if (ended === null) {
    return;
  }

  await withAuthRequestLock(async () => {
    const current = await authSession.current();

    if (current.epoch !== ended.epoch) {
      return;
    }

    await request(previous.token);
  });
}

export async function recoverInterruptedLogin(expectedEpoch: string): Promise<void> {
  await withLoginAttemptLock(expectedEpoch, async () => {
    const current = await authSession.current();

    if (current.epoch !== expectedEpoch || current.status !== "authenticating") {
      return;
    }

    await authSession.end(expectedEpoch);
  });
}
