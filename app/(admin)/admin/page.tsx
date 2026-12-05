"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Wrench,
  MessageSquare,
  ArrowUpRight,
  Layers,
  BookOpen,
  FileText,
  IndianRupee,
  TrendingUp,
  Star,
  Wallet,
} from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { Skeleton } from "@/components/ui/Skeleton";
import { adminFetch } from "@/lib/admin/api";
import AdminStatusBadge from "@/components/admin/ui/AdminStatusBadge";
import MetricInfoTip from "@/components/admin/dashboard/MetricInfoTip";
import {
  SevenDayTrendChart,
  StatusDonutCard,
  DemandBarPanels,
  type DailyTrendPoint,
  type BrandInsight,
  type AreaInsight,
  type PaymentMethodSummary,
} from "@/components/admin/dashboard/DashboardCharts";

interface StatsData {
  revenue: {
    paidTotal: number;
    paidCount: number;
    paidThisMonth: number;
    paidThisMonthCount: number;
    paidToday: number;
    paidTodayCount: number;
    averagePaidTicket: number;
    unpaidTotal: number;
    unpaidCount: number;
    codTotal: number;
    codCount: number;
    pendingCollectionTotal: number;
    pendingCollectionCount: number;
    activePipelineTotal: number;
    activePipelineCount: number;
  };
  repairs: {
    total: number;
    pending: number;
    confirmed: number;
    inProgress: number;
    inProgressOnly: number;
    completed: number;
    cancelled: number;
    today: number;
    serviceModes: {
      doorstep: number;
      pickupDrop: number;
      walkIn: number;
    };
    paymentMethods: PaymentMethodSummary[];
  };
  catalogue: {
    brands: { total: number; active: number };
    models: { total: number };
    services: { total: number; active: number };
  };
  contacts: {
    total: number;
    new: number;
    inProgress: number;
    resolved: number;
  };
  blogs: {
    total: number;
    published: number;
    draft: number;
    totalViews: number;
  };
  reviews: {
    total: number;
    approved: number;
    pending: number;
    rejected: number;
    avgRating: number;
  };
  insights: {
    dailyTrend: DailyTrendPoint[];
    topBrands: BrandInsight[];
    topAreas: AreaInsight[];
  };
  recentRequests: Array<{
    _id: string;
    bookingReference: string;
    customer?: { name?: string; phone?: string };
    device?: { brand?: string; model?: string };
    service?: { name?: string } | string | null;
    serviceMode?: string;
    pricing?: {
      estimatedPrice?: number;
      finalPrice?: number;
      paymentStatus?: "unpaid" | "paid" | "cod";
    };
    status: string;
    createdAt: string;
  }>;
  recentContacts: Array<{
    _id: string;
    name: string;
    phone: string;
    email: string;
    subject: string;
    status: string;
    createdAt: string;
  }>;
}

interface AdminUser {
  name: string;
  email: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch<{ user: AdminUser }>("/api/auth/me")
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {});

    adminFetch<{ stats: StatsData }>("/api/admin/stats")
      .then((data) => {
        if (data?.stats) setStats(data.stats);
      })
      .catch((err) => {
        console.error("Failed to fetch admin stats", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const [todayFormatted, setTodayFormatted] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setTodayFormatted(
        new Date().toLocaleDateString("en-IN", {
          weekday: "long",
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      );
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const resolvedRepairsCount =
    (stats?.repairs.completed ?? 0) + (stats?.repairs.cancelled ?? 0);
  const completionRate =
    resolvedRepairsCount > 0
      ? Math.round(((stats?.repairs.completed ?? 0) / resolvedRepairsCount) * 100)
      : 0;

  return (
    <AdminShell
      title="Operations Overview"
      subtitle={
        todayFormatted
          ? `Revenue, repair pipeline & operations as of ${todayFormatted}`
          : "Revenue, repair pipeline & operations"
      }
    >
      <div className="space-y-8">
        {/* Welcome Banner with Inline Quick Links */}
        <div className="rounded-2xl bg-tech-slate p-5 sm:p-7 text-clean-white shadow-lg border border-border-dark flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-tech-slate-dark px-3 py-1 text-xs font-bold text-electric-amber-on-dark border border-border-on-dark">
              <span className="h-2 w-2 rounded-full bg-success-on-dark" />
              <span>System Live • Pune Central Control</span>
            </div>
            <h2 className="font-heading text-xl sm:text-2xl font-extrabold tracking-tight">
              Welcome, {user?.name || user?.email?.split("@")[0] || "Admin"}!
            </h2>
            <p className="text-xs sm:text-sm text-text-on-dark-muted max-w-xl">
              Clear snapshot of paid revenue, pending collections, active repair stages, and customer enquiries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin/repairs"
              className="inline-flex items-center gap-2 rounded-xl bg-flash-orange px-4 py-2.5 text-xs font-bold text-clean-white hover:bg-flash-orange-hover shadow-sm active:scale-95 transition-all"
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>Manage Repairs</span>
            </Link>
            <Link
              href="/admin/repairs?status=pending"
              className="inline-flex items-center gap-1.5 rounded-xl bg-tech-slate-dark border border-border-on-dark px-3.5 py-2.5 text-xs font-semibold text-clean-white hover:border-flash-orange-on-dark transition-colors"
            >
              <span>Pending ({stats?.repairs.pending ?? 0})</span>
            </Link>
            <Link
              href="/admin/reviews"
              className="inline-flex items-center gap-1.5 rounded-xl bg-tech-slate-dark border border-border-on-dark px-3.5 py-2.5 text-xs font-semibold text-clean-white hover:border-flash-orange-on-dark transition-colors"
            >
              <span>Reviews ({stats?.reviews.pending ?? 0})</span>
            </Link>
            <Link
              href="/admin/catalogue/models"
              className="inline-flex items-center gap-1.5 rounded-xl bg-tech-slate-dark border border-border-on-dark px-3.5 py-2.5 text-xs font-semibold text-clean-white hover:border-flash-orange-on-dark transition-colors"
            >
              <span>Model Pricing</span>
            </Link>
          </div>
        </div>

        {/* Section 1: Core Financial & Repair KPIs */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-xs sm:text-sm font-bold uppercase tracking-wider text-text-muted">
              Key Performance Indicators
            </h3>
            {stats && (
              <span className="text-xs text-text-secondary font-medium">
                Today: <strong>{stats.repairs.today}</strong> new bookings •{" "}
                <strong className="text-success-text">
                  ₹{stats.revenue.paidToday.toLocaleString("en-IN")}
                </strong>{" "}
                paid
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-border-default bg-clean-white p-5 space-y-3"
                >
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-8 w-24" />
                  <Skeleton className="h-3 w-40" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {/* KPI 1: Paid Revenue */}
              <Link
                href="/admin/repairs?status=completed"
                className="group rounded-2xl border border-border-default bg-clean-white p-5 shadow-xs hover:border-success/50 hover:shadow-md transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Paid Revenue
                    </span>
                    <MetricInfoTip
                      title="Paid Revenue"
                      description="Total revenue collected from completed repairs with Payment Status = Paid (uses Final Price if entered on Job Sheet, otherwise Estimated Price)."
                      align="left"
                    />
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-success-light text-success-text">
                    <IndianRupee className="h-4 w-4" />
                  </div>
                </div>

                <div>
                  <p className="font-heading text-2xl sm:text-3xl font-extrabold text-tech-slate tabular-nums">
                    ₹{(stats?.revenue.paidTotal ?? 0).toLocaleString("en-IN")}
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    {stats?.revenue.paidCount ?? 0} paid repairs • Avg ₹
                    {(stats?.revenue.averagePaidTicket ?? 0).toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-border-subtle flex items-center justify-between text-xs">
                  <span className="text-text-muted">This month</span>
                  <span className="font-bold text-success-text tabular-nums">
                    ₹{(stats?.revenue.paidThisMonth ?? 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </Link>

              {/* KPI 2: Pending Collection (Unpaid & COD separated) */}
              <Link
                href="/admin/repairs?status=completed"
                className="group rounded-2xl border border-border-default bg-clean-white p-5 shadow-xs hover:border-warning/50 hover:shadow-md transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Pending Collection
                    </span>
                    <MetricInfoTip
                      title="Pending Collection"
                      description="Revenue from completed repairs not yet marked Paid — split cleanly between Unpaid invoices and Cash-on-Delivery (COD) awaiting reconciliation."
                    />
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-warning-light text-warning-text">
                    <Wallet className="h-4 w-4" />
                  </div>
                </div>

                <div>
                  <p className="font-heading text-2xl sm:text-3xl font-extrabold text-tech-slate tabular-nums">
                    ₹{(stats?.revenue.pendingCollectionTotal ?? 0).toLocaleString("en-IN")}
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    {stats?.revenue.pendingCollectionCount ?? 0} completed awaiting settlement
                  </p>
                </div>

                <div className="pt-2.5 border-t border-border-subtle flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-error-text tabular-nums">
                    {stats?.revenue.unpaidCount ?? 0} Unpaid (₹
                    {(stats?.revenue.unpaidTotal ?? 0).toLocaleString("en-IN")})
                  </span>
                  <span className="font-bold text-warning-text tabular-nums">
                    {stats?.revenue.codCount ?? 0} COD (₹
                    {(stats?.revenue.codTotal ?? 0).toLocaleString("en-IN")})
                  </span>
                </div>
              </Link>

              {/* KPI 3: Active Pipeline */}
              <Link
                href="/admin/repairs?status=pending"
                className="group rounded-2xl border border-border-default bg-clean-white p-5 shadow-xs hover:border-info/50 hover:shadow-md transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Active Pipeline
                    </span>
                    <MetricInfoTip
                      title="Active Pipeline"
                      description="Estimated value of open repair jobs currently in Pending, Confirmed, or In Progress (Lab) stages — expected revenue once completed."
                    />
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-info-light text-info-text">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                </div>

                <div>
                  <p className="font-heading text-2xl sm:text-3xl font-extrabold text-tech-slate tabular-nums">
                    ₹{(stats?.revenue.activePipelineTotal ?? 0).toLocaleString("en-IN")}
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    {stats?.revenue.activePipelineCount ?? 0} open repair jobs
                  </p>
                </div>

                <div className="pt-2.5 border-t border-border-subtle grid grid-cols-3 gap-1 text-[11px] font-bold text-center">
                  <span className="rounded-md bg-warning-light text-warning-text py-0.5">
                    {stats?.repairs.pending ?? 0} Pending
                  </span>
                  <span className="rounded-md bg-info-light text-info-text py-0.5">
                    {stats?.repairs.confirmed ?? 0} Conf.
                  </span>
                  <span className="rounded-md bg-flash-orange/10 text-flash-orange py-0.5">
                    {stats?.repairs.inProgressOnly ?? 0} In Lab
                  </span>
                </div>
              </Link>

              {/* KPI 4: Repair Volume & Fulfillment */}
              <Link
                href="/admin/repairs"
                className="group rounded-2xl border border-border-default bg-clean-white p-5 shadow-xs hover:border-flash-orange/50 hover:shadow-md transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Repair Volume
                    </span>
                    <MetricInfoTip
                      title="Repair Volume & Completion Rate"
                      description="Total repair bookings received to date. Completion Rate equals Completed ÷ (Completed + Cancelled), excluding active open jobs."
                    />
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-flash-orange/10 text-flash-orange">
                    <Wrench className="h-4 w-4" />
                  </div>
                </div>

                <div>
                  <p className="font-heading text-2xl sm:text-3xl font-extrabold text-tech-slate tabular-nums">
                    {stats?.repairs.total ?? 0}
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    {completionRate}% completion rate on closed jobs
                  </p>
                </div>

                <div className="pt-2.5 border-t border-border-subtle flex items-center justify-between text-xs font-bold">
                  <span className="text-success-text">
                    {stats?.repairs.completed ?? 0} Completed
                  </span>
                  <span className="text-error-text">
                    {stats?.repairs.cancelled ?? 0} Cancelled
                  </span>
                </div>
              </Link>
            </div>
          )}
        </section>

        {/* Section 2: Analytics & Visual Graphs */}
        {!loading && stats && (
          <section className="space-y-4">
            <h3 className="font-heading text-xs sm:text-sm font-bold uppercase tracking-wider text-text-muted">
              Analytics &amp; Trends
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SevenDayTrendChart data={stats.insights.dailyTrend} />
              <StatusDonutCard
                total={stats.repairs.total}
                paidTotal={stats.revenue.paidTotal}
                pendingCollectionTotal={stats.revenue.pendingCollectionTotal}
                paymentMethods={stats.repairs.paymentMethods}
                segments={[
                  {
                    label: "Completed",
                    count: stats.repairs.completed,
                    colorVar: "var(--color-success)",
                    dotClass: "bg-success",
                  },
                  {
                    label: "In Lab",
                    count: stats.repairs.inProgressOnly,
                    colorVar: "var(--color-flash-orange)",
                    dotClass: "bg-flash-orange",
                  },
                  {
                    label: "Confirmed",
                    count: stats.repairs.confirmed,
                    colorVar: "var(--color-info)",
                    dotClass: "bg-info",
                  },
                  {
                    label: "Pending",
                    count: stats.repairs.pending,
                    colorVar: "var(--color-warning)",
                    dotClass: "bg-warning",
                  },
                  {
                    label: "Cancelled",
                    count: stats.repairs.cancelled,
                    colorVar: "var(--color-error)",
                    dotClass: "bg-error",
                  },
                ]}
              />
            </div>

            <DemandBarPanels
              topBrands={stats.insights.topBrands}
              topAreas={stats.insights.topAreas}
              serviceModes={stats.repairs.serviceModes}
            />
          </section>
        )}

        {/* Section 3: Enquiries, Reviews & Catalogue Health */}
        <section className="space-y-4">
          <h3 className="font-heading text-xs sm:text-sm font-bold uppercase tracking-wider text-text-muted">
            Enquiries, Reviews &amp; Content
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Enquiries */}
            <Link
              href="/admin/contacts"
              className="group rounded-2xl border border-border-default bg-clean-white p-5 shadow-xs hover:border-info/50 transition-all flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Enquiries
                  </span>
                  <MetricInfoTip
                    title="Contact Enquiries"
                    description="General callback and contact form submissions separated by status: New (unanswered), In Progress (followed up), and Resolved."
                    align="left"
                  />
                </div>
                <MessageSquare className="h-4 w-4 text-info" />
              </div>
              <p className="font-heading text-2xl font-extrabold text-tech-slate tabular-nums">
                {stats?.contacts.total ?? 0}
              </p>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                <span className="rounded-md bg-warning-light px-2 py-0.5 text-warning-text">
                  {stats?.contacts.new ?? 0} New
                </span>
                <span className="rounded-md bg-info-light px-2 py-0.5 text-info-text">
                  {stats?.contacts.inProgress ?? 0} Active
                </span>
                <span className="rounded-md bg-success-light px-2 py-0.5 text-success-text">
                  {stats?.contacts.resolved ?? 0} Resolved
                </span>
              </div>
            </Link>

            {/* Reviews */}
            <Link
              href="/admin/reviews"
              className="group rounded-2xl border border-border-default bg-clean-white p-5 shadow-xs hover:border-electric-amber/50 transition-all flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Reviews
                  </span>
                  <MetricInfoTip
                    title="Customer Reviews & Rating"
                    description="Average star rating calculated across Approved customer reviews, with Pending reviews awaiting moderation and Rejected reviews separated."
                  />
                </div>
                <Star className="h-4 w-4 text-electric-amber" />
              </div>
              <p className="font-heading text-2xl font-extrabold text-tech-slate tabular-nums">
                {stats?.reviews.avgRating ? `${stats.reviews.avgRating} ★` : "—"}
              </p>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                <span className="rounded-md bg-success-light px-2 py-0.5 text-success-text">
                  {stats?.reviews.approved ?? 0} Approved
                </span>
                <span className="rounded-md bg-warning-light px-2 py-0.5 text-warning-text">
                  {stats?.reviews.pending ?? 0} Pending
                </span>
                <span className="rounded-md bg-mist-gray px-2 py-0.5 text-text-secondary">
                  {stats?.reviews.rejected ?? 0} Rejected
                </span>
              </div>
            </Link>

            {/* Catalogue */}
            <Link
              href="/admin/catalogue/models"
              className="group rounded-2xl border border-border-default bg-clean-white p-5 shadow-xs hover:border-flash-orange/50 transition-all flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Catalogue
                  </span>
                  <MetricInfoTip
                    title="Device & Service Catalogue"
                    description="Total smartphone models configured for repair quotes, plus active vs. total smartphone brands and repair services visible on the storefront."
                  />
                </div>
                <Layers className="h-4 w-4 text-flash-orange" />
              </div>
              <p className="font-heading text-2xl font-extrabold text-tech-slate tabular-nums">
                {stats?.catalogue.models.total ?? 0} Models
              </p>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                <span className="rounded-md bg-success-light px-2 py-0.5 text-success-text">
                  {stats?.catalogue.brands.active ?? 0}/{stats?.catalogue.brands.total ?? 0} Brands
                </span>
                <span className="rounded-md bg-info-light px-2 py-0.5 text-info-text">
                  {stats?.catalogue.services.active ?? 0}/{stats?.catalogue.services.total ?? 0} Services
                </span>
              </div>
            </Link>

            {/* Blogs */}
            <Link
              href="/admin/blogs"
              className="group rounded-2xl border border-border-default bg-clean-white p-5 shadow-xs hover:border-flash-orange/50 transition-all flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Blog Articles
                  </span>
                  <MetricInfoTip
                    title="Blogs & Reader Views"
                    description="Total cumulative article views across all blog posts, separated into live Published guides versus unpublished Drafts."
                  />
                </div>
                <BookOpen className="h-4 w-4 text-flash-orange" />
              </div>
              <p className="font-heading text-2xl font-extrabold text-tech-slate tabular-nums">
                {(stats?.blogs.totalViews ?? 0).toLocaleString("en-IN")} Views
              </p>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                <span className="rounded-md bg-success-light px-2 py-0.5 text-success-text">
                  {stats?.blogs.published ?? 0} Published
                </span>
                <span className="rounded-md bg-mist-gray px-2 py-0.5 text-text-secondary">
                  {stats?.blogs.draft ?? 0} Draft
                </span>
              </div>
            </Link>
          </div>
        </section>

        {/* Section 4: Recent Bookings & Recent Inquiries */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Repair Requests */}
          <section className="rounded-2xl border border-border-default bg-clean-white p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading text-base font-bold text-tech-slate">
                  Recent Repair Bookings
                </h3>
                <p className="text-xs text-text-muted">
                  Latest requests with amount &amp; payment status
                </p>
              </div>
              <Link
                href="/admin/repairs"
                className="text-xs font-bold text-flash-orange hover:underline flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex justify-between items-center py-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-6 w-16 rounded-full" />
                  </div>
                ))}
              </div>
            ) : !stats?.recentRequests?.length ? (
              <div className="text-center py-8 text-xs text-text-muted">
                No repair bookings recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-border-subtle">
                {stats.recentRequests.map((req) => {
                  const amount =
                    req.pricing?.finalPrice ?? req.pricing?.estimatedPrice ?? 0;
                  const payStatus = req.pricing?.paymentStatus || "unpaid";

                  return (
                    <div
                      key={req._id}
                      className="py-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-tech-slate font-mono">
                            {req.bookingReference}
                          </span>
                          <span className="text-text-muted">•</span>
                          <span className="text-text-secondary truncate">
                            {req.customer?.name || "Customer"}
                          </span>
                        </div>
                        <p className="text-[11px] text-text-muted truncate">
                          {req.device?.brand || "Device"} {req.device?.model || ""}
                          {typeof req.service === "object" && req.service?.name
                            ? ` (${req.service.name})`
                            : typeof req.service === "string"
                            ? ` (${req.service})`
                            : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {amount > 0 && (
                          <div className="text-right">
                            <span className="font-mono font-bold text-tech-slate block tabular-nums">
                              ₹{amount.toLocaleString("en-IN")}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase ${
                                payStatus === "paid"
                                  ? "text-success-text"
                                  : payStatus === "cod"
                                  ? "text-warning-text"
                                  : "text-error-text"
                              }`}
                            >
                              {payStatus}
                            </span>
                          </div>
                        )}
                        <AdminStatusBadge status={req.status} />
                        <Link
                          href={`/admin/repairs/${req._id}/jobsheet`}
                          target="_blank"
                          className="p-1 rounded-md text-text-muted hover:text-flash-orange hover:bg-flash-orange/10 transition-colors"
                          title="Job Sheet PDF"
                        >
                          <FileText className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recent Contact Inquiries */}
          <section className="rounded-2xl border border-border-default bg-clean-white p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading text-base font-bold text-tech-slate">
                  Recent Inquiries
                </h3>
                <p className="text-xs text-text-muted">
                  Latest landing &amp; contact submissions
                </p>
              </div>
              <Link
                href="/admin/contacts"
                className="text-xs font-bold text-flash-orange hover:underline flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex justify-between items-center py-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-6 w-16 rounded-full" />
                  </div>
                ))}
              </div>
            ) : !stats?.recentContacts?.length ? (
              <div className="text-center py-8 text-xs text-text-muted">
                No contact enquiries received yet.
              </div>
            ) : (
              <div className="divide-y divide-border-subtle">
                {stats.recentContacts.map((c) => (
                  <div
                    key={c._id}
                    className="py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-tech-slate truncate">
                          {c.name}
                        </span>
                        <span className="text-text-muted">•</span>
                        <span className="text-text-muted text-[11px]">
                          {c.phone}
                        </span>
                      </div>
                      <p className="text-[11px] text-text-muted truncate">
                        {c.subject || "General Inquiry"}
                      </p>
                    </div>

                    <div className="shrink-0">
                      <AdminStatusBadge status={c.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
