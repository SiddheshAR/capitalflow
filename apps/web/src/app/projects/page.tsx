"use client";

import { useState } from "react";
import Link from "next/link";
type Project = {
  id: string;
  name: string;
  stage: string;
  status: string;
};

type ProjectsResponse = {
  items: Project[];
};

// Local demo organization. The APIs still verify membership.
const ORGANIZATION_ID = "00000000-0000-4000-8000-000000000101";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadProjects() {
    setLoading(true);
    setError(null);
    setProjects(null);

    try {
      const response = await fetch(
        `/api/organizations/${ORGANIZATION_ID}/projects`,
        {
          credentials: "same-origin",
          cache: "no-store",
        },
      );

      if (response.status === 401) {
        throw new Error("Please sign in to load your projects.");
      }

      if (response.status === 403) {
        throw new Error("You do not have access to this organization.");
      }

      if (response.status === 503) {
        throw new Error("Projects are temporarily unavailable. Try again.");
      }

      if (!response.ok) {
        throw new Error("Could not load projects.");
      }

      const data: ProjectsResponse = await response.json();

      if (!Array.isArray(data.items)) {
        throw new Error("The server returned an unexpected response.");
      }

      setProjects(data.items);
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
    <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-semibold text-slate-500">Capitalflow</p>
        <h1 className="mt-2 text-3xl font-bold">Your projects</h1>
        <p className="mt-3 text-slate-600">
          Investment projects available to your account.
        </p>

        <div className="mt-6 flex gap-3">
          <a
            href="/auth/login"
            className="rounded-lg border border-slate-300 px-4 py-2 font-medium"
          >
            Sign in
          </a>

          <button
            type="button"
            onClick={loadProjects}
            disabled={loading}
            className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-50"
          >
            {loading ? "Loading…" : "Load projects"}
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-6 text-red-700">
            {error}
          </p>
        )}

        <div aria-live="polite">
          {projects?.length === 0 && (
            <p className="mt-8 text-slate-600">
              No projects are available to your account.
            </p>
          )}

          {projects && projects.length > 0 && (
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {projects.map((project) => (
                <li key={project.id}>
                  <article className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="text-xl font-semibold">
                      <Link
                        href={`/projects/${project.id}`}
                        className="hover:underline"
                      >
                        {project.name}
                      </Link>
                    </h2>
                    <dl className="mt-4 space-y-2 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">Stage</dt>
                        <dd>{project.stage}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">Status</dt>
                        <dd>{project.status}</dd>
                      </div>
                    </dl>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
