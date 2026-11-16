/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Build-time static body for non-JavaScript crawlers and readers. Used only by
// scripts/prerender.mjs (never imported by the client bundle).
//
// Rendered with react-dom/server from the same data modules the React pages read,
// so there is no second copy of any content. React escapes all text and attributes,
// and react-markdown renders no raw HTML, so content cannot inject markup.
//
// The markup is wrapped in [data-prerender] inside #root. index.html marks <html>
// with .js before first paint and hides [data-prerender] for JS visitors, so the
// normal React experience shows no flash or layout shift; createRoot().render()
// then replaces it. Without JavaScript the fallback stays visible and readable.

import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown, { type Components } from 'react-markdown';

import { toPath, type PageView } from './routes';
import { resolveRouteMeta, SITE } from './seo';
import { slugify } from './slug';
import {
  ESSAYS,
  OPEN_QUESTIONS,
  RESEARCH_AREAS,
  RESEARCH_THREADS,
  WORK_CASE_STUDIES,
  type EssayArticle,
  type FurtherReading,
} from '../data/siteData';
import { CONTACT_CHANNELS, PROFILE } from '../data/profile';

export interface StaticRouteInput {
  page: PageView;
  articleId?: string;
  threadId?: string;
}

/** Only published essays are ever exposed in static output. */
export const PUBLISHED_ESSAYS: EssayArticle[] = ESSAYS.filter((e) => e.status === 'Published');

const NAV: { label: string; page: PageView }[] = [
  { label: 'Research', page: 'research' },
  { label: 'Work', page: 'work' },
  { label: 'Writing', page: 'writing' },
  { label: 'About', page: 'about' },
  { label: 'Contact', page: 'contact' },
];

// "Research | Ravindu Pahasara" → "Research": page heading from the shared resolver.
const headingFrom = (title: string) => title.replace(` | ${SITE.name}`, '');

const textOf = (children: React.ReactNode): string =>
  React.Children.toArray(children)
    .map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : ''))
    .join('');

// Same heading levels and ids as the article reader, without visual styling.
const markdownComponents: Components = {
  h1: ({ children }) => <h2>{children}</h2>,
  h2: ({ children }) => <h2>{children}</h2>,
  h3: ({ children }) => <h3 id={slugify(textOf(children))}>{children}</h3>,
  a: ({ href, children }) => {
    const external = !!href && /^https?:\/\//i.test(href);
    return (
      <a href={href} {...(external ? { rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    );
  },
};

const FurtherReadingList = ({ items }: { items?: FurtherReading[] }) =>
  items && items.length > 0 ? (
    <section>
      <h2>Further reading</h2>
      <ul>
        {items.map((r) => (
          <li key={r.url}>
            <a href={r.url} rel="noopener noreferrer">
              {r.title}
            </a>{' '}
            — {r.source}
          </li>
        ))}
      </ul>
    </section>
  ) : null;

const EssayList = () => (
  <ul>
    {PUBLISHED_ESSAYS.map((e) => (
      <li key={e.id}>
        <a href={toPath('article', e.slug)}>{e.title}</a> — {e.subtitle}
      </li>
    ))}
  </ul>
);

const ThreadList = () => (
  <ul>
    {RESEARCH_THREADS.map((t) => (
      <li key={t.id}>
        <a href={toPath('thread', t.id)}>
          {t.code}: {t.title}
        </a>{' '}
        — {t.coreQuestion}
      </li>
    ))}
  </ul>
);

const CaseStudyList = () => (
  <ul>
    {WORK_CASE_STUDIES.map((c) => (
      <li key={c.id}>
        <a href={`${toPath('work')}#${c.id}`}>{c.title}</a> — {c.impactSummary}
      </li>
    ))}
  </ul>
);

function PageBody({ route }: { route: StaticRouteInput }) {
  const meta = resolveRouteMeta(route);
  const heading = headingFrom(meta.title);

  switch (route.page) {
    case 'home':
      return (
        <>
          <h1>{PROFILE.name}</h1>
          <p>{PROFILE.positioning}</p>
          <p>{SITE.defaultDescription}</p>
          <section>
            <h2>Research</h2>
            <ThreadList />
          </section>
          <section>
            <h2>Writing</h2>
            <EssayList />
          </section>
          <section>
            <h2>Engineering work</h2>
            <CaseStudyList />
          </section>
        </>
      );

    case 'research':
      return (
        <>
          <h1>{heading}</h1>
          <p>{meta.description}</p>
          <section>
            <h2>Research threads</h2>
            <ThreadList />
          </section>
          <section>
            <h2>Research areas</h2>
            {RESEARCH_AREAS.map((a) => (
              <article key={a.id}>
                <h3>{a.title}</h3>
                <p>{a.tagline}</p>
                <p>{a.description}</p>
                <p>Core question: {a.coreQuestion}</p>
              </article>
            ))}
          </section>
          <section>
            <h2>Open questions</h2>
            <ol>
              {OPEN_QUESTIONS.map((q) => (
                <li key={q.id}>{q.question}</li>
              ))}
            </ol>
          </section>
        </>
      );

    case 'thread': {
      const t = RESEARCH_THREADS.find((x) => x.id === route.threadId);
      if (!t) return null;
      const essay = PUBLISHED_ESSAYS.find((e) => e.id === t.linkedEssayId);
      return (
        <article>
          <p>
            <a href={toPath('research')}>Research</a> / {t.code} · {t.status}
          </p>
          <h1>{t.title}</h1>
          <p>{t.coreQuestion}</p>
          <p>{t.description}</p>
          <h2>Hypothesis</h2>
          <p>{t.hypothesis}</p>
          <h2>Verification principle</h2>
          <p>{t.verificationPrinciple}</p>
          {essay && (
            <p>
              Related note: <a href={toPath('article', essay.slug)}>{essay.title}</a>
            </p>
          )}
        </article>
      );
    }

    case 'work':
      return (
        <>
          <h1>{heading}</h1>
          <p>{meta.description}</p>
          {WORK_CASE_STUDIES.map((c) => (
            <article key={c.id} id={c.id}>
              <h2>{c.title}</h2>
              <p>
                {c.code} · {c.typeBadge} · {c.category}
              </p>
              <p>{c.impactSummary}</p>
              <h3>Challenge</h3>
              <p>{c.challenge}</p>
              <h3>Architecture</h3>
              <p>{c.architecture}</p>
              <h3>Verification criteria</h3>
              <ul>
                {c.verificationProof.map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
              <p>Technologies: {c.technologies.join(', ')}</p>
              <FurtherReadingList items={c.furtherReading} />
            </article>
          ))}
        </>
      );

    case 'writing':
      return (
        <>
          <h1>{heading}</h1>
          <p>{meta.description}</p>
          <EssayList />
          <p>
            <a href="/rss.xml">RSS feed</a>
          </p>
        </>
      );

    case 'article': {
      const e = PUBLISHED_ESSAYS.find((x) => x.slug === route.articleId || x.id === route.articleId);
      if (!e) return null;
      const thread = RESEARCH_THREADS.find((t) => t.id === e.linkedThreadId);
      return (
        <article>
          <p>
            <a href={toPath('writing')}>Writing</a> / Technical note · {e.date} · {e.readTime}
          </p>
          <h1>{e.title}</h1>
          <p>{e.subtitle}</p>
          <section>
            <h2>Abstract</h2>
            <p>{e.abstract}</p>
          </section>
          <ReactMarkdown components={markdownComponents}>{e.contentMarkdown}</ReactMarkdown>
          {thread && (
            <p>
              Related research thread:{' '}
              <a href={toPath('thread', thread.id)}>
                {thread.code}: {thread.title}
              </a>
            </p>
          )}
          <FurtherReadingList items={e.furtherReading} />
        </article>
      );
    }

    case 'about':
      return (
        <>
          <h1>{heading}</h1>
          <p>{meta.description}</p>
          <p>
            {PROFILE.name} — {PROFILE.positioning}. Based in {PROFILE.location}.
          </p>
          <ul>
            <li>
              <a href={toPath('research')}>Research</a>
            </li>
            <li>
              <a href={toPath('work')}>Engineering work</a>
            </li>
            <li>
              <a href={toPath('writing')}>Writing</a>
            </li>
          </ul>
        </>
      );

    case 'contact':
      return (
        <>
          <h1>{heading}</h1>
          <p>{meta.description}</p>
          <ul>
            {CONTACT_CHANNELS.map((c) => (
              <li key={c.id}>
                {c.label}:{' '}
                <a href={c.href} {...(c.external ? { rel: 'noopener noreferrer' } : {})}>
                  {c.value}
                </a>
              </li>
            ))}
          </ul>
        </>
      );

    case 'notfound':
      return (
        <>
          <h1>{heading}</h1>
          <p>{meta.description}</p>
          <p>
            <a href="/">Return to the homepage</a>
          </p>
        </>
      );

    default:
      return null;
  }
}

function StaticPage({ route }: { route: StaticRouteInput }) {
  return (
    <div data-prerender="">
      <header>
        <a href="/">{PROFILE.name}</a>
        <nav aria-label="Primary">
          <ul>
            {NAV.map((n) => (
              <li key={n.page}>
                <a href={toPath(n.page)}>{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main>
        <PageBody route={route} />
      </main>
      <footer>
        <p>
          {PROFILE.name} · {PROFILE.positioning}
        </p>
        <p>
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a> ·{' '}
          <a href={PROFILE.linkedin} rel="noopener noreferrer">
            LinkedIn
          </a>{' '}
          ·{' '}
          <a href={PROFILE.github} rel="noopener noreferrer">
            GitHub
          </a>{' '}
          · <a href="/rss.xml">RSS</a>
        </p>
      </footer>
    </div>
  );
}

/** Static HTML for one route, ready to place inside <div id="root">. */
export function renderStaticBody(route: StaticRouteInput): string {
  return renderToStaticMarkup(<StaticPage route={route} />);
}
