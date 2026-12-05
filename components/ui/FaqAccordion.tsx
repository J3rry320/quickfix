"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, HelpCircle, Search } from "lucide-react";

export interface FaqAccordionItem {
  question: string;
  answer: string;
  category?: string;
  categoryKey?: string;
}

export interface FaqCategoryFilter {
  key: string;
  label: string;
}

export interface FaqAccordionProps {
  items: FaqAccordionItem[];
  defaultOpenIndex?: number | null;
  searchable?: boolean;
  categories?: FaqCategoryFilter[];
  searchPlaceholder?: string;
  noResultsTitleTemplate?: string;
  noResultsDesc?: string;
  resetLabel?: string;
  className?: string;
}

/**
 * Unified collapsible FAQ accordion list, with optional search & category filters.
 */
export default function FaqAccordion({
  items,
  defaultOpenIndex = 0,
  searchable = false,
  categories = [],
  searchPlaceholder = "Search questions...",
  noResultsTitleTemplate = 'No matching questions found for "{query}"',
  noResultsDesc = "Try clearing your search filter or ask our technician directly on WhatsApp.",
  resetLabel = "Reset Filters",
  className = "",
}: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const hasFilters = searchable || categories.length > 0;

  const filteredFaqs = useMemo(() => {
    if (!hasFilters) return items;

    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCat =
        activeCategory === "all" || item.categoryKey === activeCategory;
      const matchesSearch =
        !query ||
        item.question.toLowerCase().includes(query) ||
        item.answer.toLowerCase().includes(query);
      return matchesCat && matchesSearch;
    });
  }, [items, hasFilters, activeCategory, searchQuery]);

  const noResultsTitle = noResultsTitleTemplate.replace("{query}", searchQuery);

  return (
    <div className={`space-y-5 sm:space-y-6 ${className}`}>
      {hasFilters && (
        <div className="rounded-2xl border border-border-default bg-clean-white p-4 sm:p-5 shadow-2xs space-y-3.5">
          {searchable && (
            <div className="relative">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setOpenIndex(0);
                }}
                placeholder={searchPlaceholder}
                className="w-full h-11 rounded-xl border border-border-default bg-elevated-surface pl-10 pr-4 text-xs sm:text-sm font-medium text-tech-slate focus:bg-clean-white focus:border-flash-orange focus:outline-hidden"
              />
            </div>
          )}

          {categories.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {categories.map((cat) => {
                const isActive = activeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.key);
                      setOpenIndex(0);
                    }}
                    className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                      isActive
                        ? "bg-flash-orange text-clean-white shadow-xs"
                        : "bg-mist-gray text-tech-slate hover:bg-surface-hover border border-border-default"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {filteredFaqs.length === 0 ? (
        <div className="rounded-2xl border border-border-default bg-clean-white p-8 text-center">
          <p className="font-heading text-base font-bold text-tech-slate">
            {noResultsTitle}
          </p>
          <p className="text-xs text-text-muted mt-1">{noResultsDesc}</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setActiveCategory("all");
              setOpenIndex(0);
            }}
            className="mt-4 inline-flex items-center justify-center rounded-xl bg-flash-orange px-4 py-2 text-xs font-bold text-clean-white cursor-pointer"
          >
            {resetLabel}
          </button>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-3.5">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={`${faq.question}-${idx}`}
                className="rounded-2xl border border-border-default bg-clean-white overflow-hidden shadow-2xs hover:border-flash-orange/35 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full p-4 sm:p-5 text-left flex items-start justify-between gap-3.5 hover:bg-mist-gray/40 transition-colors cursor-pointer"
                >
                  <span className="font-heading text-sm sm:text-base font-bold text-tech-slate flex items-start gap-2.5 leading-snug">
                    <HelpCircle
                      className="h-4.5 w-4.5 sm:h-5 sm:w-5 text-flash-orange shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{faq.question}</span>
                  </span>

                  <ChevronDown
                    className={`h-4.5 w-4.5 sm:h-5 sm:w-5 text-text-muted shrink-0 mt-0.5 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-flash-orange" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-2.5 pl-11 sm:pl-12.5 text-xs sm:text-sm text-text-secondary leading-relaxed border-t border-border-default/60">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
