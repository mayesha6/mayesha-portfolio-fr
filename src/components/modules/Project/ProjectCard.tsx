"use client";

import Link from "next/link";
import Image from "next/image";
import { Laptop, ExternalLink } from "lucide-react";
import { IProject } from "@/types";
import { getProjectRepoLinks } from "@/lib/projectLinks";

export default function ProjectCard({
  project,
  disableNavigation = false,
}: {
  project: IProject;
  disableNavigation?: boolean;
}) {
  const repoLinks = getProjectRepoLinks(project);
  const visibleRepos = repoLinks.slice(0, 2);
  const extraRepoCount = repoLinks.length - visibleRepos.length;

  const detailsBody = (
    <>
      <div className="relative h-48 w-full overflow-hidden bg-muted shrink-0">
        {project.thumbnail ? (
          <Image
            src={project.thumbnail}
            alt={project.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-muted-foreground text-xs font-medium">
            No Preview Image
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
          <span className="text-white text-xs font-semibold tracking-wider uppercase">
            View Project Details
          </span>
        </div>
      </div>

      <div className="p-6 pb-4 flex-grow">
        <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-1">
          {project.title}
        </h3>
        <p className="text-muted-foreground text-sm mb-4 line-clamp-2 leading-relaxed">
          {project.content}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {project.techStack.map((tech: string) => (
            <span
              key={tech}
              className="bg-secondary/80 text-foreground/80 border border-border/50 px-2 py-0.5 rounded-md text-xs font-medium"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <div className="group glass-card border border-border/40 hover:border-indigo-500/20 shadow-md hover:shadow-lg rounded-2xl overflow-hidden transition-all duration-300 flex flex-col h-full">
      {disableNavigation ? (
        <div className="flex flex-col flex-grow">{detailsBody}</div>
      ) : (
        <Link
          href={`/projects/${project.id}`}
          className="flex flex-col flex-grow focus:outline-none"
        >
          {detailsBody}
        </Link>
      )}

      <div className="px-6 pb-5 pt-3.5 flex flex-wrap justify-between items-center gap-2 border-t border-border/40">
        {project.livelink ? (
          <Link
            href={project.livelink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-primary hover:text-primary/80 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ExternalLink size={15} />
            <span>Live Preview</span>
          </Link>
        ) : (
          <span className="text-muted-foreground/60 text-xs sm:text-sm flex items-center gap-1.5">
            <ExternalLink size={15} />
            <span>No Live Link</span>
          </span>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {visibleRepos.length > 0 ? (
            <>
              {visibleRepos.map((repo, idx) => (
                <Link
                  key={`${repo.label}-${idx}`}
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-muted-foreground hover:text-foreground text-xs sm:text-sm font-medium flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Laptop size={15} />
                  <span>{repo.label}</span>
                </Link>
              ))}
              {extraRepoCount > 0 && (
                <Link
                  href={`/projects/${project.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  +{extraRepoCount} more
                </Link>
              )}
            </>
          ) : (
            <span className="text-muted-foreground/60 text-xs sm:text-sm flex items-center gap-1">
              <Laptop size={15} />
              <span>No Repo</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
