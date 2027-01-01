import fs from "fs";
import path from "path";
import crypto from "crypto";
import sharp from "sharp";
import { PostData, PureConfig } from "../types.js";

const SHARED_PHOTOS_DIR = "photos";

export function getPhotoPaths(
  imagePath: string,
  fileBuffer: Buffer,
  config: PureConfig,
): { hashedPath: string; thumbnailPath: string } {
  const { dir, ext } = path.parse(imagePath);

  if (config.prefixes?.some((prefix) => prefix !== "")) {
    const hash = crypto
      .createHmac("sha256", String(config.photoSecret ?? ""))
      .update(fileBuffer)
      .digest("hex")
      .slice(0, 32);
    return {
      hashedPath: path.join(SHARED_PHOTOS_DIR, `${hash}${ext}`),
      thumbnailPath: path.join(SHARED_PHOTOS_DIR, `${hash}-thumb${ext}`),
    };
  }

  const hash = crypto
    .createHash("md5")
    .update(fileBuffer)
    .digest("hex")
    .slice(0, 8);
  return {
    hashedPath: path.join(dir, `${hash}${ext}`),
    thumbnailPath: path.join(dir, `${hash}-thumb${ext}`),
  };
}

export async function copyPostImagesToOutput(
  posts: PostData[],
  sourceDir: string,
  outputDir: string,
  config: PureConfig,
): Promise<number> {
  let totalImagesCopied = 0;

  for (const post of posts) {
    for (const image of post.images) {
      const result = await copyImage(image.path, sourceDir, outputDir, config);
      if (result) {
        image.hashedPath = result.hashedPath;
        image.thumbnailPath = result.thumbnailPath;
        totalImagesCopied++;
      }
    }
  }

  return totalImagesCopied;
}

async function copyImage(
  imagePath: string,
  sourceDir: string,
  outputDir: string,
  config: PureConfig,
): Promise<{ hashedPath: string; thumbnailPath: string } | null> {
  const stripMetadata = config.images?.stripMetadata !== false;

  const sourcePath = path.resolve(sourceDir, imagePath);

  // Copy image file if it exists
  if (!fs.existsSync(sourcePath)) {
    console.log(`Warning: Image not found: ${imagePath}`);
    return null;
  }

  // Calculate content hash
  const fileBuffer = fs.readFileSync(sourcePath);
  const { hashedPath, thumbnailPath } = getPhotoPaths(
    imagePath,
    fileBuffer,
    config,
  );

  const destPath = path.join(outputDir, hashedPath);
  const destThumbPath = path.join(outputDir, thumbnailPath);

  // Create directory structure if needed
  const destDir = path.dirname(destPath);
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  try {
    // Always use sharp to generate both full-size and thumbnail
    let fullPipeline = sharp(sourcePath).rotate();
    let thumbPipeline = sharp(sourcePath).rotate();

    if (!stripMetadata) {
      fullPipeline = fullPipeline.withMetadata();
      thumbPipeline = thumbPipeline.withMetadata();
    }

    // Generate thumbnail (400px width, preserving aspect ratio)
    thumbPipeline = thumbPipeline.resize(400, null, {
      withoutEnlargement: true,
      fit: "inside",
    });

    // Process both images in parallel
    await Promise.all([
      fullPipeline.toFile(destPath),
      thumbPipeline.toFile(destThumbPath),
    ]);

    return { hashedPath, thumbnailPath };
  } catch (error) {
    console.log(
      `Warning: Failed to process ${imagePath}: ${(error as Error).message}`,
    );
    return null;
  }
}

export function copyAvatar(
  config: PureConfig,
  sourceDir: string,
  outputDir: string,
): void {
  if (!config.avatar) {
    return;
  }

  const avatarPath = path.resolve(sourceDir, config.avatar);
  if (!fs.existsSync(avatarPath)) {
    console.log(`Warning: Avatar file not found: ${config.avatar}`);
    return;
  }

  const destPath = path.join(outputDir, config.avatar);
  const destDir = path.dirname(destPath);
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  fs.copyFileSync(avatarPath, destPath);
  console.log(`✓ Copied avatar`);
}
