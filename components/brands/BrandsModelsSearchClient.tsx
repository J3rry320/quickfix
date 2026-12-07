"use client";

import { useSearchParams } from "next/navigation";
import ModelsScrollSection, {
  type BrandFilterOption,
} from "@/components/models/ModelsScrollSection";
import type { ModelCardItem } from "@/components/models/ModelCard";

interface BrandsModelsSearchClientProps {
  popularModels: ModelCardItem[];
  allModels: ModelCardItem[];
  brands: BrandFilterOption[];
  supportedPopularBrands: BrandFilterOption[];
  allBrandsLabel: string;
  title: string;
  subtitle: string;
}

/**
 * Hydrates URL `?search=` queries into ModelsScrollSection so Schema.org
 * SearchAction targets (`/brands?search={search_term_string}`) filter all models live.
 */
export default function BrandsModelsSearchClient({
  popularModels,
  allModels,
  brands,
  supportedPopularBrands,
  allBrandsLabel,
  title,
  subtitle,
}: BrandsModelsSearchClientProps) {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search")?.trim() ?? "";
  const isSearching = urlSearch.length > 0;

  return (
    <ModelsScrollSection
      key={urlSearch}
      models={isSearching ? allModels : popularModels}
      brands={isSearching ? brands : supportedPopularBrands}
      allBrandsLabel={allBrandsLabel}
      showBrandFilter={true}
      showSearch={true}
      initialSearchQuery={urlSearch}
      title={title}
      subtitle={subtitle}
      sectionVariant="white"
    />
  );
}
