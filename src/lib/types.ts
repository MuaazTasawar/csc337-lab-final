import { z } from "zod";

export type Role = "student" | "staff";

export type ToolKind =
  | "oscilloscope" | "multimeter" | "arduino" | "raspberry" | "soldering" | "power"
  | "generator" | "microscope" | "calipers" | "printer" | "logic";

/** A: lab equipment */
export type Resource = {
  id: number;
  name: string;
  kind: ToolKind;
  category: string;
  location: string;
  description: string;
  specs: string[];
  totalQuantity: number;
  availableQuantity: number;
};

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

/** B: a loan */
export type Booking = {
  id: number;
  resourceId: number;
  resourceName: string;
  resourceKind: ToolKind;
  userId: number;
  userName: string;
  quantity: number;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
};

export type Page<T> = { data: T[]; meta: { page: number; limit: number; total: number; totalPages: number } };

/** Used by the form in the browser and again by the Route Handler. */
export const bookingInput = z.object({
  resourceId: z.number({ error: "Choose a piece of equipment." }).int().positive("Choose a piece of equipment."),
  quantity: z
    .number({ error: "Enter how many units you need." })
    .int("Units must be a whole number.")
    .min(1, "Enter at least 1 unit."),
});
export type BookingInput = z.infer<typeof bookingInput>;
