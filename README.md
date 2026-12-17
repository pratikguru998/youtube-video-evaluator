# YouTube Video Evaluator

Score a YouTube video **before** you make it, find the weakest link, then check the real numbers after you publish.

**Live:** https://pratikguru998.github.io/youtube-video-evaluator/

- **Scorecard:** 21 weighted criteria across topic, click, watch, enjoyment and fit, with critical knockouts
- **Title & thumbnail lab:** three versions, live previews at different sizes, greyscale contrast test
- **Hook & script check:** your first 30 seconds, spoken length and common problems
- **After publishing:** enter YouTube Studio numbers to find the first step that broke
- **Compare** up to four ideas, export Markdown, share by link

Every criterion links to its source or is marked as judgement. YouTube does not publish ranking weights, so the weights here are a judgement too. See the [research page](https://pratikguru998.github.io/youtube-video-evaluator/docs/research).

Static and private: data stays in your browser. Not affiliated with YouTube.

## Develop

```bash
npm install
npm start      # http://localhost:3000
npm test       # scoring, checks and storage
npm run build
```

Pushing to `main` deploys to GitHub Pages. To change the model, edit `src/data/criteria.js` and `src/data/lenses.js`; the docs tables update themselves.
