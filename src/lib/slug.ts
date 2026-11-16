/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Stable, URL-safe heading ids so section links are shareable (#the-false-comfort…).
// Shared by the article reader and the build-time static body so anchors match.
export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
