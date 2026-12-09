import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name is too long"),
  phone: z.string().trim().max(30, "Phone number is too long").optional().or(z.literal("")),
  defaultAddress: z
    .string()
    .trim()
    .max(500, "Address is too long")
    .optional()
    .or(z.literal("")),
});

export const createReviewSchema = z.object({
  restaurantId: z.string().min(1, "Restaurant ID is required").max(128),
  rating: z.number().int().min(1, "Rating must be 1 to 5").max(5, "Rating must be 1 to 5"),
  comment: z
    .string()
    .trim()
    .min(3, "Review must be at least 3 characters")
    .max(500, "Review must be 500 characters or fewer"),
});
