import mongoose from "mongoose";
import { connectDb } from "../lib/mongodb.ts";
import { BlogPost, type IBlogPost } from "../models/BlogPost.ts";
import { Brand } from "../models/Brand.ts";
import { RepairService } from "../models/RepairService.ts";
import { DeviceModel } from "../models/DeviceModel.ts";
import {
  GENERATED_BLOGS,
  estimateReadingTimeMinutes,
  type GeneratedBlogInput,
} from "./data/generated-blogs.ts";

interface BlogEvaluationResult {
  slug: string;
  title: string;
  category: string;
  language: string;
  isPublished: boolean;
  wordCount: number;
  declaredReadMinutes: number;
  estimatedReadMinutes: number;
  metaTitleLen: number;
  metaDescLen: number;
  keywordCount: number;
  hasCoverImage: boolean;
  internalLinksCount: number;
  hasConversionCtaLink: boolean;
  hasTable: boolean;
  hasCallout: boolean;
  viewCount: number;
  score: number;
  issues: string[];
}

const INTERNAL_CONVERSION_LINK_REGEX =
  /\]\(\/(?:book-repair|estimate|diagnostics|services\/|brands\/|locations\/|track|contact|faq)[^)]*\)/gi;
const ANY_INTERNAL_LINK_REGEX = /\]\(\/[^)]+\)/g;

/**
 * Evaluates a single blog document for SEO quality, content depth, and conversion readiness.
 */
function evaluateSingleBlog(post: IBlogPost): BlogEvaluationResult {
  const content = post.content || "";
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const estimatedReadMinutes = estimateReadingTimeMinutes(content);
  const declaredReadMinutes = post.readingTimeMinutes || 0;

  const metaTitleLen = post.seo?.metaTitle?.trim().length || 0;
  const metaDescLen = post.seo?.metaDescription?.trim().length || 0;
  const keywordCount = post.seo?.keywords?.length || 0;
  const hasCoverImage = Boolean(post.coverImage && post.coverImage.trim().length > 0);

  const allInternalLinks = content.match(ANY_INTERNAL_LINK_REGEX) || [];
  const conversionLinks = content.match(INTERNAL_CONVERSION_LINK_REGEX) || [];
  const hasTable = /\n\|[^\n]+\|\n\|[\s:-]+\|/.test(content);
  const hasCallout = />\s*\[!(NOTE|TIP|WARNING|IMPORTANT|CAUTION)\]/i.test(content);

  const issues: string[] = [];
  let score = 100;

  if (wordCount < 450) {
    issues.push(`Thin content (${wordCount} words; target 650+)`);
    score -= 22;
  } else if (wordCount < 650) {
    issues.push(`Moderate depth (${wordCount} words; ideal 700+)`);
    score -= 10;
  }

  if (Math.abs(declaredReadMinutes - estimatedReadMinutes) >= 3) {
    issues.push(
      `Reading time drift (declared ${declaredReadMinutes}m vs ~${estimatedReadMinutes}m actual)`
    );
    score -= 5;
  }

  if (metaTitleLen === 0 || metaTitleLen > 68) {
    issues.push(
      metaTitleLen === 0
        ? "Missing seo.metaTitle"
        : `metaTitle slightly long (${metaTitleLen} chars; keep <= 65)`
    );
    score -= 8;
  }

  if (metaDescLen < 110 || metaDescLen > 165) {
    issues.push(`metaDescription length suboptimal (${metaDescLen} chars; ideal 120-160)`);
    score -= 8;
  }

  if (keywordCount < 3) {
    issues.push(`Low SEO keyword count (${keywordCount})`);
    score -= 6;
  }

  if (!hasCoverImage) {
    issues.push("Missing coverImage (uses generic fallback & default OG logo)");
    score -= 10;
  }

  if (conversionLinks.length === 0) {
    issues.push("No internal links to /book-repair, /estimate, /diagnostics, or service/location pages");
    score -= 18;
  }

  if (!hasTable) {
    issues.push("No comparison/pricing markdown table");
    score -= 5;
  }

  if (!hasCallout) {
    issues.push("No visual alert callout (> [!TIP] / > [!WARNING])");
    score -= 4;
  }

  if (!post.isPublished) {
    issues.push("Draft (not published)");
  }

  return {
    slug: post.slug,
    title: post.title,
    category: post.category,
    language: post.language,
    isPublished: post.isPublished,
    wordCount,
    declaredReadMinutes,
    estimatedReadMinutes,
    metaTitleLen,
    metaDescLen,
    keywordCount,
    hasCoverImage,
    internalLinksCount: allInternalLinks.length,
    hasConversionCtaLink: conversionLinks.length > 0,
    hasTable,
    hasCallout,
    viewCount: post.viewCount || 0,
    score: Math.max(0, score),
    issues,
  };
}

/**
 * Prints portfolio-level insights across all fetched blogs and catalogue entities.
 */
function printEvaluationReport(
  evaluations: BlogEvaluationResult[],
  activeBrands: Array<{ name: string; slug: string }>,
  activeServices: Array<{ name: string; slug: string }>,
  activeModelCount: number
) {
  const total = evaluations.length;
  const published = evaluations.filter((e) => e.isPublished).length;
  const avgWords =
    total > 0 ? Math.round(evaluations.reduce((s, e) => s + e.wordCount, 0) / total) : 0;
  const avgScore =
    total > 0 ? Math.round(evaluations.reduce((s, e) => s + e.score, 0) / total) : 0;

  const thinCount = evaluations.filter((e) => e.wordCount < 450).length;
  const missingCoverCount = evaluations.filter((e) => !e.hasCoverImage).length;
  const missingCtaLinksCount = evaluations.filter((e) => !e.hasConversionCtaLink).length;

  const langCounts: Record<string, number> = {};
  const catCounts: Record<string, number> = {};
  for (const e of evaluations) {
    langCounts[e.language] = (langCounts[e.language] || 0) + 1;
    catCounts[e.category] = (catCounts[e.category] || 0) + 1;
  }

  // Brand coverage check across slugs, titles, and content
  const coveredSlugsText = evaluations.map((e) => `${e.slug} ${e.title}`.toLowerCase()).join(" | ");
  const uncoveredBrands = activeBrands.filter(
    (b) => !coveredSlugsText.includes(b.name.toLowerCase()) && !coveredSlugsText.includes(b.slug.toLowerCase())
  );

  console.log("\n======================================================================");
  console.log("  QUICKFIX BLOG PORTFOLIO EVALUATION REPORT");
  console.log("======================================================================");
  console.log(`Total Blogs in DB       : ${total} (${published} published, ${total - published} draft)`);
  console.log(`Catalogue Context       : ${activeBrands.length} brands, ${activeServices.length} services, ${activeModelCount} models`);
  console.log(`Average Word Count      : ${avgWords} words`);
  console.log(`Average Quality Score   : ${avgScore}/100`);
  console.log(`Thin Blogs (<450 words) : ${thinCount}/${total}`);
  console.log(`Missing Cover Images    : ${missingCoverCount}/${total}`);
  console.log(`Missing Internal CTAs   : ${missingCtaLinksCount}/${total}`);
  console.log(`Language Distribution   : ${JSON.stringify(langCounts)}`);
  console.log("Category Distribution   :");
  for (const [cat, count] of Object.entries(catCounts).sort((a, b) => b[1] - a[1])) {
    console.log(`  - ${cat}: ${count}`);
  }

  if (catCounts["Display & Screen"] && catCounts["Display & Screens"]) {
    console.log(
      "\n[!] Category Fragmentation Detected: Both 'Display & Screen' and 'Display & Screens' exist."
    );
  }
  if (!langCounts.hi || !langCounts.mr) {
    console.log(
      "[!] Localization Gap: 0 Hindi ('hi') and 0 Marathi ('mr') blogs despite /hi and /mr routes."
    );
  }
  if (uncoveredBrands.length > 0) {
    console.log(
      `[!] Uncovered Active Brands (no dedicated blog): ${uncoveredBrands.map((b) => b.name).join(", ")}`
    );
  }

  console.log("\n--- Top 5 Highest-Viewed Existing Blogs ---");
  [...evaluations]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 5)
    .forEach((b, idx) => {
      console.log(
        `  ${idx + 1}. [${b.viewCount} views | ${b.wordCount}w | score ${b.score}] ${b.title}`
      );
    });

  console.log("\n--- Lowest-Scoring Existing Blogs (Upgrade Candidates) ---");
  [...evaluations]
    .sort((a, b) => a.score - b.score)
    .slice(0, 8)
    .forEach((b, idx) => {
      console.log(
        `  ${idx + 1}. [score ${b.score} | ${b.wordCount}w] ${b.slug}`
      );
      console.log(`     Issues: ${b.issues.join("; ")}`);
    });
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const isDryRun = args.has("--dry-run");
  const updateGenerated = args.has("--update-generated");

  console.log("Connecting to MongoDB via connectDb()...");
  await connectDb();

  const [existingBlogs, activeBrands, activeServices, activeModelCount] = await Promise.all([
    BlogPost.find({}).sort({ publishedAt: -1, createdAt: -1 }).lean<IBlogPost[]>(),
    Brand.find({ isActive: true }).select("name slug").lean(),
    RepairService.find({ isActive: true }).select("name slug").lean(),
    DeviceModel.countDocuments({ isActive: true }),
  ]);

  const evaluations = existingBlogs.map(evaluateSingleBlog);
  printEvaluationReport(evaluations, activeBrands, activeServices, activeModelCount);

  const existingSlugs = new Set(existingBlogs.map((b) => b.slug.toLowerCase()));
  const blogsToCreate: GeneratedBlogInput[] = [];
  const blogsToUpdate: GeneratedBlogInput[] = [];

  for (const candidate of GENERATED_BLOGS) {
    const slugLower = candidate.slug.toLowerCase();
    if (!existingSlugs.has(slugLower)) {
      blogsToCreate.push(candidate);
    } else if (updateGenerated) {
      blogsToUpdate.push(candidate);
    }
  }

  console.log("\n======================================================================");
  console.log(`  NEW HIGH-VOLUME BLOGS PLAN (${GENERATED_BLOGS.length} total candidates)`);
  console.log("======================================================================");
  console.log(`New blogs to insert      : ${blogsToCreate.length}`);
  console.log(`Existing blogs to update : ${blogsToUpdate.length}`);
  console.log(`Mode                     : ${isDryRun ? "DRY RUN (no DB writes)" : "LIVE UPSERT"}`);

  if (blogsToCreate.length > 0) {
    console.log("\nNew Articles:");
    blogsToCreate.forEach((b, idx) => {
      const wc = b.content.trim().split(/\s+/).length;
      console.log(
        `  ${idx + 1}. [${b.category} | ${wc}w | ${b.readingTimeMinutes}m] ${b.slug}`
      );
    });
  }

  if (!isDryRun) {
    const ops: Parameters<typeof BlogPost.bulkWrite>[0] = [];

    for (const post of blogsToCreate) {
      ops.push({
        insertOne: {
          document: {
            ...post,
            slug: post.slug.toLowerCase(),
            viewCount: 0,
          },
        },
      });
    }

    for (const post of blogsToUpdate) {
      ops.push({
        updateOne: {
          filter: { slug: post.slug.toLowerCase() },
          update: {
            $set: {
              title: post.title,
              excerpt: post.excerpt,
              content: post.content,
              category: post.category,
              tags: post.tags,
              language: post.language,
              readingTimeMinutes: post.readingTimeMinutes,
              seo: post.seo,
              author: post.author,
              isPublished: post.isPublished,
              publishedAt: post.publishedAt,
            },
          },
        },
      });
    }

    if (ops.length > 0) {
      const result = await BlogPost.bulkWrite(ops, { ordered: false });
      console.log(
        `\nDB Write Complete -> inserted: ${result.insertedCount}, modified: ${result.modifiedCount}`
      );
    } else {
      console.log("\nNo new blogs needed inserting (all generated slugs already exist).");
    }

    const totalAfter = await BlogPost.countDocuments({ isPublished: true });
    console.log(`Total Published Blogs Now in DB: ${totalAfter}`);
  }

  await mongoose.disconnect();
  console.log("Disconnected cleanly.");
}

main().catch(async (err) => {
  console.error("Failed to evaluate/generate blogs:", err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
