import { Star } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Container, Section } from "@/components/ui";
import type { PublicReviewItem } from "@/lib/db/reviews";

interface ContextualReviewsStripProps {
  reviews: PublicReviewItem[];
  title: string;
  subtitle?: string;
  viewAllLabel?: string;
  sectionVariant?: "white" | "muted";
}

/**
 * Renders verified customer reviews scoped to a specific device model or Pune locality.
 * Returns null cleanly when no matching approved reviews exist yet.
 */
export default function ContextualReviewsStrip({
  reviews,
  title,
  subtitle,
  viewAllLabel = "View all Pune reviews",
  sectionVariant = "white",
}: ContextualReviewsStripProps) {
  if (!reviews || reviews.length === 0) {
    return null;
  }

  return (
    <Section variant={sectionVariant} padding="tight">
      <Container>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-tech-slate tracking-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-xs sm:text-sm text-text-secondary">
                {subtitle}
              </p>
            )}
          </div>
          <Link
            href="/reviews"
            className="text-xs font-extrabold text-flash-orange-text hover:underline shrink-0"
          >
            {viewAllLabel} →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {reviews.slice(0, 3).map((review) => (
            <article
              key={review._id}
              className="rounded-2xl border border-border-default bg-clean-white p-5 flex flex-col justify-between gap-4 shadow-2xs"
            >
              <div>
                <div
                  className="flex items-center gap-0.5 text-electric-amber mb-2.5"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-3.5 w-3.5 ${
                        idx < review.rating
                          ? "fill-electric-amber text-electric-amber"
                          : "text-border-strong"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-tech-slate leading-relaxed line-clamp-4">
                  “{review.comment}”
                </p>
              </div>

              <div className="pt-3 border-t border-border-subtle flex items-center justify-between gap-2 text-2xs">
                <span className="font-bold text-tech-slate truncate">
                  {review.name}
                </span>
                <span className="text-text-muted truncate">
                  {[review.deviceModel, review.area].filter(Boolean).join(" • ")}
                </span>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
