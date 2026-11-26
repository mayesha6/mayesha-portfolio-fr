"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { IRepoLink } from "@/types";

export const createProject = async (data: FormData) => {
  const projectInfo = Object.fromEntries(data.entries());

  let parsedRepoLinks: IRepoLink[] = [];
  if (projectInfo.repoLinks) {
    try {
      const raw = JSON.parse(projectInfo.repoLinks.toString());
      if (Array.isArray(raw)) {
        parsedRepoLinks = raw.filter(
          (item): item is IRepoLink =>
            Boolean(item?.label?.toString().trim()) &&
            Boolean(item?.url?.toString().trim())
        );
      }
    } catch {
      parsedRepoLinks = [];
    }
  }

  const fallbackRepoLink =
    projectInfo.repolink?.toString().trim() || parsedRepoLinks[0]?.url || "";

  const modifiedData = {
    ...projectInfo,
    repoLinks: parsedRepoLinks,
    repolink: fallbackRepoLink,
    techStack: projectInfo.techStack
      .toString()
      .split(",")
      .map((tech) => tech.trim())
      .filter(Boolean),
  };

  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/project`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(modifiedData),
  });

  const result = await res.json();
  if (result?.data?.id) {
    revalidateTag("PROJECT", "max");
    redirect("/");
  }

  return result;
};
