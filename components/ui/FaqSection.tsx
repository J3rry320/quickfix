import React from "react";
import Container from "./Container";
import Section, { type SectionProps } from "./Section";
import SectionHeader from "./SectionHeader";
import FaqAccordion, {
  type FaqAccordionItem,
  type FaqCategoryFilter,
} from "./FaqAccordion";
import FaqHelpCard, { type FaqHelpCardProps } from "./FaqHelpCard";

export interface FaqSectionProps {
  id?: string;
  title?: string;
  subtitle?: string;
  align?: "left" | "center";
  items: FaqAccordionItem[];
  defaultOpenIndex?: number | null;
  searchable?: boolean;
  categories?: FaqCategoryFilter[];
  searchPlaceholder?: string;
  noResultsTitleTemplate?: string;
  noResultsDesc?: string;
  resetLabel?: string;
  helpCard?: FaqHelpCardProps;
  sidebarSlot?: React.ReactNode;
  sectionVariant?: SectionProps["variant"];
  padding?: SectionProps["padding"];
  className?: string;
}

/**
 * Reusable FAQ section supporting centered accordions or a 2-column FAQ + sticky FaqHelpCard layout.
 */
export default function FaqSection({
  id,
  title,
  subtitle,
  align,
  items,
  defaultOpenIndex = 0,
  searchable = false,
  categories,
  searchPlaceholder,
  noResultsTitleTemplate,
  noResultsDesc,
  resetLabel,
  helpCard,
  sidebarSlot,
  sectionVariant = "white",
  padding = "default",
  className = "",
}: FaqSectionProps) {
  const hasSidebar = Boolean(helpCard || sidebarSlot);
  const resolvedAlign = align ?? (hasSidebar ? "left" : "center");

  return (
    <Section id={id} variant={sectionVariant} padding={padding} className={className}>
      <Container>
        {(title || subtitle) && (
          <SectionHeader
            title={title || ""}
            subtitle={subtitle}
            align={resolvedAlign}
            className="mb-8"
          />
        )}

        {hasSidebar ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7">
              <FaqAccordion
                items={items}
                defaultOpenIndex={defaultOpenIndex}
                searchable={searchable}
                categories={categories}
                searchPlaceholder={searchPlaceholder}
                noResultsTitleTemplate={noResultsTitleTemplate}
                noResultsDesc={noResultsDesc}
                resetLabel={resetLabel}
              />
            </div>

            <div className="lg:col-span-5 w-full lg:sticky lg:top-24 space-y-5">
              {helpCard && <FaqHelpCard {...helpCard} />}
              {sidebarSlot}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            <FaqAccordion
              items={items}
              defaultOpenIndex={defaultOpenIndex}
              searchable={searchable}
              categories={categories}
              searchPlaceholder={searchPlaceholder}
              noResultsTitleTemplate={noResultsTitleTemplate}
              noResultsDesc={noResultsDesc}
              resetLabel={resetLabel}
            />
          </div>
        )}
      </Container>
    </Section>
  );
}
