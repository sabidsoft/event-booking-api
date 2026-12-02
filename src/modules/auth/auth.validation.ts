import { z } from "zod";

const emailSchema = z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .pipe(
        z
            .email("Invalid email address")
            .max(255, "Email must be at most 255 characters"),
    );

export const signupSchema = z.object({
    name: z
        .string({ error: "Name is required" })
        .trim()
        .min(1, "Name is required")
        .max(100, "Name must be at most 100 characters"),
    email: emailSchema,
    password: z
        .string({ error: "Password is required" })
        .min(6, "Password must be at least 6 characters"),
    role: z
        .enum(["attendee", "organizer"], {
            error: "Role must be either attendee or organizer",
        })
        .default("attendee"),
});

export const loginSchema = z.object({
    email: emailSchema,
    password: z
        .string({ error: "Password is required" })
        .min(1, "Password is required"),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;