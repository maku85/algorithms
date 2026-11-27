import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import lessons from 'lessons-theme';

// The only lines to change for a new topic.
const USER = 'maku85';
const REPO = 'TOPIC-NAME';
const TITLE = 'Topic title';

export default defineConfig({
  site: `https://${USER}.github.io`,
  base: `/${REPO}`,
  integrations: [
    starlight({
      title: TITLE,
      // it: true enables the Italian version under /it/ (see README).
      plugins: [lessons({ repo: `https://github.com/${USER}/${REPO}`, it: false })],
      sidebar: [
        {
          label: 'Lessons',
          translations: { it: 'Lezioni' },
          items: [{ autogenerate: { directory: 'lessons' } }],
        },
      ],
    }),
  ],
});
