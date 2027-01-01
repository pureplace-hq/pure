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

export interface PostSection {
  heading?: string;
  images: ImageData[];
}

export interface RenderedPost extends PostData {
  sections: PostSection[];
  date: string;
  displayDate: string;
  year: string;
  anchor?: string;
}

export interface ArchiveYear {
  year: string;
  posts: Array<{ title: string; anchor: string }>;
}

export interface TemplateData {
  posts: RenderedPost[];
  archive: ArchiveYear[];
  data: {
    name?: string;
    avatar?: string;
    hasRss?: boolean;
    noindex?: boolean;
  };
}

export interface PureConfig {
  // Site configuration
  name?: string;
  avatar?: string;
  prefixes?: string[];
  photoSecret?: string;
  baseUrl?: string;

  rss?: {
    limit?: number;
    description?: string;
  };

  images?: {
    stripMetadata?: boolean;
  };

  template?: string;

  cname?: boolean;

  posts: Array<PostData>;
}

export interface BuildOptions {
  output?: string;
  source: string;
}
