// src/app/(auth)/sign-in/sign-in-form.tsx
"use client";

import { useActionState } from "react";
import { Button } from "@/components/button";
import { FormAlert } from "@/components/form-alert";
import { Input } from "@/components/input";
import { PasswordInput } from "@/components/password-input";
import { signInAction, type SignInState } from "./actions";

const initialState: SignInState = {};

export function SignInForm() {
  const [state, formAction, pending] = useActionState(signInAction, initialState);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-gutter-md">
      <Input
        label="Email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="you@example.com"
        required
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />

      <PasswordInput
        label="Password"
        name="password"
        autoComplete="current-password"
        placeholder="Enter your password"
        required
        error={state.fieldErrors?.password}
        invalid={Boolean(state.error)}
      />

      {state.error && <FormAlert>{state.error}</FormAlert>}

      <Button type="submit" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}