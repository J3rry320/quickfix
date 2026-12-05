import { NextRequest } from "next/server";
import { RepairRequest } from "@/models/RepairRequest";
import { RepairService } from "@/models/RepairService";
import { Brand } from "@/models/Brand";
import { DeviceModel } from "@/models/DeviceModel";
import { withPublicApi } from "@/lib/api/public";
import { apiSuccess } from "@/lib/api/response";
import { calculateComboPricing } from "@/lib/pricing/comboDiscount";
import {
  createRepairRequestSchema,
  getUniqueBookingReference,
} from "@/lib/api/validators";

export const POST = withPublicApi(
  async (request: NextRequest) => {
    const body = await request.json();
    const validatedData = createRepairRequestSchema.parse(body);

    const bookingReference = await getUniqueBookingReference();

    const requestedServices = validatedData.services || [];
    let resolvedServices = requestedServices;
    let authoritativeEstimatedPrice = validatedData.pricing?.estimatedPrice;

    // Recompute authoritative pricing from DB catalog so client/URL tampering cannot alter cost
    if (requestedServices.length > 0) {
      const slugs = requestedServices.map((s) => s.slug).filter(Boolean) as string[];
      const ids = requestedServices.map((s) => s.serviceId).filter(Boolean) as string[];

      const [dbServices, matchedBrand] = await Promise.all([
        RepairService.find({
          isActive: true,
          $or: [
            ...(slugs.length > 0 ? [{ slug: { $in: slugs } }] : []),
            ...(ids.length > 0 ? [{ _id: { $in: ids } }] : []),
          ],
        }).lean(),
        Brand.findOne({
          isActive: true,
          name: { $regex: `^${validatedData.device.brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
        })
          .select("_id")
          .lean(),
      ]);

      const dbModel = matchedBrand
        ? await DeviceModel.findOne({
            brand: matchedBrand._id,
            isActive: true,
            name: { $regex: `^${validatedData.device.model.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
          }).lean()
        : null;

      if (dbServices.length > 0) {
        const matchedItems: Array<{
          serviceId: string;
          name: string;
          slug: string;
          basePrice: number;
        }> = [];

        for (const reqSrv of requestedServices) {
          const found = dbServices.find(
            (ds) =>
              (reqSrv.serviceId && String(ds._id) === reqSrv.serviceId) ||
              (reqSrv.slug && ds.slug === reqSrv.slug)
          );
          if (!found) continue;

          let basePrice = found.startingPrice;
          if (dbModel?.servicePricing) {
            const custom = dbModel.servicePricing.find(
              (sp) => String(sp.service) === String(found._id)
            );
            if (custom?.price) {
              basePrice = custom.price;
            }
          }

          if (!matchedItems.some((m) => m.serviceId === String(found._id))) {
            matchedItems.push({
              serviceId: String(found._id),
              name: found.name,
              slug: found.slug,
              basePrice,
            });
          }
        }

        if (matchedItems.length > 0) {
          const pricing = calculateComboPricing(matchedItems);
          resolvedServices = pricing.items.map((entry) => ({
            serviceId: entry.item.serviceId,
            name: entry.item.name,
            slug: entry.item.slug,
            price: entry.discountedPrice,
          }));
          authoritativeEstimatedPrice = pricing.estimatedTotal;
        }
      }
    } else {
      // Free inspection / no specific repair selected
      authoritativeEstimatedPrice = undefined;
    }

    const legacyService =
      validatedData.service ||
      (resolvedServices.length > 0
        ? resolvedServices[0].serviceId || resolvedServices[0].name
        : undefined);
    const issueDescription =
      validatedData.issueDescription ||
      (resolvedServices.length > 0
        ? resolvedServices.map((s) => s.name).join(", ")
        : "Smartphone Diagnostic & Repair");

    const repairRequest = await RepairRequest.create({
      ...validatedData,
      services: resolvedServices,
      service: legacyService,
      issueDescription,
      bookingReference,
      status: "pending",
      pricing: {
        estimatedPrice: authoritativeEstimatedPrice,
        paymentStatus: "unpaid",
      },
    });

    return apiSuccess(
      {
        message: "Repair request booked successfully",
        bookingReference: repairRequest.bookingReference,
        status: repairRequest.status,
        requestId: repairRequest._id,
        preferredSlot: {
          date: repairRequest.preferredSlot.date,
          timeSlot: repairRequest.preferredSlot.timeSlot,
        },
      },
      201
    );
  },
  { csrf: true, rateLimitType: "auth" }
);
