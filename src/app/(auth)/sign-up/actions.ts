"use server"

import { auth } from "@/lib/auth";
import { APIError } from "better-auth/api";
import { redirect } from "next/navigation";
import z from "zod"

// Sign up schema
const signUpSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters")
        .max(50, "Name is too long"),
    email: z
        .string()
        .trim()
        .toLowerCase()
        .pipe(z.email("Enter a valid email address")),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(50, "Password is too long")
});

export type SignUpState = {
    error?: string;
    fieldErrors?: Partial<Record<"name" | "email" | "password", string>>;
    values?: { name: string; email: string };
};

export async function signUpAction(
    _prevState: SignUpState,
    formData: FormData
): Promise<SignUpState> {
    const raw = {
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
    };

    // Returned on failure so the form can refill
    const values = { name: raw.name, email: raw.email };

    const parsed = signUpSchema.safeParse(raw);
    if (!parsed.success) {
        const fieldErrors: NonNullable<SignUpState["fieldErrors"]> = {};
        for (const issue of parsed.error.issues) {
            const key = issue.path[0] as keyof typeof fieldErrors;
            if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
        }
        return { fieldErrors, values };
    }

    try {
        await auth.api.signUpEmail({ body: parsed.data });
    } catch (e) {
        if (e instanceof APIError) {
            return { error: e.message, values };
        }
        console.error(e);
        return { error: "Something went wrong. Please try again.", values };
    }

    redirect("/dashboard");
}