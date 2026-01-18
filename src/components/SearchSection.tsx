"use client";

import { useState } from "react";
import { Search, ChevronDown, ChevronUp } from "lucide-react";

interface SearchSectionProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSearch: () => void;
}

export default function SearchSection({
  searchQuery,
  onSearchChange,
  onSearch,
}: SearchSectionProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      onSearch();
    }
  };

  return (
    <div className="bg-[#313131] pt-6 pb-0">
      <div className="mx-auto max-w-5xl px-4 mb-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="flex flex-col gap-4 md:row-start-1">
            <h2 className="text-2xl text-white">Name or Number</h2>
            <div className="flex gap-4">
              <input
                id="search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full rounded border-2 border-[#616161] px-3 py-2 bg-white text-gray-900 outline-none focus:border-[#30A7D7]"
              />
              <button
                onClick={onSearch}
                className="flex h-12 w-12 flex-none items-center justify-center rounded bg-[#EE6B2F] text-white transition-colors hover:bg-[#da622b]"
                aria-label="Search"
              >
                <Search size={20} />
              </button>
            </div>
          </div>
          <div className="rounded bg-[#4DAD5B] p-4 text-xl text-white md:row-start-1">
            Search for a Pokémon by name or using its National Pokédex number.
          </div>

          <p className="text-sm text-white md:row-start-2 md:col-span-1">
            Use the Advanced Search to explore Pokémon by type, weakness,
            Ability, and more!
          </p>
        </div>
      </div>

      <div className="bg-[#616161] pt-6">
        <div className="relative mx-auto max-w-5xl px-4">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex w-full items-center justify-center gap-2 py-2 text-white hover:text-[#30A7D7] transition-colors"
          >
            Show Advanced Search
            {showAdvanced ? (
              <ChevronUp
                size={16}
                className="bg-white text-black rounded-full p-0.5"
              />
            ) : (
              <ChevronDown
                size={16}
                className="bg-white text-black rounded-full p-0.5"
              />
            )}
          </button>

          {showAdvanced && (
            <div className="bg-[#4D4D4D] p-6 text-white mb-4 rounded">
              <p className="text-sm">Advanced search features coming soon...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
