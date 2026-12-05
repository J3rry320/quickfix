import { z } from "zod";
import { getIstDateString, getIstMinutesFromMidnight, CUTOFFS } from "@/lib/date";
import { isPunePincode } from "@/lib/pune-pincodes";

export const stageDeviceSchema = z.object({
  brand: z
    .string()
    .trim()
    .min(1, "Please select your phone brand.")
    .max(60, "Brand name is too long."),
  model: z
    .string()
    .trim()
    .min(1, "Please select or enter your device model.")
    .max(80, "Model name is too long."),
});

export const stageServiceBaseSchema = z.object({
  selectedServiceSlugs: z.array(z.string().trim()).default([]),
  issueDescription: z
    .string()
    .trim()
    .max(500, "Issue description is too long (maximum 500 characters).")
    .optional(),
  additionalNotes: z
    .string()
    .trim()
    .max(1000, "Additional notes cannot exceed 1000 characters.")
    .optional(),
});

export const stageServiceSchema = stageServiceBaseSchema.refine(
  (val) =>
    (val.selectedServiceSlugs && val.selectedServiceSlugs.length > 0) ||
    Boolean(val.issueDescription?.trim()),
  {
    message: "Please select at least one repair service or opt for a free shop inspection.",
    path: ["selectedServiceSlugs"],
  }
);

export const stageConfirmBaseSchema = z.object({
  serviceMode: z
    .enum(["doorstep", "pickup_drop", "walk_in"])
    .default("doorstep"),
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(100, "Name cannot exceed 100 characters.")
    .regex(/^[a-zA-Z\s.'-]+$/, "Please enter a valid name containing letters and spaces only."),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit Indian mobile number."),
  streetAddress: z
    .string()
    .trim()
    .max(200, "Address cannot exceed 200 characters.")
    .optional()
    .default(""),
  area: z
    .string()
    .trim()
    .max(100, "Area name cannot exceed 100 characters.")
    .optional()
    .default(""),
  pincode: z
    .string()
    .trim()
    .optional()
    .default(""),
  date: z
    .string()
    .trim()
    .min(1, "Please select your preferred repair date.")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format. Expected YYYY-MM-DD.")
    .refine(
      (val) => {
        const d = new Date(val);
        return !isNaN(d.getTime());
      },
      { message: "Please provide a valid calendar date." }
    )
    .refine(
      (val) => {
        const todayIst = getIstDateString(0);
        return val >= todayIst;
      },
      { message: "Booking date cannot be in the past." }
    )
    .refine(
      (val) => {
        const maxIst = getIstDateString(30);
        return val <= maxIst;
      },
      { message: "Booking date cannot be more than 30 days in advance." }
    ),
  timeSlot: z
    .string()
    .trim()
    .min(3, "Please select your preferred time slot.")
    .max(100, "Time slot description is too long."),
});

/**
 * Super-refinement for date, timeSlot, and doorstep pickup address requirements.
 */
function refineConfirmStage(
  data: {
    serviceMode?: "doorstep" | "pickup_drop" | "walk_in";
    streetAddress?: string;
    area?: string;
    pincode?: string;
    date: string;
    timeSlot: string;
  },
  ctx: z.RefinementCtx
) {
  const mode = data.serviceMode || "doorstep";

  if (mode !== "walk_in") {
    const cleanArea = (data.area || "").trim();
    const cleanPincode = (data.pincode || "").trim();
    const cleanAddress = (data.streetAddress || "").trim();

    if (cleanArea.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["area"],
        message: "Please select or enter your Pune area or locality.",
      });
    }

    if (!cleanPincode) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["pincode"],
        message: "Please enter your 6-digit Pune pincode.",
      });
    } else if (!/^\d{6}$/.test(cleanPincode)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["pincode"],
        message: "Pincode must be exactly 6 digits.",
      });
    } else if (!isPunePincode(cleanPincode)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["pincode"],
        message:
          "QuickFix operates exclusively in Pune & PCMC. Please enter a valid Pune pincode (e.g. 411030, 411004, 411038).",
      });
    }

    if (cleanAddress.length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["streetAddress"],
        message: "Please enter your flat/house number and building or street name.",
      });
    } else {
      const pincodeMatch = cleanAddress.match(/\b\d{6}\b/);
      if (pincodeMatch && !isPunePincode(pincodeMatch[0])) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["streetAddress"],
          message: "We only provide doorstep pickup across Pune & PCMC (Pincode must be in Pune).",
        });
      }
    }
  }

  const todayIst = getIstDateString(0);
  const istMinutes = getIstMinutesFromMidnight();

  if (data.date === todayIst) {
    if (istMinutes > CUTOFFS.EXPRESS_MINUTES) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["date"],
        message: "Bookings for today are closed (operating cutoff is 8:15 PM). Please select tomorrow or a future date.",
      });
      return;
    }

    const slotLower = data.timeSlot.toLowerCase();
    if (slotLower.includes("morning") && istMinutes >= CUTOFFS.MORNING_MINUTES) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["timeSlot"],
        message: "The Morning slot has already passed for today. Please select another slot.",
      });
    } else if (slotLower.includes("afternoon") && istMinutes >= CUTOFFS.AFTERNOON_MINUTES) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["timeSlot"],
        message: "The Afternoon slot has already passed for today. Please select Evening or tomorrow.",
      });
    } else if (slotLower.includes("evening") && istMinutes >= CUTOFFS.EVENING_MINUTES) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["timeSlot"],
        message: "The Evening slot has already passed for today. Please select tomorrow.",
      });
    } else if (slotLower.includes("express") && istMinutes > CUTOFFS.EXPRESS_MINUTES) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["timeSlot"],
        message: "Express dispatch is closed for today. Please select tomorrow morning.",
      });
    }
  }
}

export const stageConfirmSchema = stageConfirmBaseSchema.superRefine(refineConfirmStage);

export const fullBookingSchema = stageDeviceSchema
  .merge(stageServiceBaseSchema)
  .merge(stageConfirmBaseSchema)
  .superRefine(refineConfirmStage);

export type BookingFieldErrors = Record<string, string>;

/**
 * Utility to extract clean, field-keyed error messages from Zod issues without clutter.
 */
export function formatZodIssues(issues: z.ZodIssue[]): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path[issue.path.length - 1] as string;
    if (key && !errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}
