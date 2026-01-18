"use client";

import { ChevronDown, CircleDot, Shuffle, Plus } from "lucide-react";
import { SortOption } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

interface ActionBarProps {
  onSurpriseMe: () => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onAddPokemon?: () => void;
}

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "weight-asc", label: "By Weight (Up)" },
  { value: "weight-desc", label: "By Weight (Down)" },
  { value: "height-asc", label: "By Height (Up)" },
  { value: "height-desc", label: "By Height (Down)" },
  { value: "name-asc", label: "A-Z" },
  { value: "name-desc", label: "Z-A" },
];

export default function ActionBar({
  onSurpriseMe,
  sortBy,
  onSortChange,
  onAddPokemon,
}: ActionBarProps) {
  const { user } = useAuth();

  return (
    <div className="border-b border-gray-200 bg-white px-4 py-4">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onSurpriseMe}
            className="flex items-center gap-2 rounded bg-[#30A7D7] px-6 py-3 text-white transition-colors hover:bg-[#2A96C6]"
          >
            <Shuffle size={20} />
            <span className="font-bold">Surprise Me!</span>
          </button>
          {user && onAddPokemon && (
            <button
              onClick={onAddPokemon}
              className="flex items-center gap-2 rounded bg-[#30A7D7] px-6 py-3 text-white transition-colors hover:bg-[#2A96C6]"
            >
              <Plus size={20} />
              <span className="font-bold">Add Pokemon</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-4">
          <label htmlFor="sort-select" className="text-xl text-[#A4A4A4]">
            Sort By
          </label>
          <div className="relative">
            <CircleDot
              size={20}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white"
            />
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="appearance-none rounded bg-[#313131] py-3 pl-10 pr-10 text-white focus:outline-none"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={20}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
