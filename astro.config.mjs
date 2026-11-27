import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import lessons from 'lessons-theme';

// The only lines to change for a new topic.
const USER = 'maku85';
const REPO = 'algorithms';
const TITLE = 'Algorithms';

export default defineConfig({
  site: `https://${USER}.github.io`,
  base: `/${REPO}`,
  integrations: [
    starlight({
      title: TITLE,
      // it: true enables the Italian version under /it/ (see README).
      plugins: [lessons({ repo: `https://github.com/${USER}/${REPO}`, it: true })],
      sidebar: [
        { label: 'Basics', translations: { it: 'Basi' }, items: [{ autogenerate: { directory: 'lessons/basics' } }] },
        { label: 'Data structures', translations: { it: 'Strutture dati' }, items: [{ autogenerate: { directory: 'lessons/data-structures' } }] },
        { label: 'Patterns', translations: { it: 'Schemi risolutivi' }, items: [{ autogenerate: { directory: 'lessons/patterns' } }] },
        { label: 'Interview', translations: { it: 'Colloquio' }, items: [{ autogenerate: { directory: 'lessons/interview' } }] },
      ],
    }),
  ],
});
