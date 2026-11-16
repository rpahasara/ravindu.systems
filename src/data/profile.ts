/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Single source of truth for public identity and contact channels. Used by the
// footer, contact page, article sign-off, structured data and the build-time
// prerender, so every surface lists the same verified channels.
//
// CONTACT_EMAIL is the only public-facing address. It forwards externally to a
// private mailbox; that forwarding destination must never appear in code or UI.
export const PROFILE = {
  name: 'Ravindu Pahasara',
  role: 'DevOps / DevSecOps / Cloud Engineer',
  positioning: 'DevOps / DevSecOps / Cloud · Independent AI Systems R&D',
  location: 'Sri Lanka',
  email: 'contact@ravindu.systems',
  github: 'https://github.com/rpahasara',
  linkedin: 'https://www.linkedin.com/in/rpn8/',
} as const;

export const CONTACT_EMAIL = PROFILE.email;

export interface ContactChannel {
  id: string;
  label: string;
  value: string;
  href: string;
  external: boolean;
}

export const CONTACT_CHANNELS: ContactChannel[] = [
  {
    id: 'email',
    label: 'Email',
    value: PROFILE.email,
    href: `mailto:${PROFILE.email}`,
    external: false,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: 'linkedin.com/in/rpn8',
    href: PROFILE.linkedin,
    external: true,
  },
  {
    id: 'github',
    label: 'GitHub',
    value: 'github.com/rpahasara',
    href: PROFILE.github,
    external: true,
  },
];
