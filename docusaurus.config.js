// @ts-check
import {themes as prismThemes} from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'YouTube Video Evaluator',
  tagline: 'Score a YouTube video before you make it, using what YouTube says it ranks on.',
  favicon: 'img/logo.svg',
  future: {v4: true},
  // GitHub Pages: https://<user>.github.io/<repo>/  (override locally with BASE_URL=/)
  url: 'https://pratikguru998.github.io',
  baseUrl: process.env.BASE_URL || '/youtube-video-evaluator/',
  organizationName: 'pratikguru998',
  projectName: 'youtube-video-evaluator',
  trailingSlash: false,
  onBrokenLinks: 'throw',
  markdown: {hooks: {onBrokenMarkdownLinks: 'throw'}},
  i18n: {defaultLocale: 'en', locales: ['en']},
  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {sidebarPath: './sidebars.js', showLastUpdateTime: false},
        blog: false,
        theme: {customCss: './src/css/custom.css'},
      }),
    ],
  ],
  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: {respectPrefersColorScheme: true},
      navbar: {
        title: 'YouTube Video Evaluator',
        logo: {alt: 'YouTube Video Evaluator', src: 'img/logo.svg'},
        items: [
          {to: '/', label: '📝 Evaluate', position: 'left', activeBaseRegex: '^/(youtube-video-evaluator/?)?$'},
          {to: '/compare', label: '⚖️ Compare', position: 'left'},
          {to: '/docs/how-it-works', label: '📖 How it works', position: 'left'},
          {to: '/docs/research', label: '🔬 Research', position: 'left'},
          {href: 'https://github.com/pratikguru998/youtube-video-evaluator', label: 'GitHub', position: 'right'},
        ],
      },
      footer: {
        style: 'dark',
        copyright: 'YouTube Video Evaluator · free, static, private. Your videos stay in your browser. Not affiliated with YouTube.',
      },
      prism: {theme: prismThemes.github, darkTheme: prismThemes.dracula},
    }),
};

export default config;
