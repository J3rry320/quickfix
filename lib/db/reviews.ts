import { cacheLife, cacheTag } from "next/cache";
import { connectDb } from "@/lib/mongodb";
import { Review } from "@/models/Review";

export interface PublicReviewItem {
  _id: string;
  name: string;
  rating: number;
  comment: string;
  deviceModel?: string;
  serviceType?: string;
  area?: string;
  isFeatured?: boolean;
  createdAt: string;
}

export interface ApprovedReviewsResult {
  reviews: PublicReviewItem[];
  total: number;
  avgRating: number;
}

/**
 * Fetch approved customer reviews and aggregate rating from MongoDB.
 */
export async function getCachedApprovedReviews(options: {
  limit?: number;
  area?: string;
  deviceModel?: string;
} = {}): Promise<ApprovedReviewsResult> {
  "use cache";
  cacheLife("hours");
  cacheTag("reviews");

  const { limit = 12, area, deviceModel } = options;

  try {
    await connectDb();

    const filter: Record<string, unknown> = { status: "approved" };
    if (area && area.trim()) {
      filter.area = { $regex: area.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    }
    if (deviceModel && deviceModel.trim()) {
      filter.deviceModel = {
        $regex: deviceModel.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      };
    }

    const [dbReviews, total, aggregate] = await Promise.all([
      Review.find(filter)
        .select("_id name rating comment deviceModel serviceType area createdAt isFeatured")
        .sort({ isFeatured: -1, createdAt: -1 })
        .limit(limit)
        .lean(),
      Review.countDocuments(filter),
      Review.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            avgRating: { $avg: "$rating" },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    return {
      reviews: (dbReviews || []).map((r) => ({
        _id: String(r._id),
        name: r.name,
        rating: r.rating,
        comment: r.comment,
        deviceModel: r.deviceModel,
        serviceType: r.serviceType,
        area: r.area,
        isFeatured: r.isFeatured,
        createdAt: r.createdAt
          ? new Date(r.createdAt).toISOString()
          : new Date().toISOString(),
      })),
      total: total || 0,
      avgRating: aggregate[0]?.avgRating ? Number(aggregate[0].avgRating.toFixed(1)) : 0,
    };
  } catch (err) {
    console.error("Failed to load reviews from database:", err);
    return {
      reviews: [],
      total: 0,
      avgRating: 0,
    };
  }
}
