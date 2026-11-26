"use client";

import { useId } from "react";
import { Plus, Trash2 } from "lucide-react";
import { IRepoLink } from "@/types";

const PRESET_KEYS = [
  "Frontend",
  "Backend",
  "Full Stack",
  "Mobile App",
  "Admin Panel",
  "API Service",
  "Docs",
];

interface RepoLinksInputProps {
  value: IRepoLink[];
  onChange: (links: IRepoLink[]) => void;
}

export default function RepoLinksInput({
  value,
  onChange,
}: RepoLinksInputProps) {
  const datalistId = useId();

  const updateRow = (
    index: number,
    field: keyof IRepoLink,
    newValue: string
  ) => {
    const updated = value.map((item, idx) =>
      idx === index ? { ...item, [field]: newValue } : item
    );
    onChange(updated);
  };

  const addRow = () => {
    onChange([...value, { label: "", url: "" }]);
  };

  const removeRow = (index: number) => {
    if (value.length <= 1) return;
    onChange(value.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-foreground">
          GitHub Repository Links
        </label>
        <button
          type="button"
          onClick={addRow}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
        >
          <Plus size={14} />
          <span>Add New Link</span>
        </button>
      </div>

      <datalist id={datalistId}>
        {PRESET_KEYS.map((keyName) => (
          <option key={keyName} value={keyName} />
        ))}
      </datalist>

      <div className="space-y-2.5">
        {value.map((item, index) => (
          <div
            key={index}
            className="grid grid-cols-1 sm:grid-cols-[140px_1fr_auto] gap-2 items-center"
          >
            <input
              type="text"
              list={datalistId}
              value={item.label}
              onChange={(e) => updateRow(index, "label", e.target.value)}
              placeholder="Key (e.g. Frontend)"
              className="p-2 block w-full rounded-md border border-border bg-background text-foreground shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
            <input
              type="url"
              value={item.url}
              onChange={(e) => updateRow(index, "url", e.target.value)}
              placeholder="https://github.com/username/repo"
              className="p-2 block w-full rounded-md border border-border bg-background text-foreground shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
            <button
              type="button"
              onClick={() => removeRow(index)}
              disabled={value.length <= 1}
              aria-label="Remove repository link"
              className="p-2 rounded-md border border-border text-muted-foreground hover:text-destructive hover:border-destructive/40 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer justify-self-end sm:justify-self-auto"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Select or type any key (e.g. Frontend, Backend, Mobile App) and paste its GitHub URL.
      </p>
    </div>
  );
}
