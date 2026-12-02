"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Globe, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export function PublishPortfolioButton() {
  const router = useRouter();
  const [publishing, setPublishing] = useState(false);

  async function handlePublish() {
    setPublishing(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_published: true }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(typeof data.error === "string" ? data.error : "Could not publish portfolio");
        return;
      }
      toast.success("Your portfolio is now live!");
      router.refresh();
    } catch {
      toast.error("Network error while publishing");
    } finally {
      setPublishing(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handlePublish}
      disabled={publishing}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition disabled:opacity-50"
    >
      {publishing ? <Loader2 size={13} className="animate-spin" /> : <Globe size={13} />}
      Publish Now
    </button>
  );
}
