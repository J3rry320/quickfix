"use client";

import { useEffect, useState } from "react";
import { MessageSquare, Wrench } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import contactConfig from "@/config/contact";
import { LOCALITIES_CATALOG } from "@/config/catalogue-data";
import { getContextualWhatsAppMessage } from "./WhatsAppFab";

function getContextualBookHref(pathname: string, search: string = ""): string {
  if (!pathname) return "/book-repair";
  const segments = pathname.split("/").filter(Boolean);

  if (segments[0] === "locations" && segments[1]) {
    const loc = LOCALITIES_CATALOG.find(
      (l) => l.slug === segments[1].toLowerCase()
    );
    if (loc) {
      return `/book-repair?area=${encodeURIComponent(loc.name)}&pincode=${encodeURIComponent(loc.pincode)}`;
    }
    const areaName = segments[1]
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
    return `/book-repair?area=${encodeURIComponent(areaName)}`;
  }

  if (segments[0] === "brands" && segments[1] && segments[2]) {
    return `/book-repair?brand=${encodeURIComponent(segments[1])}&model=${encodeURIComponent(segments[2])}`;
  }

  if (segments[0] === "brands" && segments[1]) {
    return `/book-repair?brand=${encodeURIComponent(segments[1])}`;
  }

  if (segments[0] === "services" && segments[1]) {
    return `/book-repair?service=${encodeURIComponent(segments[1])}`;
  }

  if (segments[0] === "estimate" && search) {
    const incoming = new URLSearchParams(search);
    const params = new URLSearchParams();
    const brand = incoming.get("brand");
    const model = incoming.get("model");
    const service = incoming.get("service");
    if (brand) params.set("brand", brand);
    if (model) params.set("model", model);
    if (service) params.set("service", service);
    const qs = params.toString();
    return qs ? `/book-repair?${qs}` : "/book-repair";
  }

  return "/book-repair";
}

export default function MobileActionBar() {
  const pathname = usePathname();
  const [searchStr, setSearchStr] = useState("");
  const [isVisible, setIsVisible] = useState(false);

  // Hide sticky mobile action buttons on the repair booking page
  const isBookingPage =
    pathname === "/book-repair" ||
    pathname.startsWith("/book-repair") ||
    pathname.includes("book-repair");

  useEffect(() => {
    const syncSearch = () => {
      if (typeof window !== "undefined") {
        setSearchStr(window.location.search);
      }
    };
    syncSearch();
    window.addEventListener("popstate", syncSearch);
    window.addEventListener("quickfix:url-updated", syncSearch);
    return () => {
      window.removeEventListener("popstate", syncSearch);
      window.removeEventListener("quickfix:url-updated", syncSearch);
    };
  }, [pathname]);

  useEffect(() => {
    if (isBookingPage || typeof window === "undefined") {
      return;
    }

    const heroEl = document.getElementById("landing-hero");
    if (!heroEl) {
      const frame = requestAnimationFrame(() => setIsVisible(true));
      return () => cancelAnimationFrame(frame);
    }

    const updateFromHeroRect = () => {
      const rect = heroEl.getBoundingClientRect();
      // Reveal once user scrolls past the hero section (accounting for sticky navbar)
      setIsVisible(rect.bottom <= 64);
    };

    updateFromHeroRect();

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(!entry.isIntersecting);
      },
      {
        threshold: 0.08,
        rootMargin: "-56px 0px 0px 0px",
      }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, [pathname, isBookingPage]);

  const contextualMsg = getContextualWhatsAppMessage(pathname);
  const whatsappUrl = contactConfig.whatsapp.getDefaultUrl(contextualMsg);
  const bookHref = getContextualBookHref(pathname, searchStr);

  if (isBookingPage) {
    return null;
  }

  return (
    <aside
      aria-label="Mobile quick actions"
      aria-hidden={!isVisible}
      className={`md:hidden fixed bottom-0 left-0 right-0 z-40 bg-clean-white/95 backdrop-blur-md border-t border-border-default px-4 py-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] select-none transition-[transform,opacity] duration-300 ease-out ${
        isVisible
          ? "translate-y-0 opacity-100 pointer-events-auto"
          : "translate-y-full opacity-0 pointer-events-none"
      }`}
    >
      <div className="mx-auto flex max-w-md items-center justify-between gap-3">
        {/* WhatsApp Button */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={isVisible ? undefined : -1}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-whatsapp/30 bg-whatsapp/10 py-3 px-4 text-xs font-bold text-tech-slate active:scale-95 transition-all"
          aria-label="WhatsApp QuickFix"
        >
          <MessageSquare className="h-4 w-4 text-whatsapp shrink-0" />
          <span>WhatsApp Us</span>
        </a>

        {/* Book Repair CTA */}
        <Link
          href={bookHref}
          rel={bookHref.includes("?") ? "nofollow" : undefined}
          tabIndex={isVisible ? undefined : -1}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-flash-orange py-3 px-4 text-xs font-extrabold text-clean-white shadow-md active:scale-95 hover:bg-flash-orange-hover transition-all"
        >
          <Wrench className="h-4 w-4 shrink-0" />
          <span>Book Repair</span>
        </Link>
      </div>
    </aside>
  );
}
