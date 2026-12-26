export interface ImageData {
  path: string;
  hashedPath?: string;
  thumbnailPath?: string;
  caption?: string;
  width?: number;
  height?: number;
}

export interface PostData {
  timestamp: string; // ISO 8601 format
  title?: string;
  images: ImageData[];
}

// A post's images that share a folder. heading is the folder's path relative
// to the folder the post's images have in common; undefined for images in
// that common folder itself.
export interface PostSection {
  heading?: string;
  images: ImageData[];
}

export interface RenderedPost extends PostData {
  sections: PostSection[];
  date: string; // YYYY-MM-DD, as written in the timestamp; "" if unreadable
  displayDate: string; // e.g. "July 10, 2025"
  year: string;
  anchor?: string; // unique id for titled posts, e.g. "japan" or "japan-2"
}

export interface ArchiveYear {
  year: string;
  posts: Array<{ title: string; anchor: string }>;
}

export interface TemplateData {
  posts: RenderedPost[];
  archive: ArchiveYear[];
  data: { name?: string; avatar?: string; hasRss?: boolean };
}

export interface PureConfig {
  // Site configuration
  name?: string;
  avatar?: string;
  prefixes?: string[];
  baseUrl?: string;

  rss?: {
    limit?: number;
    description?: string;
  };

  images?: {
    stripMetadata?: boolean;
  };

  template?: string; // "default" (grid) or "journal"

  posts: Array<PostData>;
}

export interface BuildOptions {
  output?: string;
  source: string;
}
