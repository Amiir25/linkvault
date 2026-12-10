// src/app/(app)/links/new/new-link-form.tsx
"use client";

import { useActionState } from "react";
import { Heart, LoaderCircle } from "lucide-react";
import { Button, ButtonLink } from "@/components/button";
import { FormAlert } from "@/components/form-alert";
import { Input } from "@/components/input";
import { SwitchField } from "@/components/switch-field";
import { Textarea } from "@/components/textarea";
import { createLinkAction, type NewLinkState } from "./actions";

const initialState: NewLinkState = {};

export function NewLinkForm() {
  const [state, formAction, pending] = useActionState(
    createLinkAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      noValidate
      className="flex flex-col gap-gutter-md"
    >
      <Input
        label="URL"
        name="url"
        type="url"
        inputMode="url"
        autoComplete="off"
        placeholder="https://"
        required
        hint="Paste a link from anywhere."
        defaultValue={state.values?.url}
        error={state.fieldErrors?.url}
      />

      <Input
        label="Title"
        name="title"
        autoComplete="off"
        placeholder="e.g., Quiet coffee spots in Kyoto"
        required
        defaultValue={state.values?.title}
        error={state.fieldErrors?.title}
      />

      <Textarea
        label="Notes (optional)"
        name="notes"
        rows={3}
        placeholder="Why are you saving this?"
        defaultValue={state.values?.notes}
        error={state.fieldErrors?.notes}
      />

      <SwitchField
        name="isFavorite"
        label="Mark as favorite"
        icon={Heart}
        defaultChecked={state.values?.isFavorite}
      />

      {state.error && <FormAlert>{state.error}</FormAlert>}

      <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
        <Button type="submit" disabled={pending} className="gap-gutter-sm">
          {pending && (
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          )}
          {pending ? "Saving…" : "Save link"}
        </Button>
        <ButtonLink href="/dashboard" variant="tertiary">
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
