import { cache } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, ExternalLink, Eye, Laptop } from "lucide-react";
import { Metadata } from "next";
import { fetchWithTimeout } from "@/helpers/fetchWithTimeout";
import { fallbackProjects } from "@/data/fallbackData";
import { IProject } from "@/types";
import { Button } from "@/components/ui/button";
import { getProjectRepoLinks } from "@/lib/projectLinks";

const getProjectById = cache(async (projectId: string): Promise<IProject | null> => {
  if (!projectId.startsWith("fb-")) {
    try {
      const res = await fetchWithTimeout(
        `${process.env.NEXT_PUBLIC_BASE_API}/project/${projectId}`,
        { cache: "no-store" },
        3000
      );
      if (res.ok) {
        const json = await res.json();
        if (json?.data) {
          return json.data as IProject;
        }
      }
    } catch (err) {
      console.warn("Error fetching project details:", err);
    }
  }

  return fallbackProjects.find((p) => String(p.id) === projectId) ?? null;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ projectId: string }>;
}): Promise<Metadata> {
  const { projectId } = await params;
  const project = await getProjectById(projectId);

  if (!project) {
    return {
      title: "Project Not Found | Mayesha",
    };
  }

  return {
    title: `${project.title} | Mayesha`,
    description: project.content.slice(0, 160),
  };
}

export default async function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const project = await getProjectById(projectId);

  if (!project) {
    notFound();
  }

  const repoLinks = getProjectRepoLinks(project);

  return (
    <section className="min-h-screen bg-secondary/40 pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft size={16} />
          <span>Back to Projects</span>
        </Link>

        <article className="glass-card border border-border/50 rounded-3xl overflow-hidden shadow-lg bg-background">
          {project.thumbnail ? (
            <div className="relative h-64 sm:h-96 w-full bg-muted overflow-hidden">
              <Image
                src={project.thumbnail}
                alt={project.title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 896px"
              />
            </div>
          ) : (
            <div className="h-64 sm:h-80 w-full bg-muted flex items-center justify-center text-muted-foreground text-sm font-medium">
              No Preview Image Available
            </div>
          )}

          <div className="p-6 sm:p-10 space-y-6">
            <div className="space-y-3">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-foreground tracking-tight">
                {project.title}
              </h1>

              {(project.createdAt || typeof project.views === "number") && (
                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-muted-foreground">
                  {project.createdAt && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={15} />
                      {new Date(project.createdAt).toLocaleDateString()}
                    </span>
                  )}
                  {typeof project.views === "number" && (
                    <span className="inline-flex items-center gap-1.5">
                      <Eye size={15} />
                      {project.views} views
                    </span>
                  )}
                </div>
              )}
            </div>

            {project.techStack && project.techStack.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="bg-secondary text-foreground/85 border border-border/60 px-3 py-1 rounded-full text-xs font-semibold"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-border/50">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                Project Overview
              </h2>
              <p className="text-foreground/90 text-base leading-relaxed whitespace-pre-line">
                {project.content}
              </p>
            </div>

            {(project.livelink || repoLinks.length > 0) && (
              <div className="flex flex-wrap gap-3 pt-4 border-t border-border/50">
                {project.livelink && (
                  <Button asChild className="rounded-full px-6">
                    <Link
                      href={project.livelink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2"
                    >
                      <ExternalLink size={16} />
                      <span>Live Preview</span>
                    </Link>
                  </Button>
                )}

                {repoLinks.map((repo, idx) => (
                  <Button
                    key={`${repo.label}-${idx}`}
                    asChild
                    variant="outline"
                    className="rounded-full px-6"
                  >
                    <Link
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2"
                    >
                      <Laptop size={16} />
                      <span>{repo.label}</span>
                    </Link>
                  </Button>
                ))}
              </div>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
