"use client";

import { useState } from "react";
import { Search, ChevronDown, ChevronUp } from "lucide-react";

export interface AdvancedFilters {
  minHeight?: number;
  maxHeight?: number;
  minWeight?: number;
  maxWeight?: number;
}

interface FilterInputsProps {
  minHeight?: number;
  maxHeight?: number;
  minWeight?: number;
  maxWeight?: number;
  onApply: (filters: AdvancedFilters) => void;
}

function FilterInputs({
  minHeight,
  maxHeight,
  minWeight,
  maxWeight,
  onApply,
}: FilterInputsProps) {
  const [localMinHeight, setLocalMinHeight] = useState<string>(
    minHeight?.toString() || ""
  );
  const [localMaxHeight, setLocalMaxHeight] = useState<string>(
    maxHeight?.toString() || ""
  );
  const [localMinWeight, setLocalMinWeight] = useState<string>(
    minWeight?.toString() || ""
  );
  const [localMaxWeight, setLocalMaxWeight] = useState<string>(
    maxWeight?.toString() || ""
  );

  const handleApplyFilters = () => {
    const filters: AdvancedFilters = {};
    if (localMinHeight.trim()) {
      const value = parseInt(localMinHeight.trim(), 10);
      if (!isNaN(value) && value > 0) {
        filters.minHeight = value;
      }
    }
    if (localMaxHeight.trim()) {
      const value = parseInt(localMaxHeight.trim(), 10);
      if (!isNaN(value) && value > 0) {
        filters.maxHeight = value;
      }
    }
    if (localMinWeight.trim()) {
      const value = parseInt(localMinWeight.trim(), 10);
      if (!isNaN(value) && value > 0) {
        filters.minWeight = value;
      }
    }
    if (localMaxWeight.trim()) {
      const value = parseInt(localMaxWeight.trim(), 10);
      if (!isNaN(value) && value > 0) {
        filters.maxWeight = value;
      }
    }
    onApply(filters);
  };

  const handleClearFilters = () => {
    setLocalMinHeight("");
    setLocalMaxHeight("");
    setLocalMinWeight("");
    setLocalMaxWeight("");
    onApply({});
  };

  return (
    <div className="bg-[#4D4D4D] p-6 text-white mb-4 rounded">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Height Range</label>
          <div className="flex gap-2">
            <div className="flex-1">
              <input
                type="number"
                min="0"
                placeholder="Min"
                value={localMinHeight}
                onChange={(e) => setLocalMinHeight(e.target.value)}
                className="w-full rounded border-2 border-[#616161] px-3 py-2 bg-[#616161] text-white placeholder:text-gray-400 outline-none focus:border-[#30A7D7]"
              />
            </div>
            <div className="flex-1">
              <input
                type="number"
                min="0"
                placeholder="Max"
                value={localMaxHeight}
                onChange={(e) => setLocalMaxHeight(e.target.value)}
                className="w-full rounded border-2 border-[#616161] px-3 py-2 bg-[#616161] text-white placeholder:text-gray-400 outline-none focus:border-[#30A7D7]"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Weight Range</label>
          <div className="flex gap-2">
            <div className="flex-1">
              <input
                type="number"
                min="0"
                placeholder="Min"
                value={localMinWeight}
                onChange={(e) => setLocalMinWeight(e.target.value)}
                className="w-full rounded border-2 border-[#616161] px-3 py-2 bg-[#616161] text-white placeholder:text-gray-400 outline-none focus:border-[#30A7D7]"
              />
            </div>
            <div className="flex-1">
              <input
                type="number"
                min="0"
                placeholder="Max"
                value={localMaxWeight}
                onChange={(e) => setLocalMaxWeight(e.target.value)}
                className="w-full rounded border-2 border-[#616161] px-3 py-2 bg-[#616161] text-white placeholder:text-gray-400 outline-none focus:border-[#30A7D7]"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button
          onClick={handleApplyFilters}
          className="flex-1 rounded bg-[#4DAD5B] px-4 py-2 text-white transition-colors hover:bg-[#45a050] font-medium"
        >
          Apply Filters
        </button>
        <button
          onClick={handleClearFilters}
          className="flex-1 rounded border-2 border-[#616161] px-4 py-2 text-white transition-colors hover:border-[#30A7D7] font-medium"
        >
          Clear Filters
        </button>
      </div>
    </div>
  );
}

interface SearchSectionProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSearch: () => void;
  minHeight?: number;
  maxHeight?: number;
  minWeight?: number;
  maxWeight?: number;
  onFilterChange: (filters: AdvancedFilters) => void;
}

export default function SearchSection({
  searchQuery,
  onSearchChange,
  onSearch,
  minHeight,
  maxHeight,
  minWeight,
  maxWeight,
  onFilterChange,
}: SearchSectionProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const filterKey = `${minHeight}-${maxHeight}-${minWeight}-${maxWeight}`;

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
            {/* Note to reviewer: I would add the curves in both this component and in details view using an svg icon. I think this would be easier than styling the divs */}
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
            <FilterInputs
              key={filterKey}
              minHeight={minHeight}
              maxHeight={maxHeight}
              minWeight={minWeight}
              maxWeight={maxWeight}
              onApply={onFilterChange}
            />
          )}
        </div>
      </div>
    </div>
  );
}
