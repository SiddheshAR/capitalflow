"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useState } from "react";
import ProjectCapabilities from "../../../components/project-capabilities";
type Project = {
  id: string;
  name: string;
  stage: string;
  status: string;
  version: number;
};

const ORGANIZATION_ID = "00000000-0000-4000-8000-000000000101";

export default function ProjectPage() {
  return (
    <Suspense fallback={<p className="p-6">Opening project…</p>}>
      <ProjectRoute />
    </Suspense>
  );
}

function ProjectRoute() {
  const { projectId } = useParams<{ projectId: string }>();

  return <ProjectDetails key={projectId} projectId={projectId} />;
}

function ProjectDetails({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadProject() {
    setLoading(true);
    setError(null);
    setProject(null);

    try {
      const response = await fetch(
        `/api/organizations/${ORGANIZATION_ID}/projects/${encodeURIComponent(projectId)}`,
        {
          credentials: "same-origin",
          cache: "no-store",
        },
      );

      if (response.status === 401) {
        throw new Error("Please sign in again.");
      }

      if (response.status === 403 || response.status === 404) {
        throw new Error("This project is unavailable to your account.");
      }

      if (response.status === 503) {
        throw new Error("Projects are temporarily unavailable. Try again.");
      }

      if (!response.ok) {
        throw new Error("Could not load the project.");
      }

      const data: Project = await response.json();

      if (data.id !== projectId || typeof data.name !== "string") {
        throw new Error("The server returned an unexpected project.");
      }

      setProject(data);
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
      <div className="mx-auto max-w-3xl">
        <Link
          href="/projects"
          className="text-sm font-medium text-slate-600 hover:underline"
        >
          ← Back to projects
        </Link>

        <h1 className="mt-6 text-3xl font-bold">
          {project?.name ?? "Project details"}
        </h1>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={loadProject}
            disabled={loading}
            className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-50"
          >
            {loading ? "Loading…" : "Load details"}
          </button>

          <a
            href="/auth/login"
            className="rounded-lg border border-slate-300 px-4 py-2 font-medium"
          >
            Sign in
          </a>
        </div>

        {error && (
          <p role="alert" className="mt-6 text-red-700">
            {error}
          </p>
        )}

        <div aria-live="polite">
          {project && (
            <dl className="mt-8 space-y-4 rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Stage</dt>
                <dd>{project.stage}</dd>
              </div>

              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Status</dt>
                <dd>{project.status}</dd>
              </div>

              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Version</dt>
                <dd>{project.version}</dd>
              </div>
            </dl>
          )}
        </div>
        {project && (
          <ProjectCapabilities key={project.id} projectId={project.id} />
        )}
      </div>
    </main>
  );
}
