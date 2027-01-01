# Pure

A static site generator for photo sharing, focused on pure simplicity.

## Usage

```bash
pure build
```

This will generate the site inside the `public/` folder.

## Configuration

All configuration is done in a single `pure.yml` file.

### Site Configuration (Optional)

- **name**: Display name for the site (default: "username")
- **avatar**: Path to profile picture
- **baseUrl**: Base URL with protocol
  ```yaml
  baseUrl: https://example.com
  ```
- **rss.limit**: Maximum number of posts to include in RSS feed (default: all posts)
  ```yaml
  rss:
    limit: 50
  ```
- **template**: Page layout (default: `gallery`)
  - `gallery`: a grid with one tile per post; click a tile to view its photos
  - `journal`: one column with every photo shown, a list of posts by year, and
    each post split into sections by the folder its images are in. For example,
    a post with images in `img/japan/2025-07-01/` and `img/japan/2025-07-03/`
    gets the headings `2025-07-01` and `2025-07-03`. Sections are sorted by
    folder name; images keep their listed order within a section.
  ```yaml
  template: journal
  ```
- **prefixes**: Array of site prefixes. Can be used to generate unguessable "private" versions of the site. Pages under a prefix ask search engines not to index them.
  ```yaml
  prefixes:
    - abcd1234xyz # Generates to public/abcd1234xyz
  ```
  Photos are stored once, in a shared `photos/` folder, so a photo's URL doesn't reveal the prefix.
- **photoSecret**: Any long random text, used to name photos when `prefixes` is set. Without it, anyone who has an original photo file can work out its URL. Changing it changes every photo URL. To make the old URLs stop working, delete the output folder before building and remove the old files from your host. Older posts in feed readers may then show broken photos.
  ```yaml
  photoSecret: some-long-random-text
  ```

### Posts Configuration (Required)

Each post requires:

- **timestamp**: Date/time in ISO 8601 format
  - Full: `2025-01-15T10:30:00`
  - Date only: `2025-01-15`
- **title**: Optional title for the post
- **images**: Array of image objects
  - **path**: Path to image file
  - **caption**: Optional caption for individual image

### Complete Example

```yaml
name: My Pictures
avatar: profile.jpg
baseUrl: https://example.com
rss:
  limit: 50
prefixes:
  - abcd1234xyz

posts:
  # Post with captions
  - timestamp: 2025-01-15T14:30:00
    title: Afternoon at the park
    images:
      - path: img/park1.jpg
        caption: Cherry blossoms in full bloom
      - path: img/park2.jpg
        caption: The old bridge

  # Post without title
  - timestamp: 2025-01-10T00:00:00
    images:
      - path: img/sunset.jpg

  # Multi-image post
  - timestamp: 2025-01-05T18:00:00
    title: Urban exploration
    images:
      - path: img/city1.jpg
      - path: img/city2.jpg
      - path: img/city3.jpg
```

## Features

- RSS feed generation
- Private pages and feeds

## License

AGPL-3.0
