// src/app/(app)/links/link-form.tsx
"use client";

import { useActionState, type ReactNode } from "react";
import { Heart, LoaderCircle } from "lucide-react";
import { Button, ButtonLink } from "@/components/button";
import { FormAlert } from "@/components/form-alert";
import { Input } from "@/components/input";
import { SwitchField } from "@/components/switch-field";
import { Textarea } from "@/components/textarea";
import type { LinkFormState, LinkFormValues } from "@/lib/links/link-schema";
import { FolderSelect, type FolderOption } from "./folder-select";
import { TagInput, type TagSuggestion } from "./tag-input";

type LinkFormProps = {
  action: (prev: LinkFormState, formData: FormData) => Promise<LinkFormState>;
  folders: FolderOption[];
  tagSuggestions: TagSuggestion[];
  initialValues?: LinkFormValues;
  submitLabel: string;
  pendingLabel: string;
  urlHint?: string;
  footer?: ReactNode;
};

export function LinkForm({
  action,
  folders,
  tagSuggestions,
  initialValues,
  submitLabel,
  pendingLabel,
  urlHint,
  footer,
}: LinkFormProps) {
  const [state, formAction, pending] = useActionState<LinkFormState, FormData>(action, {
    values: initialValues,
  });

  return (
    <>
      <form action={formAction} noValidate className="flex flex-col gap-gutter-md">
        <Input
          label="URL"
          name="url"
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder="https://"
          required
          hint={urlHint}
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

        <FolderSelect
          options={folders}
          defaultValue={state.values?.folderId ?? ""}
          error={state.fieldErrors?.folderId}
        />

        <TagInput
          name="tags"
          initialTags={state.values?.tags ?? []}
          suggestions={tagSuggestions}
          error={state.fieldErrors?.tags}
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
            {pending && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {pending ? pendingLabel : submitLabel}
          </Button>
          <ButtonLink href="/dashboard" variant="tertiary">
            Cancel
          </ButtonLink>
        </div>
      </form>
      {footer}
    </>
  );
}