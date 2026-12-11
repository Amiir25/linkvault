// src/app/(app)/links/tag-input.tsx
"use client";

import { useId, useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import { MAX_TAGS, normalizeTag } from "@/lib/links/tags";

export type TagSuggestion = { name: string; count: number };

type Option =
  | { kind: "existing"; name: string; count: number }
  | { kind: "create"; name: string };

export function TagInput({
  name,
  initialTags,
  suggestions,
  error,
}: {
  name: string;
  initialTags: string[];
  suggestions: TagSuggestion[];
  error?: string;
}) {
  const [tags, setTags] = useState(initialTags);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputId = useId();
  const listId = useId();
  const hintId = useId();

  const atLimit = tags.length >= MAX_TAGS;
  const query = normalizeTag(text);

  const options = useMemo<Option[]>(() => {
    if (!query) return [];
    const existing: Option[] = suggestions
      .filter((s) => !tags.includes(s.name) && s.name.includes(query))
      .sort(
        (a, b) =>
          Number(b.name.startsWith(query)) - Number(a.name.startsWith(query)) ||
          a.name.localeCompare(b.name)
      )
      .slice(0, 6)
      .map((s) => ({ kind: "existing" as const, name: s.name, count: s.count }));

    const exact = tags.includes(query) || suggestions.some((s) => s.name === query);
    return exact ? existing : [...existing, { kind: "create" as const, name: query }];
  }, [query, suggestions, tags]);

  const showList = open && !atLimit && options.length > 0;
  const activeIndex = active < options.length ? active : -1;

  function commit(raws: string[]) {
    setTags((prev) => {
      const next = [...prev];
      for (const raw of raws) {
        const tag = normalizeTag(raw);
        if (tag && !next.includes(tag) && next.length < MAX_TAGS) next.push(tag);
      }
      return next;
    });
  }

  function pick(option: Option) {
    commit([option.name]);
    setText("");
    setActive(-1);
  }

  function onChange(value: string) {
    if (value.includes(",")) {
      const parts = value.split(","); // also handles pasting "a, b, c"
      commit(parts.slice(0, -1));
      setText(parts[parts.length - 1]);
    } else {
      setText(value);
    }
    setOpen(true);
    setActive(-1);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    switch (e.key) {
      case "ArrowDown":
        if (options.length) {
          e.preventDefault();
          setOpen(true);
          setActive((i) => (i + 1) % options.length);
        }
        break;
      case "ArrowUp":
        if (options.length) {
          e.preventDefault();
          setOpen(true);
          setActive((i) => (i <= 0 ? options.length - 1 : i - 1));
        }
        break;
      case "Enter":
        e.preventDefault(); // Enter must never submit the form from here
        if (showList && activeIndex >= 0) pick(options[activeIndex]);
        else if (text.trim()) {
          commit([text]);
          setText("");
        }
        break;
      case "Escape":
        if (showList) {
          e.preventDefault();
          setOpen(false);
        }
        break;
      case "Backspace":
        if (!text && tags.length) setTags((prev) => prev.slice(0, -1));
        break;
    }
  }

  function onBlur() {
    if (text.trim()) commit([text]); // keep what was typed instead of dropping it
    setText("");
    setOpen(false);
    setActive(-1);
  }

  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={inputId} className="text-label-md text-on-surface">
        Tags
      </label>

      <div className="relative">
        <input
          id={inputId}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          aria-describedby={hintId}
          aria-invalid={Boolean(error) || undefined}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
          onFocus={() => setOpen(true)}
          disabled={atLimit}
          maxLength={40}
          autoComplete="off"
          autoCapitalize="none"
          enterKeyHint="done"
          placeholder={atLimit ? "Tag limit reached" : "Add a tag and press Enter"}
          className={`min-h-11 w-full rounded-default border px-3.5 py-2.5 text-body-md text-on-surface transition-colors placeholder:text-outline focus:outline-none focus:ring-2 disabled:opacity-60 ${
            error
              ? "border-error bg-error-container/20 focus:border-error focus:ring-error/20"
              : "border-outline-variant bg-surface-container-lowest focus:border-primary focus:ring-primary/20"
          }`}
        />

        {showList && (
          <ul
            id={listId}
            role="listbox"
            aria-label="Tag suggestions"
            className="absolute inset-x-0 top-full z-20 mt-1 flex flex-col gap-0.5 rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-1.5 shadow-md"
          >
            {options.map((option, i) => (
              <li
                key={`${option.kind}-${option.name}`}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === activeIndex}
                onMouseDown={(e) => e.preventDefault()} // keep focus in the input
                onClick={() => pick(option)}
                className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-sm px-3 py-2 ${
                  i === activeIndex ? "bg-surface-container-low" : "hover:bg-surface-container-low"
                } ${option.kind === "create" && i > 0 ? "mt-0.5 border-t border-outline-variant/40" : ""}`}
              >
                {option.kind === "existing" ? (
                  <>
                    <span className="truncate text-body-md text-on-surface">#{option.name}</span>
                    <span className="shrink-0 text-body-sm text-on-surface-variant">
                      {option.count} {option.count === 1 ? "link" : "links"}
                    </span>
                  </>
                ) : (
                  <span className="flex items-center gap-gutter-sm text-label-lg text-primary">
                    <Plus aria-hidden="true" className="size-[18px]" />
                    Create “{option.name}”
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {error ? (
        <p id={hintId} className="text-body-sm text-error">
          {error}
        </p>
      ) : (
        <p id={hintId} className="text-body-sm text-on-surface-variant">
          Up to {MAX_TAGS} tags
        </p>
      )}

      {tags.length > 0 && (
        <ul aria-label="Chosen tags" className="flex flex-wrap items-center gap-gutter-sm pt-1">
          {tags.map((tag) => (
            <li
              key={tag}
              className="inline-flex min-h-11 items-center rounded-full bg-secondary-container/70 pl-3.5 pr-1 text-on-secondary-container"
            >
              <span className="text-label-md">#{tag}</span>
              <button
                type="button"
                aria-label={`Remove #${tag} tag`}
                onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                className="inline-flex size-11 items-center justify-center rounded-full hover:bg-secondary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X aria-hidden="true" className="size-[18px]" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {tags.map((tag) => (
        <input key={tag} type="hidden" name={name} value={tag} />
      ))}
    </div>
  );
}