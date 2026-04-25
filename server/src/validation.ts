import { z } from "zod";

const passwordRules =
  "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters."),
  email: z.email("Enter a valid email address.").transform((value) => value.toLowerCase()),
  phone: z
    .string()
    .trim()
    .regex(/^\+\d{1,4} \d{10}$/, "Phone number must include a country code and exactly 10 digits."),
  city: z.string().trim().min(2, "City must be at least 2 characters."),
  password: z
    .string()
    .min(8, passwordRules)
    .regex(/[A-Z]/, passwordRules)
    .regex(/[a-z]/, passwordRules)
    .regex(/[0-9]/, passwordRules)
    .regex(/[^A-Za-z0-9]/, passwordRules)
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email address.").transform((value) => value.toLowerCase()),
  password: z.string().min(1, "Password is required.")
});
