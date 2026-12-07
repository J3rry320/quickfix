import React from "react";
import { ArrowRight, Phone } from "lucide-react";
import { Link } from "@/i18n/navigation";
import contactConfig from "@/config/contact";

export interface HeroActionsProps {
  primaryLabel: string;
  primaryHref?: string;
  secondaryLabel: string;
  secondaryHref?: string;
  centered?: boolean;
  className?: string;
}

/**
 * Standardized Hero CTA pair (Primary action + Phone action) for PageHero blocks.
 */
export default function HeroActions({
  primaryLabel,
  primaryHref = "/book-repair",
  secondaryLabel,
  secondaryHref = `tel:${contactConfig.phone.value}`,
  centered = false,
  className = "",
}: HeroActionsProps) {
  const isInternalSecondary = secondaryHref.startsWith("/");

  return (
    <div
      className={`flex flex-wrap items-center ${
        centered ? "justify-center" : ""
      } gap-3.5 ${className}`}
    >
      <Link
        href={primaryHref}
        rel={primaryHref.includes("?") ? "nofollow" : undefined}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-flash-orange px-7 py-3.5 text-sm font-extrabold text-clean-white shadow-lg shadow-flash-orange/20 hover:bg-flash-orange-hover active:scale-95 transition-all cursor-pointer"
      >
        <span>{primaryLabel}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>

      {isInternalSecondary ? (
        <Link
          href={secondaryHref}
          rel={secondaryHref.includes("?") ? "nofollow" : undefined}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-clean-white border border-border-strong text-tech-slate px-6 py-3.5 text-sm font-extrabold hover:bg-mist-gray active:scale-95 transition-all cursor-pointer shadow-2xs"
        >
          <span>{secondaryLabel}</span>
        </Link>
      ) : (
        <a
          href={secondaryHref}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-clean-white border border-border-strong text-tech-slate px-6 py-3.5 text-sm font-extrabold hover:bg-mist-gray active:scale-95 transition-all cursor-pointer shadow-2xs"
        >
          <Phone className="h-4 w-4 text-flash-orange" aria-hidden="true" />
          <span>{secondaryLabel}</span>
        </a>
      )}
    </div>
  );
}
