"use client";

import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Pokemon } from "@/lib/api";

interface CreatePokemonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreatePokemonModal({
  isOpen,
  onClose,
}: CreatePokemonModalProps) {
  const [name, setName] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      setName("");
      setHeight("");
      setWeight("");
      setImageUrl("");
      setErrors({});
    }
  }, [isOpen]);

  const { mutate: createPokemon, isPending } = useMutation({
    mutationFn: async (data: {
      name: string;
      height: number;
      weight: number;
      imageUrl?: string;
    }) => {
      const response = await fetch("/api/pokemon", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || "Failed to create Pokemon");
      }

      return response.json();
    },
    onSuccess: (newPokemon: Pokemon) => {
      queryClient.invalidateQueries({ queryKey: ["pokemon"] });
      onClose();
      router.push(`/pokemon/${newPokemon.id}`);
    },
    onError: (error: Error) => {
      setErrors({ submit: error.message });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = "Name is required";
    }

    const heightNum = parseInt(height, 10);
    if (!height || isNaN(heightNum) || heightNum <= 0) {
      newErrors.height = "Height must be a positive integer";
    }

    const weightNum = parseInt(weight, 10);
    if (!weight || isNaN(weightNum) || weightNum <= 0) {
      newErrors.weight = "Weight must be a positive integer";
    }

    if (imageUrl && imageUrl.trim()) {
      try {
        new URL(imageUrl);
      } catch {
        newErrors.imageUrl = "Image URL must be a valid URL";
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    createPokemon({
      name: name.trim(),
      height: heightNum,
      weight: weightNum,
      imageUrl: imageUrl.trim() || undefined,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <h2 className="text-2xl font-bold text-[#333333] mb-4">
          Create New Pokemon
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#333333] mb-1">
              Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#30A7D7]"
              required
            />
            {errors.name && (
              <p className="text-red-600 text-sm mt-1">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#333333] mb-1">
              Height (decimeters) *
            </label>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#30A7D7]"
              required
              min="1"
            />
            {errors.height && (
              <p className="text-red-600 text-sm mt-1">{errors.height}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#333333] mb-1">
              Weight (hectograms) *
            </label>
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#30A7D7]"
              required
              min="1"
            />
            {errors.weight && (
              <p className="text-red-600 text-sm mt-1">{errors.weight}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#333333] mb-1">
              Image URL
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#30A7D7]"
              placeholder="https://example.com/image.png"
            />
            {errors.imageUrl && (
              <p className="text-red-600 text-sm mt-1">{errors.imageUrl}</p>
            )}
          </div>

          {errors.submit && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3">
              <p className="text-red-800 text-sm">{errors.submit}</p>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-[#333333] hover:bg-gray-50"
              disabled={isPending}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-[#30A7D7] text-white rounded-md hover:bg-[#2a96c5] disabled:opacity-50"
              disabled={isPending}
            >
              {isPending ? "Creating..." : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
