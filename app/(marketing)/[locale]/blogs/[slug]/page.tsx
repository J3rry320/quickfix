import MarkdownRenderer from "@/components/blog/MarkdownRenderer";
import JsonLd from "@/components/seo/JsonLd";
import {
  AspectBox,
  Badge,
  Container,
  CTABlock,
  PageHero,
  Section,
} from "@/components/ui";
import { getBlogPostSchema, getBreadcrumbSchema } from "@/config/jsonld";
import { getCustomSeoMetadata, getSiteUrl, siteConfig } from "@/config/seo";
import { Link } from "@/i18n/navigation";
import { getDbBlogPostBySlug, getStaticBlogEntries } from "@/lib/db/blogs";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  ShieldCheck,
  Tag,
  User,
  Wrench,
} from "lucide-react";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

export async function generateStaticParams() {
  const entries = await getStaticBlogEntries();
  if (entries.length === 0) {
    return [{ locale: "en", slug: "doorstep-mobile-repair-pune" }];
  }
  return entries.map((entry) => ({
    locale: entry.language,
    slug: entry.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getDbBlogPostBySlug(slug);

  if (!post) {
    return {
      title: `Article Not Found | ${siteConfig.brandTitle}`,
      robots: { index: false, follow: false },
    };
  }

  if (post.language && post.language !== locale) {
    permanentRedirect(`/${post.language}/blogs/${post.slug}`);
  }

  const canonicalLocale = post.language || "en";
  const metaTitle = post.seo?.metaTitle || `${post.title} | ${siteConfig.brandTitle}`;
  const metaDescription = post.seo?.metaDescription || post.excerpt;

  return getCustomSeoMetadata({
    title: metaTitle,
    description: metaDescription,
    keywords: post.seo?.keywords?.length ? post.seo.keywords : post.tags,
    locale: canonicalLocale,
    path: `/blogs/${post.slug}`,
    image: post.coverImage,
    includeLanguageAlternates: false,
    overrides: {
      openGraph: {
        type: "article",
        publishedTime: post.publishedAt
          ? new Date(post.publishedAt).toISOString()
          : undefined,
        modifiedTime: post.updatedAt
          ? new Date(post.updatedAt).toISOString()
          : undefined,
        authors: [post.author?.name || "Quick Fix Tech Team"],
        tags: post.tags,
      },
    },
  });
}

export default async function BlogPostDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  const post = await getDbBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  // Enforce single canonical locale for single-language blog posts to prevent duplicate-canonical errors
  if (post.language && post.language !== locale) {
    permanentRedirect(`/${post.language}/blogs/${post.slug}`);
  }

  const siteUrl = getSiteUrl();
  const canonicalLocale = post.language || locale;
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: `${siteUrl}/${canonicalLocale}` },
    { name: "Articles & Guides", url: `${siteUrl}/${canonicalLocale}/blogs` },
    { name: post.title, url: `${siteUrl}/${canonicalLocale}/blogs/${post.slug}` },
  ]);

  const blogPostSchema = getBlogPostSchema({
    title: post.title,
    description: post.seo?.metaDescription || post.excerpt,
    slug: post.slug,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    authorName: post.author?.name || "Quick Fix Tech Team",
    locale: canonicalLocale,
    image: post.coverImage || siteConfig.defaultOgImage,
  });

  const formattedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : new Date(post.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

  return (
    <div className="flex flex-col w-full bg-clean-white">
      <JsonLd
        schema={[breadcrumbSchema, blogPostSchema]}
        id={`blog-${post.slug}-structured-data`}
      />

      {/* 1. Common Unified Page Hero */}
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Blogs & Guides", href: "/blogs" },
          { label: post.title },
        ]}
        title={post.title}
        subtitle={post.excerpt}
        align="left"
        highlights={[
          {
            icon: User,
            label: "Author",
            value: post.author?.name || "QuickFix Tech Team",
            color: "text-flash-orange",
          },
          {
            icon: Calendar,
            label: "Published",
            value: formattedDate,
            color: "text-info",
          },
          {
            icon: Clock,
            label: "Read Time",
            value: `${post.readingTimeMinutes || 5} min read`,
            color: "text-success",
          },
          {
            icon: Tag,
            label: "Category",
            value: post.category,
            color: "text-electric-amber",
          },
        ]}
        actions={
          <div className="flex items-center gap-3">
            <Link
              href="/blogs"
              className="inline-flex items-center gap-1.5 rounded-xl bg-clean-white px-4 py-2 text-xs font-bold text-tech-slate border border-border-default shadow-2xs hover:border-flash-orange/40 transition-all"
            >
              <ArrowLeft className="h-4 w-4 text-flash-orange" />
              <span>Back to Articles</span>
            </Link>
            <Badge variant="accent" size="md">
              {post.category}
            </Badge>
          </div>
        }
        media={
          <AspectBox
            aspectRatio="16/9"
            src={post.coverImage}
            alt={post.title}
            badge={post.category}
            fallbackType="blog"
            title={post.title}
            label={`Published by ${post.author?.name || "QuickFix Tech Team"} • ${post.readingTimeMinutes || 5} min read`}
            className="shadow-xl"
            preload={true}
            sizes="(max-width: 1024px) 100vw, (max-width: 1280px) 42vw, 520px"
          />
        }
      />

      {/* 2. Main Blog Body */}
      <Section variant="white" padding="default">
        <Container>
          <div className="mx-auto max-w-4xl">
            {/* Guarantee Callout Banner */}
            <div className="mb-10 flex items-center justify-between flex-wrap gap-4 rounded-2xl bg-mist-gray/80 border border-border-default p-4 sm:p-5 text-xs text-tech-slate shadow-2xs">
              <div className="flex items-center gap-2.5 font-bold">
                <ShieldCheck className="h-5 w-5 text-flash-orange shrink-0" />
                <span>
                  QuickFix Pune Express: Same-day doorstep pickup & certified
                  lab repair with 90-day warranty.
                </span>
              </div>
              <Link
                href="/book-repair"
                className="inline-flex items-center gap-1.5 font-bold text-flash-orange hover:text-flash-orange-hover transition-colors"
              >
                <span>Book Doorstep Pickup</span>
                <Wrench className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Markdown Content Parsed on Client */}
            <MarkdownRenderer content={post.content} />

            {/* Tags Footer */}
            {post.tags && post.tags.length > 0 && (
              <div className="mt-12 pt-8 border-t border-border-default">
                <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3 flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-flash-orange" />
                  <span>Related Topics & Tags</span>
                </h2>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag, idx) => (
                    <Badge key={idx} variant="default" size="sm">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Internal SEO Cross-Links to Commercial Services & Diagnostics */}
            <div className="mt-10 rounded-2xl border border-border-default bg-mist-gray/50 p-5 sm:p-6">
              <h2 className="font-heading text-sm sm:text-base font-extrabold text-tech-slate mb-3">
                Explore Pune Doorstep Repair Services & Tools
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs font-bold">
                <Link
                  href="/services/screen-replacement"
                  className="flex items-center justify-between rounded-xl bg-clean-white border border-border-default px-3.5 py-2.5 text-tech-slate hover:border-flash-orange hover:text-flash-orange transition-colors"
                >
                  <span>Screen Replacement</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
                <Link
                  href="/services/battery-replacement"
                  className="flex items-center justify-between rounded-xl bg-clean-white border border-border-default px-3.5 py-2.5 text-tech-slate hover:border-flash-orange hover:text-flash-orange transition-colors"
                >
                  <span>Battery Replacement</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
                <Link
                  href="/diagnostics"
                  className="flex items-center justify-between rounded-xl bg-clean-white border border-border-default px-3.5 py-2.5 text-tech-slate hover:border-flash-orange hover:text-flash-orange transition-colors"
                >
                  <span>Symptom Diagnostics</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
                <Link
                  href="/estimate"
                  className="flex items-center justify-between rounded-xl bg-clean-white border border-border-default px-3.5 py-2.5 text-tech-slate hover:border-flash-orange hover:text-flash-orange transition-colors"
                >
                  <span>Price Estimator</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* 3. Reusable Common CTA Section */}
      <Section variant="muted" padding="default">
        <Container>
          <CTABlock
            title="Having Issues With Your Smartphone in Pune?"
            subtitle="Don't leave your phone at risky market stalls. Book same-day doorstep pickup across Pune with certified ESD-safe lab repairs and 100% data privacy."
          />
        </Container>
      </Section>
    </div>
  );
}
