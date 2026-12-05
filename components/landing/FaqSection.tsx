"use client";

import { useTranslations } from "next-intl";
import { FaqSection as SharedFaqSection } from "@/components/ui";

export default function FaqSection() {
  const t = useTranslations("Faq");

  const faqs = [
    { question: t("q1"), answer: t("a1") },
    { question: t("q2"), answer: t("a2") },
    { question: t("q3"), answer: t("a3") },
    { question: t("q4"), answer: t("a4") },
    { question: t("q5"), answer: t("a5") },
  ];

  return (
    <SharedFaqSection
      id="faq"
      title={t("title")}
      subtitle={t("subtitle")}
      items={faqs}
      sectionVariant="muted"
      padding="default"
      className="border-b border-border-default"
    />
  );
}
