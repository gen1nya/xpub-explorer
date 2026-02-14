"use client";

import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.back()}
      className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-accent-400 transition-colors duration-150"
    >
      <span>&larr;</span>
      <span>Back</span>
    </button>
  );
}
