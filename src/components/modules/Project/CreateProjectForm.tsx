"use client";

import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { createProject } from "@/actions/createProject";
import { IRepoLink } from "@/types";
import { validateAndNormalizeRepoLinks } from "@/lib/projectLinks";
import CloudinaryImageUpload from "./CloudinaryImageUpload";
import RepoLinksInput from "./RepoLinksInput";

export default function CreateProjectForm() {
  const [error, setError] = useState<string | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [repoLinks, setRepoLinks] = useState<IRepoLink[]>([
    { label: "Frontend", url: "" },
    { label: "Backend", url: "" },
  ]);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isUploadingImage) {
      setError("Please wait for the image upload to finish.");
      return;
    }

    const formData = new FormData(e.currentTarget);
    const title = formData.get("title")?.toString().trim();
    const content = formData.get("content")?.toString().trim();
    const thumbnail = thumbnailUrl.trim();
    const livelink = formData.get("livelink")?.toString().trim();
    const techStack = formData.get("techStack")?.toString().trim();

    const { links: validRepoLinks, error: repoError } =
      validateAndNormalizeRepoLinks(repoLinks);

    if (!title || !content || !thumbnail || !techStack || !livelink) {
      setError("All fields including project image are required!");
      return;
    }

    if (repoError) {
      setError(repoError);
      return;
    }

    formData.set("thumbnail", thumbnail);
    formData.set("repoLinks", JSON.stringify(validRepoLinks));
    formData.set("repolink", validRepoLinks[0].url);
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await createProject(formData);
      if (result && !result.success) {
        const msg = result.message || "Failed to create project.";
        setError(msg);
        toast.error(msg);
      }
    } catch (err) {
      // Next.js redirect() throws a NEXT_REDIRECT error that Next handles automatically;
      // rethrow if it's a redirect error so navigation succeeds.
      if (
        err instanceof Error &&
        "digest" in err &&
        typeof err.digest === "string" &&
        err.digest.startsWith("NEXT_REDIRECT")
      ) {
        throw err;
      }
      setError("Something went wrong while creating the project.");
      toast.error("Something went wrong while creating the project.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-lg mx-auto p-6 bg-background border border-border rounded-xl shadow-md space-y-4"
    >
      {error && (
        <p className="text-red-600 font-medium text-center text-sm">{error}</p>
      )}

      <div>
        <label className="block text-sm font-medium text-foreground">Title</label>
        <input
          type="text"
          name="title"
          placeholder="Enter title"
          className="p-2 mt-1 block w-full rounded-md border border-border bg-background text-foreground shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground">
          Content
        </label>
        <textarea
          name="content"
          rows={4}
          placeholder="Write your content here..."
          className="p-2 mt-1 block w-full rounded-md border border-border bg-background text-foreground shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <CloudinaryImageUpload
        value={thumbnailUrl}
        onChange={setThumbnailUrl}
        onUploadingChange={setIsUploadingImage}
      />
      <input type="hidden" name="thumbnail" value={thumbnailUrl} />

      <div>
        <label className="block text-sm font-medium text-foreground">
          Livesite Link
        </label>
        <input
          type="url"
          name="livelink"
          placeholder="https://example.com"
          className="p-2 mt-1 block w-full rounded-md border border-border bg-background text-foreground shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <RepoLinksInput value={repoLinks} onChange={setRepoLinks} />

      <div>
        <label className="block text-sm font-medium text-foreground">
          Tech Stack (comma separated)
        </label>
        <input
          type="text"
          name="techStack"
          placeholder="e.g. react, nextjs, tailwind"
          className="p-2 mt-1 block w-full rounded-md border border-border bg-background text-foreground shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <div>
        <button
          type="submit"
          disabled={isUploadingImage || isSubmitting}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md shadow hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? "Creating Project..." : "Submit"}
        </button>
      </div>
    </form>
  );
}
