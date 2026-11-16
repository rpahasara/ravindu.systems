/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Single source of truth for clean pathname construction, shared by the History-API
// router (App) and by semantic <a href> links across the UI so that keyboard users,
// screen readers, and "open in new tab" all get a real, correct destination while
// the SPA continues to intercept clicks for reload-free navigation.
export type PageView =
  | 'home'
  | 'research'
  | 'work'
  | 'writing'
  | 'about'
  | 'contact'
  | 'article'
  | 'thread'
  | 'notfound';

// Clean pathname architecture:
//   /                          → home
//   /research                  → research overview
//   /research/threads/<id>     → research thread
//   /work                      → work
//   /writing                   → writing index
//   /writing/<slug>            → essay/article
//   /about                     → about
//   /contact                   → contact
export function toPath(page: PageView, param?: string): string {
  switch (page) {
    case 'research':
      return '/research';
    case 'work':
      return '/work';
    case 'writing':
      return '/writing';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'article':
      return param ? `/writing/${param}` : '/writing';
    case 'thread':
      return param ? `/research/threads/${param}` : '/research';
    case 'home':
    default:
      return '/';
  }
}
