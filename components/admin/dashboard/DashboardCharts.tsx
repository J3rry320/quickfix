"use client";

import { useState } from "react";
import { BarChart3, PieChart, MapPin, Smartphone } from "lucide-react";
import MetricInfoTip from "./MetricInfoTip";

export interface DailyTrendPoint {
  date: string;
  label: string;
  bookings: number;
  completed: number;
  paidRevenue: number;
  unpaidAmount: number;
}

export interface StatusSegment {
  label: string;
  count: number;
  colorVar: string;
  dotClass: string;
}

export interface BrandInsight {
  brand: string;
  count: number;
  paidRevenue: number;
}

export interface AreaInsight {
  area: string;
  count: number;
}

export interface PaymentMethodSummary {
  method: string;
  count: number;
  amount: number;
}

export function SevenDayTrendChart({ data }: { data: DailyTrendPoint[] }) {
  const [metric, setMetric] = useState<"revenue" | "bookings">("revenue");

  const maxRevenue = Math.max(
    1,
    ...data.map((d) => d.paidRevenue + d.unpaidAmount)
  );
  const maxBookings = Math.max(1, ...data.map((d) => d.bookings));

  const totalWeekPaid = data.reduce((s, d) => s + d.paidRevenue, 0);
  const totalWeekUnpaid = data.reduce((s, d) => s + d.unpaidAmount, 0);
  const totalWeekBookings = data.reduce((s, d) => s + d.bookings, 0);

  return (
    <div className="rounded-2xl border border-border-default bg-clean-white p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5">
            <BarChart3 className="h-4 w-4 text-flash-orange" />
            <h3 className="font-heading text-base font-bold text-tech-slate">
              7-Day Activity &amp; Revenue
            </h3>
            <MetricInfoTip
              title="7-Day Activity & Revenue"
              description="Daily booking count and completed repair revenue over the last 7 days (IST). Toggle between Revenue (Paid vs. Unpaid/COD) and Bookings (Completed vs. Active)."
              align="left"
            />
          </div>
          <p className="text-xs text-text-muted mt-0.5">
            {metric === "revenue"
              ? `Paid ₹${totalWeekPaid.toLocaleString("en-IN")} • Unpaid ₹${totalWeekUnpaid.toLocaleString("en-IN")}`
              : `${totalWeekBookings} total repair bookings in the last 7 days`}
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-mist-gray p-1 border border-border-default text-xs font-bold">
          <button
            type="button"
            onClick={() => setMetric("revenue")}
            className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
              metric === "revenue"
                ? "bg-clean-white text-tech-slate shadow-2xs"
                : "text-text-muted hover:text-tech-slate"
            }`}
          >
            Revenue
          </button>
          <button
            type="button"
            onClick={() => setMetric("bookings")}
            className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
              metric === "bookings"
                ? "bg-clean-white text-tech-slate shadow-2xs"
                : "text-text-muted hover:text-tech-slate"
            }`}
          >
            Bookings
          </button>
        </div>
      </div>

      {/* Bar Graph */}
      <div className="pt-2">
        <div className="grid grid-cols-7 gap-1 sm:gap-3 items-end h-44 border-b border-border-default pb-2">
          {data.map((day) => {
            if (metric === "revenue") {
              const totalDay = day.paidRevenue + day.unpaidAmount;
              const paidPct = Math.round((day.paidRevenue / maxRevenue) * 100);
              const unpaidPct = Math.round((day.unpaidAmount / maxRevenue) * 100);
              const barHeight = totalDay > 0 ? Math.max(8, paidPct + unpaidPct) : 4;
              const paidShare =
                totalDay > 0 ? Math.round((day.paidRevenue / totalDay) * 100) : 0;

              return (
                <div
                  key={day.date}
                  className="flex flex-col items-center justify-end h-full gap-1.5 group min-w-0"
                  title={`${day.label} (${day.date}): Paid ₹${day.paidRevenue.toLocaleString("en-IN")} | Unpaid ₹${day.unpaidAmount.toLocaleString("en-IN")}`}
                >
                  <span className="text-[9px] sm:text-[10px] font-bold text-text-secondary tabular-nums truncate max-w-full">
                    {totalDay > 0
                      ? totalDay >= 1000
                        ? `₹${(totalDay / 1000).toFixed(1)}k`
                        : `₹${totalDay}`
                      : "—"}
                  </span>
                  <div className="w-full max-w-9 flex-1 flex items-end justify-center">
                    <div
                      className="w-full rounded-t-lg overflow-hidden bg-mist-gray flex flex-col justify-end transition-all duration-300"
                      style={{ height: `${barHeight}%` }}
                    >
                      {day.unpaidAmount > 0 && (
                        <div
                          className="w-full bg-warning"
                          style={{ height: `${100 - paidShare}%` }}
                        />
                      )}
                      {day.paidRevenue > 0 && (
                        <div
                          className="w-full bg-success"
                          style={{ height: `${paidShare}%` }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            }

            const totalPct =
              day.bookings > 0
                ? Math.max(10, Math.round((day.bookings / maxBookings) * 100))
                : 4;
            const completedShare =
              day.bookings > 0
                ? Math.round((day.completed / day.bookings) * 100)
                : 0;

            return (
              <div
                key={day.date}
                className="flex flex-col items-center justify-end h-full gap-1.5 group min-w-0"
                title={`${day.label} (${day.date}): ${day.bookings} bookings (${day.completed} completed)`}
              >
                <span className="text-[9px] sm:text-[10px] font-bold text-text-secondary tabular-nums truncate max-w-full">
                  {day.bookings > 0 ? day.bookings : "—"}
                </span>
                <div className="w-full max-w-9 flex-1 flex items-end justify-center">
                  <div
                    className="w-full rounded-t-lg overflow-hidden bg-mist-gray flex flex-col justify-end transition-all duration-300"
                    style={{ height: `${totalPct}%` }}
                  >
                    {day.bookings > day.completed && (
                      <div
                        className="w-full bg-flash-orange"
                        style={{ height: `${100 - completedShare}%` }}
                      />
                    )}
                    {day.completed > 0 && (
                      <div
                        className="w-full bg-success"
                        style={{ height: `${completedShare}%` }}
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* X-Axis Labels */}
        <div className="grid grid-cols-7 gap-1 sm:gap-3 pt-2 text-center">
          {data.map((day) => (
            <span
              key={day.date}
              className="text-[10px] sm:text-[11px] font-bold text-text-muted truncate"
            >
              {day.label}
            </span>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-text-secondary pt-1">
        {metric === "revenue" ? (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-success" />
              <span>Paid Revenue</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-warning" />
              <span>Unpaid / COD Completed</span>
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-success" />
              <span>Completed</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-flash-orange" />
              <span>Active / Other</span>
            </span>
          </>
        )}
      </div>
    </div>
  );
}

export function StatusDonutCard({
  segments,
  total,
  paidTotal,
  pendingCollectionTotal,
  paymentMethods,
}: {
  segments: StatusSegment[];
  total: number;
  paidTotal: number;
  pendingCollectionTotal: number;
  paymentMethods: PaymentMethodSummary[];
}) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;

  const computedArcs = segments.reduce<
    Array<StatusSegment & { strokeDasharray: string; strokeDashoffset: number }>
  >((acc, seg) => {
    const prevUsed = acc.reduce(
      (sum, item) => sum + (total > 0 ? item.count / total : 0),
      0
    );
    const ratio = total > 0 ? seg.count / total : 0;
    const segLen = ratio * circumference;
    const offset = -prevUsed * circumference;
    acc.push({
      ...seg,
      strokeDasharray: `${segLen} ${circumference}`,
      strokeDashoffset: offset,
    });
    return acc;
  }, []);

  const totalCompletedRevenue = paidTotal + pendingCollectionTotal;
  const paidSharePct =
    totalCompletedRevenue > 0
      ? Math.round((paidTotal / totalCompletedRevenue) * 100)
      : 0;

  return (
    <div className="rounded-2xl border border-border-default bg-clean-white p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5">
      <div>
        <div className="flex items-center gap-1.5">
          <PieChart className="h-4 w-4 text-flash-orange" />
          <h3 className="font-heading text-base font-bold text-tech-slate">
            Repair Status &amp; Payment Split
          </h3>
          <MetricInfoTip
            title="Repair Status & Payment Split"
            description="Distribution of all bookings by current repair stage, alongside how much of completed repair value has been collected (Paid) versus pending (Unpaid or COD)."
            align="left"
          />
        </div>
        <p className="text-xs text-text-muted mt-0.5">
          Live breakdown across all bookings and collections
        </p>
      </div>

      {/* Donut + Status Legend */}
      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="relative h-28 w-28 shrink-0">
          <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90">
            <circle
              cx="55"
              cy="55"
              r={radius}
              fill="none"
              stroke="var(--color-mist-gray)"
              strokeWidth="14"
            />
            {total > 0 &&
              computedArcs.map(
                (seg) =>
                  seg.count > 0 && (
                    <circle
                      key={seg.label}
                      cx="55"
                      cy="55"
                      r={radius}
                      fill="none"
                      stroke={seg.colorVar}
                      strokeWidth="14"
                      strokeDasharray={seg.strokeDasharray}
                      strokeDashoffset={seg.strokeDashoffset}
                    />
                  )
              )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-heading text-xl font-black text-tech-slate leading-none tabular-nums">
              {total}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted mt-0.5">
              Total
            </span>
          </div>
        </div>

        <div className="w-full grid grid-cols-1 xs:grid-cols-2 gap-x-3 gap-y-2 text-[11px] sm:text-xs">
          {segments.map((seg) => {
            const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
            return (
              <div
                key={seg.label}
                className="flex items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-1.5 text-text-secondary font-medium truncate">
                  <span
                    className={`h-2.5 w-2.5 rounded-full shrink-0 ${seg.dotClass}`}
                  />
                  <span className="truncate">{seg.label}</span>
                </span>
                <span className="font-bold text-tech-slate tabular-nums shrink-0">
                  {seg.count} ({pct}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Paid vs Unpaid Progress Bar + Payment Methods */}
      <div className="pt-3 border-t border-border-default space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-tech-slate">
            Completed Payment Collection
          </span>
          <span className="font-bold text-success-text tabular-nums">
            {paidSharePct}% Paid
          </span>
        </div>

        <div className="h-2.5 w-full rounded-full bg-mist-gray overflow-hidden flex">
          {totalCompletedRevenue > 0 && (
            <>
              <div
                className="h-full bg-success transition-all"
                style={{ width: `${paidSharePct}%` }}
                title={`Paid: ₹${paidTotal.toLocaleString("en-IN")}`}
              />
              <div
                className="h-full bg-warning transition-all"
                style={{ width: `${100 - paidSharePct}%` }}
                title={`Unpaid / COD: ₹${pendingCollectionTotal.toLocaleString("en-IN")}`}
              />
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-text-muted">
          <span>
            Paid:{" "}
            <strong className="text-success-text">
              ₹{paidTotal.toLocaleString("en-IN")}
            </strong>
          </span>
          <span>
            Unpaid / COD:{" "}
            <strong className="text-warning-text">
              ₹{pendingCollectionTotal.toLocaleString("en-IN")}
            </strong>
          </span>
        </div>

        {paymentMethods.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {paymentMethods.map((pm) => (
              <span
                key={pm.method}
                className="inline-flex items-center gap-1 rounded-lg bg-mist-gray border border-border-default px-2 py-0.5 text-[11px] font-semibold text-tech-slate"
              >
                <span className="uppercase">{pm.method}:</span>
                <span className="font-bold tabular-nums">
                  ₹{pm.amount.toLocaleString("en-IN")}
                </span>
                <span className="text-text-muted">({pm.count})</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function DemandBarPanels({
  topBrands,
  topAreas,
  serviceModes,
}: {
  topBrands: BrandInsight[];
  topAreas: AreaInsight[];
  serviceModes: { doorstep: number; pickupDrop: number; walkIn: number };
}) {
  const maxBrandCount = Math.max(1, ...topBrands.map((b) => b.count));
  const maxAreaCount = Math.max(1, ...topAreas.map((a) => a.count));
  const totalModes = Math.max(
    1,
    serviceModes.doorstep + serviceModes.pickupDrop + serviceModes.walkIn
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Top Brands Bar Graph */}
      <div className="rounded-2xl border border-border-default bg-clean-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-flash-orange" />
            <h4 className="font-heading text-sm font-bold text-tech-slate">
              Top Repaired Brands
            </h4>
          </div>
          <MetricInfoTip
            title="Top Repaired Brands"
            description="Top 5 smartphone brands ranked by total repair bookings, along with paid revenue collected per brand."
          />
        </div>
        {topBrands.length === 0 ? (
          <p className="text-xs text-text-muted py-4">No repair data yet.</p>
        ) : (
          <div className="space-y-2.5">
            {topBrands.map((b) => {
              const pct = Math.max(8, Math.round((b.count / maxBrandCount) * 100));
              return (
                <div key={b.brand} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-tech-slate truncate">
                      {b.brand}
                    </span>
                    <span className="text-text-muted font-bold tabular-nums shrink-0">
                      {b.count} • ₹{b.paidRevenue.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-mist-gray overflow-hidden">
                    <div
                      className="h-full rounded-full bg-flash-orange"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top Pune Areas Bar Graph */}
      <div className="rounded-2xl border border-border-default bg-clean-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-info" />
            <h4 className="font-heading text-sm font-bold text-tech-slate">
              Top Pune Localities
            </h4>
          </div>
          <MetricInfoTip
            title="Top Pune Localities"
            description="Top 5 Pune service areas generating the highest number of repair bookings."
          />
        </div>
        {topAreas.length === 0 ? (
          <p className="text-xs text-text-muted py-4">No locality data yet.</p>
        ) : (
          <div className="space-y-2.5">
            {topAreas.map((a) => {
              const pct = Math.max(8, Math.round((a.count / maxAreaCount) * 100));
              return (
                <div key={a.area} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-tech-slate truncate">
                      {a.area}
                    </span>
                    <span className="text-text-muted font-bold tabular-nums shrink-0">
                      {a.count} bookings
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-mist-gray overflow-hidden">
                    <div
                      className="h-full rounded-full bg-info"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Service Modes Distribution */}
      <div className="rounded-2xl border border-border-default bg-clean-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-heading text-sm font-bold text-tech-slate">
            Service Mode Split
          </h4>
          <MetricInfoTip
            title="Service Mode Split"
            description="Share of orders booked for Doorstep Pickup, Pickup & Drop, versus Sadashiv Peth Shop Walk-In inspection."
          />
        </div>
        <div className="space-y-3">
          {[
            {
              label: "Doorstep Pickup",
              count: serviceModes.doorstep,
              barClass: "bg-flash-orange",
            },
            {
              label: "Pickup & Drop",
              count: serviceModes.pickupDrop,
              barClass: "bg-info",
            },
            {
              label: "Sadashiv Peth Walk-In",
              count: serviceModes.walkIn,
              barClass: "bg-success",
            },
          ].map((mode) => {
            const pct = Math.round((mode.count / totalModes) * 100);
            return (
              <div key={mode.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-tech-slate">
                    {mode.label}
                  </span>
                  <span className="font-bold text-text-muted tabular-nums">
                    {mode.count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-mist-gray overflow-hidden">
                  <div
                    className={`h-full rounded-full ${mode.barClass}`}
                    style={{ width: `${mode.count > 0 ? Math.max(6, pct) : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
