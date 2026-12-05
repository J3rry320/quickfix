import { RepairRequest } from "@/models/RepairRequest";
import { Brand } from "@/models/Brand";
import { DeviceModel } from "@/models/DeviceModel";
import { RepairService } from "@/models/RepairService";
import { ContactSubmission } from "@/models/ContactSubmission";
import { BlogPost } from "@/models/BlogPost";
import { Review } from "@/models/Review";
import { withAdminAuth } from "@/lib/api/auth";
import { apiSuccess } from "@/lib/api/response";

const EFFECTIVE_PRICE_EXPR = {
  $ifNull: [
    "$pricing.finalPrice",
    { $ifNull: ["$pricing.estimatedPrice", 0] },
  ],
};

function getIstDayBounds() {
  const now = new Date();
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istNow = new Date(now.getTime() + istOffsetMs);

  const istTodayStart = new Date(
    Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate()) -
      istOffsetMs
  );
  const istMonthStart = new Date(
    Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), 1) - istOffsetMs
  );
  const istSevenDaysStart = new Date(istTodayStart.getTime() - 6 * 24 * 60 * 60 * 1000);

  const daySlots: Array<{ date: string; label: string }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(istNow.getTime() - i * 24 * 60 * 60 * 1000);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(d.getUTCDate()).padStart(2, "0");
    const label = new Date(
      Date.UTC(yyyy, d.getUTCMonth(), d.getUTCDate())
    ).toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" });
    daySlots.push({ date: `${yyyy}-${mm}-${dd}`, label });
  }

  return { istTodayStart, istMonthStart, istSevenDaysStart, daySlots };
}

export const GET = withAdminAuth(async () => {
  const { istTodayStart, istMonthStart, istSevenDaysStart, daySlots } =
    getIstDayBounds();

  const [
    repairAggResult,
    totalBrands,
    activeBrands,
    totalModels,
    totalServices,
    activeServices,
    totalContacts,
    newContacts,
    inProgressContacts,
    resolvedContacts,
    blogAggResult,
    reviewAggResult,
    recentRequests,
    recentContacts,
  ] = await Promise.all([
    RepairRequest.aggregate([
      {
        $facet: {
          statusCounts: [
            {
              $group: {
                _id: "$status",
                count: { $sum: 1 },
                totalAmount: { $sum: EFFECTIVE_PRICE_EXPR },
              },
            },
          ],
          todayBookings: [
            { $match: { createdAt: { $gte: istTodayStart } } },
            { $count: "count" },
          ],
          completedByPayment: [
            { $match: { status: "completed" } },
            {
              $group: {
                _id: { $ifNull: ["$pricing.paymentStatus", "unpaid"] },
                count: { $sum: 1 },
                amount: { $sum: EFFECTIVE_PRICE_EXPR },
              },
            },
          ],
          paidPeriods: [
            {
              $match: {
                status: "completed",
                "pricing.paymentStatus": "paid",
              },
            },
            {
              $group: {
                _id: null,
                monthAmount: {
                  $sum: {
                    $cond: [
                      { $gte: ["$updatedAt", istMonthStart] },
                      EFFECTIVE_PRICE_EXPR,
                      0,
                    ],
                  },
                },
                monthCount: {
                  $sum: {
                    $cond: [{ $gte: ["$updatedAt", istMonthStart] }, 1, 0],
                  },
                },
                todayAmount: {
                  $sum: {
                    $cond: [
                      { $gte: ["$updatedAt", istTodayStart] },
                      EFFECTIVE_PRICE_EXPR,
                      0,
                    ],
                  },
                },
                todayCount: {
                  $sum: {
                    $cond: [{ $gte: ["$updatedAt", istTodayStart] }, 1, 0],
                  },
                },
              },
            },
          ],
          paymentMethods: [
            {
              $match: {
                status: "completed",
                "pricing.paymentStatus": "paid",
              },
            },
            {
              $group: {
                _id: { $ifNull: ["$pricing.paymentMethod", "unspecified"] },
                count: { $sum: 1 },
                amount: { $sum: EFFECTIVE_PRICE_EXPR },
              },
            },
          ],
          serviceModes: [
            {
              $group: {
                _id: { $ifNull: ["$serviceMode", "doorstep"] },
                count: { $sum: 1 },
              },
            },
          ],
          topBrands: [
            {
              $group: {
                _id: { $ifNull: ["$device.brand", "Other"] },
                count: { $sum: 1 },
                paidRevenue: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ["$status", "completed"] },
                          { $eq: ["$pricing.paymentStatus", "paid"] },
                        ],
                      },
                      EFFECTIVE_PRICE_EXPR,
                      0,
                    ],
                  },
                },
              },
            },
            { $sort: { count: -1, paidRevenue: -1 } },
            { $limit: 5 },
          ],
          topAreas: [
            {
              $group: {
                _id: { $ifNull: ["$address.area", "Pune"] },
                count: { $sum: 1 },
              },
            },
            { $sort: { count: -1 } },
            { $limit: 5 },
          ],
          dailyTrend: [
            { $match: { createdAt: { $gte: istSevenDaysStart } } },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt",
                    timezone: "+05:30",
                  },
                },
                bookings: { $sum: 1 },
                completed: {
                  $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
                },
                paidRevenue: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ["$status", "completed"] },
                          { $eq: ["$pricing.paymentStatus", "paid"] },
                        ],
                      },
                      EFFECTIVE_PRICE_EXPR,
                      0,
                    ],
                  },
                },
                unpaidAmount: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ["$status", "completed"] },
                          { $ne: ["$pricing.paymentStatus", "paid"] },
                        ],
                      },
                      EFFECTIVE_PRICE_EXPR,
                      0,
                    ],
                  },
                },
              },
            },
          ],
        },
      },
    ]),

    Brand.countDocuments(),
    Brand.countDocuments({ isActive: true }),
    DeviceModel.countDocuments(),
    RepairService.countDocuments(),
    RepairService.countDocuments({ isActive: true }),

    ContactSubmission.countDocuments(),
    ContactSubmission.countDocuments({ status: "new" }),
    ContactSubmission.countDocuments({ status: "in_progress" }),
    ContactSubmission.countDocuments({ status: "resolved" }),

    BlogPost.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          published: { $sum: { $cond: ["$isPublished", 1, 0] } },
          totalViews: { $sum: { $ifNull: ["$viewCount", 0] } },
        },
      },
    ]),

    Review.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          ratingSum: { $sum: "$rating" },
        },
      },
    ]),

    RepairRequest.find()
      .populate("service", "name slug startingPrice")
      .sort({ createdAt: -1 })
      .limit(6)
      .select(
        "bookingReference customer device service serviceMode pricing status createdAt"
      )
      .lean(),

    ContactSubmission.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .select("name phone email subject status createdAt")
      .lean(),
  ]);

  const facet = repairAggResult[0] || {};

  // Status counts & pipeline values
  const statusMap = new Map<string, { count: number; totalAmount: number }>();
  for (const row of facet.statusCounts || []) {
    statusMap.set(row._id, {
      count: row.count || 0,
      totalAmount: row.totalAmount || 0,
    });
  }

  const pendingRepairs = statusMap.get("pending")?.count || 0;
  const confirmedRepairs = statusMap.get("confirmed")?.count || 0;
  const inProgressOnly = statusMap.get("in_progress")?.count || 0;
  const completedRepairs = statusMap.get("completed")?.count || 0;
  const cancelledRepairs = statusMap.get("cancelled")?.count || 0;
  const totalRepairs =
    pendingRepairs +
    confirmedRepairs +
    inProgressOnly +
    completedRepairs +
    cancelledRepairs;

  const activePipelineAmount =
    (statusMap.get("pending")?.totalAmount || 0) +
    (statusMap.get("confirmed")?.totalAmount || 0) +
    (statusMap.get("in_progress")?.totalAmount || 0);

  // Completed repairs split cleanly into Paid vs Unpaid vs COD
  const completedPayMap = new Map<string, { count: number; amount: number }>();
  for (const row of facet.completedByPayment || []) {
    completedPayMap.set(row._id, {
      count: row.count || 0,
      amount: row.amount || 0,
    });
  }

  const paidCompleted = completedPayMap.get("paid") || { count: 0, amount: 0 };
  const unpaidCompleted = completedPayMap.get("unpaid") || {
    count: 0,
    amount: 0,
  };
  const codCompleted = completedPayMap.get("cod") || { count: 0, amount: 0 };
  const paidPeriods = facet.paidPeriods?.[0] || {};

  const serviceModeMap = new Map<string, number>();
  for (const row of facet.serviceModes || []) {
    serviceModeMap.set(row._id, row.count || 0);
  }

  const paymentMethodList = (facet.paymentMethods || []).map(
    (row: { _id: string; count: number; amount: number }) => ({
      method: row._id,
      count: row.count || 0,
      amount: row.amount || 0,
    })
  );

  // Fill 7-day trend gaps with zeros
  const trendMap = new Map<
    string,
    {
      bookings: number;
      completed: number;
      paidRevenue: number;
      unpaidAmount: number;
    }
  >();
  for (const row of facet.dailyTrend || []) {
    trendMap.set(row._id, {
      bookings: row.bookings || 0,
      completed: row.completed || 0,
      paidRevenue: row.paidRevenue || 0,
      unpaidAmount: row.unpaidAmount || 0,
    });
  }
  const dailyTrend = daySlots.map((slot) => {
    const data = trendMap.get(slot.date);
    return {
      date: slot.date,
      label: slot.label,
      bookings: data?.bookings || 0,
      completed: data?.completed || 0,
      paidRevenue: data?.paidRevenue || 0,
      unpaidAmount: data?.unpaidAmount || 0,
    };
  });

  // Blogs
  const blogRow = blogAggResult[0] || { total: 0, published: 0, totalViews: 0 };

  // Reviews
  const reviewMap = new Map<string, { count: number; ratingSum: number }>();
  for (const row of reviewAggResult || []) {
    reviewMap.set(row._id, {
      count: row.count || 0,
      ratingSum: row.ratingSum || 0,
    });
  }
  const approvedReviews = reviewMap.get("approved") || {
    count: 0,
    ratingSum: 0,
  };
  const pendingReviews = reviewMap.get("pending")?.count || 0;
  const rejectedReviews = reviewMap.get("rejected")?.count || 0;
  const totalReviews = approvedReviews.count + pendingReviews + rejectedReviews;
  const avgRating =
    approvedReviews.count > 0
      ? Number((approvedReviews.ratingSum / approvedReviews.count).toFixed(1))
      : 0;

  return apiSuccess({
    stats: {
      revenue: {
        paidTotal: paidCompleted.amount,
        paidCount: paidCompleted.count,
        paidThisMonth: paidPeriods.monthAmount || 0,
        paidThisMonthCount: paidPeriods.monthCount || 0,
        paidToday: paidPeriods.todayAmount || 0,
        paidTodayCount: paidPeriods.todayCount || 0,
        averagePaidTicket:
          paidCompleted.count > 0
            ? Math.round(paidCompleted.amount / paidCompleted.count)
            : 0,
        unpaidTotal: unpaidCompleted.amount,
        unpaidCount: unpaidCompleted.count,
        codTotal: codCompleted.amount,
        codCount: codCompleted.count,
        pendingCollectionTotal: unpaidCompleted.amount + codCompleted.amount,
        pendingCollectionCount: unpaidCompleted.count + codCompleted.count,
        activePipelineTotal: activePipelineAmount,
        activePipelineCount: pendingRepairs + confirmedRepairs + inProgressOnly,
      },
      repairs: {
        total: totalRepairs,
        pending: pendingRepairs,
        confirmed: confirmedRepairs,
        inProgress: confirmedRepairs + inProgressOnly,
        inProgressOnly,
        completed: completedRepairs,
        cancelled: cancelledRepairs,
        today: facet.todayBookings?.[0]?.count || 0,
        serviceModes: {
          doorstep: serviceModeMap.get("doorstep") || 0,
          pickupDrop: serviceModeMap.get("pickup_drop") || 0,
          walkIn: serviceModeMap.get("walk_in") || 0,
        },
        paymentMethods: paymentMethodList,
      },
      catalogue: {
        brands: {
          total: totalBrands,
          active: activeBrands,
        },
        models: {
          total: totalModels,
        },
        services: {
          total: totalServices,
          active: activeServices,
        },
      },
      contacts: {
        total: totalContacts,
        new: newContacts,
        inProgress: inProgressContacts,
        resolved: resolvedContacts,
      },
      blogs: {
        total: blogRow.total || 0,
        published: blogRow.published || 0,
        draft: Math.max(0, (blogRow.total || 0) - (blogRow.published || 0)),
        totalViews: blogRow.totalViews || 0,
      },
      reviews: {
        total: totalReviews,
        approved: approvedReviews.count,
        pending: pendingReviews,
        rejected: rejectedReviews,
        avgRating,
      },
      insights: {
        dailyTrend,
        topBrands: (facet.topBrands || []).map(
          (b: { _id: string; count: number; paidRevenue: number }) => ({
            brand: b._id,
            count: b.count || 0,
            paidRevenue: b.paidRevenue || 0,
          })
        ),
        topAreas: (facet.topAreas || []).map(
          (a: { _id: string; count: number }) => ({
            area: a._id,
            count: a.count || 0,
          })
        ),
      },
      recentRequests,
      recentContacts,
    },
  });
});
