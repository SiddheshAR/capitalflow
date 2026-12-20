"use client";

import { useEffect, useState } from "react";

type SessionInfo = {
  user: {
    subject: string;
    email?: string;
    displayName?: string;
  } | null;
  csrfToken: string | null;
};

export default function SessionBar() {
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSession() {
      try {
        const response = await fetch("/auth/session", {
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Session request failed");
        }

        const data: SessionInfo = await response.json();

        if (!controller.signal.aborted) {
          setSession(data);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError(true);
        }
      }
    }

    void loadSession();

    return () => controller.abort();
  }, []);

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4">
      <span className="font-semibold">Capitalflow</span>

      {error ? (
        <p role="alert">
          Could not check your session. Please refresh the page.
        </p>
      ) : session === null ? (
        <p>Checking session…</p>
      ) : session.user ? (
        <div className="flex items-center gap-4">
          <span>
            {session.user.displayName ??
              session.user.email ??
              "Signed-in user"}
          </span>

          <form action="/auth/logout" method="post">
            <input
              type="hidden"
              name="csrfToken"
              value={session.csrfToken ?? ""}
            />

            <button
              type="submit"
              disabled={!session.csrfToken}
              className="rounded border px-3 py-2 disabled:opacity-50"
            >
              Sign out
            </button>
          </form>
        </div>
      ) : (
        <a href="/auth/login" className="underline">
          Sign in
        </a>
      )}
    </header>
  );
}
