"use client";

import { useOptimistic } from "react";
import { Heart } from "lucide-react";
import { setFavoriteAction } from "./actions";

export function FavoriteButton({
  linkId,
  isFavorite,
}: {
  linkId: string;
  isFavorite: boolean;
}) {
  const [optimistic, setOptimistic] = useOptimistic(isFavorite);

  async function action() {
    const next = !optimistic;
    setOptimistic(next); // heart flips immediately, the server catches up
    await setFavoriteAction(linkId, next);
  }

  return (
    <form action={action} className="-mr-2 -mt-2 shrink-0">
      <button
        type="submit"
        aria-pressed={optimistic}
        aria-label={optimistic ? "Remove from favorites" : "Add to favorites"}
        className={`inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          optimistic ? "text-primary" : "text-on-surface-variant hover:text-primary"
        }`}
      >
        <Heart aria-hidden="true" className={`size-5 ${optimistic ? "fill-current" : ""}`} />
      </button>
    </form>
  );
}