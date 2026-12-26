import fs from "fs";
import path from "path";
import crypto from "crypto";
import sharp from "sharp";
import { PostData, PureConfig } from "../types.js";

export async function copyImagesToOutput(
  posts: PostData[],
  sourceDir: string,
  outputDir: string,
  config: PureConfig,
): Promise<void> {
  await copyPostImagesToOutput(posts, sourceDir, outputDir, config);
  copyAvatar(config, sourceDir, outputDir);
}

async function copyPostImagesToOutput(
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
  // Strip metadata (EXIF, GPS, camera info) by default; keep it only when
  // explicitly disabled with `stripMetadata: false`.
  const stripMetadata = config.images?.stripMetadata !== false;

  const sourcePath = path.resolve(sourceDir, imagePath);

  // Copy image file if it exists
  if (!fs.existsSync(sourcePath)) {
    console.log(`Warning: Image not found: ${imagePath}`);
    return null;
  }

  // Calculate content hash
  const fileBuffer = fs.readFileSync(sourcePath);
  const hash = crypto.createHash('md5').update(fileBuffer).digest('hex').slice(0, 8);
  const parsedPath = path.parse(imagePath);
  const hashedFilename = `${hash}${parsedPath.ext}`;
  const relativePath = path.join(parsedPath.dir, hashedFilename);
  const thumbnailPath = path.join(parsedPath.dir, `${hash}-thumb${parsedPath.ext}`);

  const destPath = path.join(outputDir, relativePath);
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

    // sharp strips metadata by default; preserve it only when stripping is disabled
    if (!stripMetadata) {
      fullPipeline = fullPipeline.withMetadata();
      thumbPipeline = thumbPipeline.withMetadata();
    }

    // Generate thumbnail (400px width, preserving aspect ratio)
    thumbPipeline = thumbPipeline.resize(400, null, {
      withoutEnlargement: true,
      fit: 'inside',
    });

    // Process both images in parallel
    await Promise.all([
      fullPipeline.toFile(destPath),
      thumbPipeline.toFile(destThumbPath),
    ]);

    return { hashedPath: relativePath, thumbnailPath };
  } catch (error) {
    console.log(
      `Warning: Failed to process ${imagePath}: ${(error as Error).message}`,
    );
    return null;
  }
}

function copyAvatar(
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
