"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

export default function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const type = searchParams.get("type") || "";
  const status = searchParams.get("status") || "";

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.replace(`/properties?${params.toString()}`);
    },
    [router, searchParams]
  );

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <select
        value={type}
        onChange={(e) => updateFilter("type", e.target.value)}
        className="px-4 py-2.5 text-sm bg-white border border-neutral-200 rounded-lg text-neutral-700 focus:outline-none focus:border-mint-500"
      >
        <option value="">All Types</option>
        <option value="apartment">Apartments</option>
        <option value="villa">Villas</option>
        <option value="plot">Plots</option>
      </select>
      <select
        value={status}
        onChange={(e) => updateFilter("status", e.target.value)}
        className="px-4 py-2.5 text-sm bg-white border border-neutral-200 rounded-lg text-neutral-700 focus:outline-none focus:border-mint-500"
      >
        <option value="">All Status</option>
        <option value="ready">Ready to Move</option>
        <option value="under-construction">Under Construction</option>
        <option value="upcoming">Upcoming</option>
      </select>
    </div>
  );
}
