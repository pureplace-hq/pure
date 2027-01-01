import fs from "fs";
import path from "path";
import ejs from "ejs";
import esbuild from "esbuild";
import { fileURLToPath } from "url";
import { dirname } from "path";
import { PostData, PureConfig, TemplateData } from "../types.js";
import { buildArchive, renderPosts } from "./posts.js";

const TEMPLATE_DIR = dirname(fileURLToPath(import.meta.url));

export const TEMPLATES: Record<string, string> = {
  gallery: "index.ejs",
  journal: "journal.ejs",
};

export function resolveTemplate(name: string | undefined): string {
  const key = name ?? "gallery";
  if (!Object.hasOwn(TEMPLATES, key)) {
    throw new Error(
      `Unknown template "${key}". Available templates: ${Object.keys(TEMPLATES).join(", ")}`,
    );
  }
  return TEMPLATES[key];
}

export async function generateJS(outputDir: string): Promise<void> {
  try {
    await esbuild.build({
      entryPoints: [path.join(TEMPLATE_DIR, "../../templates/gallery.js")],
      bundle: true,
      minify: true,
      outfile: path.join(outputDir, "gallery.js"),
      format: "iife",
      loader: { ".css": "css" },
      logLevel: "info",
    });
  } catch (error) {
    console.error("Error building gallery.js:", error);
    process.exit(1);
  }
}

function withRelativePaths(posts: PostData[], prefix: string): PostData[] {
  const pageDir = path.posix.join("/", prefix);
  const relative = (file: string | undefined) =>
    file && path.posix.relative(pageDir, path.posix.join("/", file));

  return posts.map((post) => ({
    ...post,
    images: post.images.map((image) => ({
      ...image,
      hashedPath: relative(image.hashedPath),
      thumbnailPath: relative(image.thumbnailPath),
    })),
  }));
}

// Generate HTML using EJS
export function generateHTML(
  posts: PostData[],
  config: PureConfig,
  prefix: string,
  outputDir: string,
): void {
  const templatePath = path.join(
    TEMPLATE_DIR,
    "../../templates",
    resolveTemplate(config.template),
  );

  const renderedPosts = renderPosts(withRelativePaths(posts, prefix));
  const templateData: TemplateData = {
    posts: renderedPosts,
    archive: buildArchive(renderedPosts),
    data: {
      name: config.name,
      avatar: config.avatar,
      hasRss: !!config.baseUrl,
      noindex: !!prefix,
    },
  };

  // Validate avatar path if provided
  if (config.avatar) {
    const avatarPath = path.resolve(config.avatar);
    if (!fs.existsSync(avatarPath)) {
      console.log(`Warning: Avatar file not found: ${config.avatar}`);
      templateData.data.avatar = undefined;
    }
  }

  const html = ejs.render(fs.readFileSync(templatePath, "utf-8"), templateData);
  const outputPath = path.join(outputDir, "index.html");
  fs.writeFileSync(outputPath, html, "utf-8");

  console.log(`✓ Page generated at ${outputPath}`);
}
