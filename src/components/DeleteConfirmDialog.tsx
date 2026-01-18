"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Pokemon } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

interface DeleteConfirmDialogProps {
  pokemon: Pokemon;
  isOpen: boolean;
  onClose: () => void;
}

export default function DeleteConfirmDialog({
  pokemon,
  isOpen,
  onClose,
}: DeleteConfirmDialogProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutate: deletePokemon, isPending } = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/pokemon/${pokemon.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || "Failed to delete Pokemon");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pokemon"] });
      router.push("/");
    },
    onError: (error: Error) => {
      alert(error.message);
    },
  });

  if (!isOpen) return null;

  const displayName =
    pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <h2 className="text-2xl font-bold text-[#333333] mb-4">
          Delete Pokemon
        </h2>

        <p className="text-gray-700 mb-6">
          Are you sure you want to delete <strong>{displayName}</strong>? This
          action cannot be undone.
        </p>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-[#333333] hover:bg-gray-50"
            disabled={isPending}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => deletePokemon()}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
            disabled={isPending}
          >
            {isPending ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
