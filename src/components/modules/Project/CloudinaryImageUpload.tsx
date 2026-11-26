"use client";

import { ChangeEvent, useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";

interface CloudinaryImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  label?: string;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export default function CloudinaryImageUpload({
  value,
  onChange,
  onUploadingChange,
  label = "Project Image",
}: CloudinaryImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const setUploadingState = (state: boolean) => {
    setIsUploading(state);
    onUploadingChange?.(state);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setUploadingState(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/upload`, {
        method: "POST",
        body: formData,
      });

      const result = await res.json();

      if (!res.ok || !result?.data?.url) {
        throw new Error(result?.message || "Failed to upload image");
      }

      onChange(result.data.url);
      toast.success("Image uploaded to Cloudinary!");
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error(
        error instanceof Error ? error.message : "Image upload failed!"
      );
    } finally {
      setUploadingState(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-foreground">
        {label}
      </label>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={isUploading}
        className="hidden"
      />

      {value ? (
        <div className="relative rounded-xl border border-border overflow-hidden bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Project preview"
            className="w-full h-52 object-cover"
          />

          <div className="flex items-center justify-between gap-2 p-3 bg-background/95 border-t border-border">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md border border-border hover:bg-secondary transition-colors cursor-pointer disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <ImagePlus size={14} />
                  <span>Change Image</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isUploading}
              onClick={() => onChange("")}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md text-destructive hover:bg-destructive/10 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Trash2 size={14} />
              <span>Remove</span>
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="w-full h-40 rounded-xl border-2 border-dashed border-border hover:border-primary/60 bg-muted/40 hover:bg-muted/70 transition-colors flex flex-col items-center justify-center gap-2 p-4 text-center cursor-pointer disabled:opacity-60"
        >
          {isUploading ? (
            <>
              <Loader2 size={28} className="animate-spin text-primary" />
              <span className="text-sm font-medium text-foreground">
                Uploading to Cloudinary...
              </span>
            </>
          ) : (
            <>
              <UploadCloud size={28} className="text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">
                Click to upload project image
              </span>
              <span className="text-xs text-muted-foreground">
                PNG, JPG, WEBP up to 5MB (stored in Cloudinary)
              </span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
