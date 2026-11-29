/**
 * Publishes the Markdown drafts in a folder as blog posts and removes the five sample posts
 * (soft delete, recoverable). Posts whose URL already exists are skipped, so it is safe to re-run.
 * With --draft the posts are saved as drafts for review instead of published.
 *
 *   tsx --conditions=react-server --env-file-if-exists=.env.local \
 *     src/db/scripts/publish-blog-batch.ts <drafts-dir> <images-dir> [--draft] [--allow-remote]
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { and, eq, isNull } from "drizzle-orm";

import { env } from "@/config/env";
import { sanitizeRichTextFields } from "@/lib/content/sanitize";
import { blogPostPath } from "@/lib/content/paths";
import { uploadMedia } from "@/lib/media/service";
import { blogPostContentSchema, blogPostPublishProblems } from "@/lib/validation/blog-post";
import { closeDb, db } from "../client";
import { createBlogPost, softDeleteBlogPost, updateBlogPost } from "../queries/blog-posts";
import { releasePath } from "../queries/redirects";
import { blogPosts, users } from "../schema";
import { showcasePosts } from "../seed-data/blog-showcase";
import { isLocalDatabaseUrl } from "../url";

const inline = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

/** Only what the drafts use: H2, H3, paragraphs, bullet and numbered lists, links. */
function toHtml(markdown: string) {
  return markdown
    .trim()
    .split(/\n{2,}/)
    .map((block) => {
      const heading = /^(##|###) (.*)$/.exec(block);
      if (heading) {
        const tag = heading[1] === "##" ? "h2" : "h3";
        return `<${tag}>${inline(heading[2]!)}</${tag}>`;
      }
      const lines = block.split("\n");
      const marker = /^(- |\d+\. )/;
      if (lines.every((l) => marker.test(l))) {
        const tag = lines[0]!.startsWith("- ") ? "ul" : "ol";
        return `<${tag}>${lines.map((l) => `<li><p>${inline(l.replace(marker, ""))}</p></li>`).join("")}</${tag}>`;
      }
      return `<p>${inline(lines.join(" "))}</p>`;
    })
    .join("");
}

function parseDraft(file: string) {
  const [, front = "", rest = ""] = readFileSync(file, "utf8").split(/^---$/m);
  const field = (key: string) =>
    (new RegExp(`^${key}: (.*)$`, "m").exec(front)?.[1] ?? "").replace(/^"|"$/g, "");
  // Everything after the body's closing rule is the image brief.
  const images = readFileSync(file, "utf8").split("## Images (not part of the body)")[1] ?? "";
  const featured = /1\. Featured\. File `([^`]+)`\. Alt: "([^"]+)"/.exec(images);
  if (!featured) throw new Error(`${file}: no featured image line`);
  return {
    title: field("title"),
    slug: field("slug"),
    excerpt: field("excerpt"),
    category: field("category"),
    tags: field("tags")
      .replace(/^\[|\]$/g, "")
      .split(",")
      .map((t) => t.trim()),
    seoTitle: field("seo_title"),
    seoDescription: field("seo_description"),
    focusKeyword: field("focus_keyword"),
    secondaryKeywords: field("secondary_keywords"),
    body: toHtml(rest),
    image: featured[1]!,
    alt: featured[2]!,
  };
}

async function main() {
  const [draftsDir, imagesDir] = process.argv.slice(2);
  if (!draftsDir || !imagesDir) throw new Error("Usage: <drafts-dir> <images-dir>");
  if (!isLocalDatabaseUrl(env.DATABASE_URL) && !process.argv.includes("--allow-remote")) {
    throw new Error("Refusing to change a remote database without --allow-remote.");
  }
  const draft = process.argv.includes("--draft");
  const [author] = await db.select({ id: users.id }).from(users).limit(1);
  if (!author) throw new Error("No admin user to publish as.");

  const drafts = readdirSync(draftsDir)
    .filter((f) => /^\d.*\.md$/.test(f))
    .sort()
    .map((f) => parseDraft(path.join(draftsDir, f)));

  const start = Date.now();
  for (const [i, d] of drafts.entries()) {
    const [existing] = await db
      .select({ id: blogPosts.id })
      .from(blogPosts)
      .where(eq(blogPosts.slug, d.slug));
    if (existing) {
      console.log(`skip ${d.slug} (URL already used)`);
      continue;
    }
    const media = await uploadMedia(
      readFileSync(path.join(imagesDir, d.image)),
      d.image,
      null,
      d.alt,
    );
    const content = sanitizeRichTextFields(blogPostContentSchema, {
      excerpt: d.excerpt,
      body: d.body,
      category: d.category,
      tags: d.tags,
      featuredImageId: media.id,
      authorName: "Kitchen Engineering team",
      relatedPostIds: [],
      featured: !draft && i === 0,
    });
    const problems = blogPostPublishProblems(content);
    if (Object.keys(problems).length) throw new Error(`${d.slug}: ${JSON.stringify(problems)}`);

    const id = await createBlogPost({ title: d.title, slug: d.slug, authorId: author.id });
    await updateBlogPost(
      id,
      {
        ...content,
        title: d.title,
        slug: d.slug,
        status: draft ? "draft" : "published",
        scheduledFor: null,
        // A minute apart, so the first draft lists first.
        publishedAt: draft ? null : new Date(start - i * 60_000),
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
        focusKeyword: d.focusKeyword,
        secondaryKeywords: d.secondaryKeywords,
      },
      null,
    );
    if (!draft) await releasePath(blogPostPath(d.slug));
    console.log(`${draft ? "drafted" : "published"} ${d.slug}`);
  }

  for (const sample of showcasePosts) {
    const [row] = await db
      .select({ id: blogPosts.id })
      .from(blogPosts)
      .where(and(eq(blogPosts.slug, sample.slug), isNull(blogPosts.deletedAt)));
    if (!row) continue;
    await softDeleteBlogPost(row.id, blogPostPath(sample.slug));
    console.log(`removed sample ${sample.slug}`);
  }
  await closeDb();
}

main().catch(async (error) => {
  console.error(error);
  await closeDb();
  process.exit(1);
});
