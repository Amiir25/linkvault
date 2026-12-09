"use client";

import { useActionState } from "react";
import { Button } from "@/components/button";
import { FormAlert } from "@/components/form-alert";
import { Input } from "@/components/input";
import { PasswordInput } from "@/components/password-input";
import { signUpAction, type SignUpState } from "./actions";

const initialState: SignUpState = {};

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUpAction, initialState);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-gutter-md">
      <Input
        label="Name"
        name="name"
        autoComplete="name"
        placeholder="Maya Lin"
        required
        defaultValue={state.values?.name}
        error={state.fieldErrors?.name}
      />

      <Input
        label="Email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="maya@example.com"
        required
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />

      <PasswordInput
        label="Password"
        name="password"
        autoComplete="new-password"
        placeholder="Create a password"
        required
        hint="At least 8 characters"
        error={state.fieldErrors?.password}
      />

      {state.error && <FormAlert>{state.error}</FormAlert>}

      <Button type="submit" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}