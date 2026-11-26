import { IProject, IRepoLink } from "@/types";

/**
 * Normalizes project repository links, falling back to legacy single `repolink` when `repoLinks` is empty.
 */
export function getProjectRepoLinks(
  project: Pick<IProject, "repoLinks" | "repolink">
): IRepoLink[] {
  const structured = (project.repoLinks ?? []).filter(
    (item) => item?.label?.trim() && item?.url?.trim()
  );

  if (structured.length > 0) {
    return structured;
  }

  if (project.repolink?.trim()) {
    return [{ label: "GitHub Code", url: project.repolink.trim() }];
  }

  return [];
}

/**
 * Validates and trims form repository link entries, ignoring completely blank rows.
 */
export function validateAndNormalizeRepoLinks(
  repoLinks: IRepoLink[]
): { links: IRepoLink[]; error?: string } {
  const normalized: IRepoLink[] = [];

  for (const row of repoLinks) {
    const label = row.label.trim();
    const url = row.url.trim();

    if (!label && !url) continue;

    if (!label || !url) {
      return {
        links: [],
        error: "Each repository link needs both a label (key) and a URL.",
      };
    }

    normalized.push({ label, url });
  }

  if (normalized.length === 0) {
    return {
      links: [],
      error: "Please add at least one GitHub repository link.",
    };
  }

  return { links: normalized };
}
