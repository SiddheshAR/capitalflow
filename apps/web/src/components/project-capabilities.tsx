"use client";

import { useState } from "react";

type Capabilities = {
  projectId: string;
  organizationId: string;
  roles: string[];
  actions: string[];
};

export default function ProjectCapabilities({
  projectId,
}: {
  projectId: string;
}) {
  const [capabilities, setCapabilities] = useState<Capabilities | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadCapabilities() {
    setLoading(true);
    setError(null);
    setCapabilities(null);

    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/capabilities`,
        {
          credentials: "same-origin",
          cache: "no-store",
        },
      );

      if (response.status === 401) {
        throw new Error("Please sign in again.");
      }

      if (response.status === 403 || response.status === 404) {
        throw new Error("Permissions are unavailable for this project.");
      }

      if (response.status === 503) {
        throw new Error("Permissions are temporarily unavailable.");
      }

      if (!response.ok) {
        throw new Error("Could not load permissions.");
      }

      const data: Capabilities = await response.json();

      if (
        data.projectId !== projectId ||
        !Array.isArray(data.roles) ||
        !data.roles.every((role) => typeof role === "string") ||
        !Array.isArray(data.actions) ||
        !data.actions.every((action) => typeof action === "string")
      ) {
        throw new Error("The server returned unexpected permissions.");
      }

      setCapabilities(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Your project permissions</h2>

      <button
        type="button"
        onClick={loadCapabilities}
        disabled={loading}
        className="mt-4 rounded border px-4 py-2 disabled:opacity-50"
      >
        {loading ? "Loading…" : "Load permissions"}
      </button>

      {error && (
        <p role="alert" className="mt-4 text-red-700">
          {error}
        </p>
      )}

      <div aria-live="polite">
        {capabilities && (
          <div className="mt-4 space-y-4">
            <p>
              <strong>Your roles: </strong>
              {capabilities.roles.join(", ") || "No roles assigned"}
            </p>

            <div>
              <p className="font-semibold">Allowed actions</p>

              {capabilities.actions.length === 0 ? (
                <p>No actions assigned.</p>
              ) : (
                <ul className="mt-2 list-inside list-disc">
                  {capabilities.actions.map((action) => (
                    <li key={action}>{action}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
