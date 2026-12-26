import {
  ArchiveYear,
  ImageData,
  PostData,
  PostSection,
  RenderedPost,
} from "../types.js";

// Add what templates need beyond the raw post: folder sections, a display
// date and a unique anchor. Posts keep their order (newest first).
export function renderPosts(posts: PostData[]): RenderedPost[] {
  const usedAnchors = new Set<string>();

  return posts.map((post) => {
    const date = postDate(post.timestamp);
    return {
      ...post,
      sections: groupBySection(post.images),
      date,
      displayDate: date
        ? new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            timeZone: "UTC",
          })
        : "",
      year: date.slice(0, 4),
      anchor: post.title ? uniqueAnchor(post.title, usedAnchors) : undefined,
    };
  });
}

// Titled posts grouped by year, newest first.
export function buildArchive(posts: RenderedPost[]): ArchiveYear[] {
  const archive: ArchiveYear[] = [];
  for (const post of posts) {
    if (!post.title || !post.anchor) continue;
    let group = archive[archive.length - 1];
    if (!group || group.year !== post.year) {
      group = { year: post.year, posts: [] };
      archive.push(group);
    }
    group.posts.push({ title: post.title, anchor: post.anchor });
  }
  return archive;
}

// Group images by the folder they sit in. Headings are relative to the folder
// all of the post's images share, so img/japan/2025-07-01/1.jpg in a post that
// also has img/japan/temples/2.jpg gets the heading "2025-07-01". Images in
// the shared folder itself come first, without a heading. Other sections are
// sorted by folder name, which puts YYYY-MM-DD folders in date order; images
// keep their listed order within a section.
export function groupBySection(images: ImageData[]): PostSection[] {
  const dirs = images.map((image) => folderSegments(image.path));
  const common = commonPrefix(dirs);

  const groups = new Map<string, ImageData[]>();
  images.forEach((image, i) => {
    const key = dirs[i].slice(common.length).join("/");
    const group = groups.get(key);
    if (group) group.push(image);
    else groups.set(key, [image]);
  });

  return [...groups.keys()]
    .sort((a, b) => {
      if (a === "") return -1;
      if (b === "") return 1;
      return a.localeCompare(b, "en", { numeric: true });
    })
    .map((key) => ({
      heading: key === "" ? undefined : key,
      images: groups.get(key)!,
    }));
}

function folderSegments(imagePath: string): string[] {
  const segments = imagePath.replace(/\\/g, "/").split("/");
  segments.pop(); // file name
  return segments.filter((s) => s !== "" && s !== ".");
}

function commonPrefix(lists: string[][]): string[] {
  if (lists.length === 0) return [];
  const prefix = [...lists[0]];
  for (const list of lists.slice(1)) {
    let i = 0;
    while (i < prefix.length && i < list.length && prefix[i] === list[i]) i++;
    prefix.length = i;
  }
  return prefix;
}

// The calendar date as written in pure.yml. js-yaml turns unquoted timestamps
// into Date objects (read as UTC when no offset is given); quoted ones stay
// strings, so read the date straight from the text to avoid any time zone
// shift. Returns "" when the timestamp can't be read.
function postDate(timestamp: unknown): string {
  if (typeof timestamp === "string") {
    const match = /^(\d{4}-\d{2}-\d{2})/.exec(timestamp.trim());
    if (match) return match[1];
  }
  const parsed =
    timestamp instanceof Date ? timestamp : new Date(String(timestamp));
  if (isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

function uniqueAnchor(title: string, used: Set<string>): string {
  const base =
    title
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "") || "post";
  let anchor = base;
  for (let n = 2; used.has(anchor); n++) anchor = `${base}-${n}`;
  used.add(anchor);
  return anchor;
}
