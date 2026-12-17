// 21 criteria in five weighted sections. Every score is 1–5 and 5 is always good.
// `w`     weight inside its section (1–3)
// `basis` where the criterion comes from: official (YouTube Help), study, or craft (judgement)
// `critical` items cap the verdict when scored 1–2.

export const SCALE = [
  {v: 1, label: 'Very weak'},
  {v: 2, label: 'Weak'},
  {v: 3, label: 'Uncertain / average'},
  {v: 4, label: 'Strong'},
  {v: 5, label: 'Very strong'},
];

export const SOURCES = {
  discovery: {kind: 'official', label: 'YouTube: Search & discovery tips', url: 'https://support.google.com/youtube/answer/11914225'},
  recs: {kind: 'official', label: 'YouTube: Good to know about recommendations', url: 'https://support.google.com/youtube/answer/16559651'},
  packaging: {kind: 'official', label: 'YouTube: Thumbnail & title tips', url: 'https://support.google.com/youtube/answer/12340300'},
  ctr: {kind: 'official', label: 'YouTube: Impressions & CTR FAQs', url: 'https://support.google.com/youtube/answer/7628154'},
  retention: {kind: 'official', label: 'YouTube: Key moments for audience retention', url: 'https://support.google.com/youtube/answer/9314415'},
  content: {kind: 'official', label: 'YouTube: Content tab insights tips', url: 'https://support.google.com/youtube/answer/12942217'},
  policy: {kind: 'official', label: 'YouTube: Channel monetization policies', url: 'https://support.google.com/youtube/answer/1311392'},
  abtest: {kind: 'official', label: 'YouTube: A/B test titles & thumbnails', url: 'https://support.google.com/youtube/answer/16391400'},
  wu: {kind: 'study', label: 'Wu et al. 2018, 5.3M YouTube videos', url: 'https://arxiv.org/abs/1709.02541'},
  hoiles: {kind: 'study', label: 'Hoiles et al. 2016, about 6M YouTube videos', url: 'https://arxiv.org/abs/1611.00687'},
  guo: {kind: 'study', label: 'Guo et al. 2014, 6.9M MOOC viewing sessions', url: 'https://doi.org/10.1145/2556325.2566239'},
};

export const BASIS = {
  official: {label: 'YouTube guidance', tone: 'good'},
  study: {label: 'Published study', tone: 'ok'},
  craft: {label: 'Craft judgement', tone: 'none'},
};

export const SECTIONS = [
  {
    id: 'A', weight: 25, short: 'Topic', title: 'Topic & demand', icon: '🔎',
    blurb: 'Do enough of the right people already want this?',
    criteria: [
      {id: 'demand', w: 3, critical: true, source: 'discovery', label: 'Proven interest',
        question: 'Is there proof that people watch videos on this topic?',
        high: 'Several recent videos on this topic beat their own channel’s usual views, including on small channels.',
        test: 'Find 3 videos on this topic with at least 3× their channel’s typical views. If you cannot, the topic is unproven.'},
      {id: 'viewer', w: 3, source: 'discovery', label: 'Specific viewer',
        question: 'Can you name exactly who this is for and what they want?',
        high: 'One clear viewer in one clear situation, for example “a backend developer asked to add AI search at work”.',
        test: 'Finish the sentence: “This is for someone who is trying to ___ but is stuck because ___.”'},
      {id: 'gap', w: 2, source: 'recs', label: 'Gap in existing videos',
        question: 'What do the current top videos fail to give viewers?',
        high: 'You can point at a repeated unanswered question or an outdated, shallow or missing answer.',
        test: 'Read the comments on the top 5 videos. Write down every question asked more than once.'},
      {id: 'timing', w: 1, source: 'discovery', label: 'Timing',
        question: 'Will people want this when you publish, and for how long?',
        high: 'Interest is steady or rising, and the video stays useful for a year or more.',
        test: 'Check the topic in Google Trends with the filter set to YouTube Search, over 12 months.'},
    ],
  },
  {
    id: 'B', weight: 25, short: 'Click', title: 'Title & thumbnail', icon: '🖼️',
    blurb: 'Will that viewer choose this over everything next to it?',
    criteria: [
      {id: 'promise', w: 3, critical: true, source: 'packaging', label: 'Clear promise',
        question: 'Can a stranger tell what they will get in two seconds?',
        high: 'The title and thumbnail together make one specific promise, with the important words first.',
        test: 'Show the title and thumbnail to someone for 2 seconds. Ask what the video is about and what they will get.'},
      {id: 'curiosity', w: 3, source: 'packaging', label: 'Reason to click now',
        question: 'Does it create curiosity, or match something they are searching for?',
        high: 'It either opens a question they need answered or names exactly what they are searching for.',
        test: 'Write 10 titles. Ask 5 people in your audience which one they would click, and why.'},
      {id: 'legible', w: 2, source: 'packaging', label: 'Readable thumbnail',
        question: 'Does the thumbnail work at phone size?',
        high: 'One focal point, strong contrast and only a few large words. It reads instantly when tiny.',
        test: 'Upload it in the Title & thumbnail lab and look at the smallest preview from arm’s length.'},
      {id: 'pairing', w: 1, source: null, label: 'Title and thumbnail work together',
        question: 'Does each one add something the other does not?',
        high: 'The thumbnail shows the tension or result and the title explains it. No repeated words.',
        test: 'Cover the title, then cover the thumbnail. Each should still raise its own question.'},
    ],
  },
  {
    id: 'C', weight: 25, short: 'Watch', title: 'Hook & retention', icon: '⏱️',
    blurb: 'Once they click, will they stay?',
    criteria: [
      {id: 'hook', w: 3, critical: true, source: 'retention', label: 'First 30 seconds',
        question: 'Does the opening confirm the title’s promise and make them want the rest?',
        high: 'By 30 seconds the viewer knows they are in the right place, what is at stake and why to stay.',
        test: 'Read only the first 30 seconds to someone who saw the title. Ask if they would keep watching.'},
      {id: 'structure', w: 3, source: 'recs', label: 'Reason to keep watching',
        question: 'Does every section earn the next one?',
        high: 'There is an open question or visible progress throughout, and something strong arrives early.',
        test: 'Write one line per section: “They stay because ___.” Cut any section where you cannot finish it.'},
      {id: 'length', w: 2, source: 'recs', label: 'Right length, no filler',
        question: 'Is it only as long as the idea needs?',
        high: 'Every minute adds something. You have already cut what you could.',
        test: 'Remove 20% of the script. If nothing important is missing, keep it removed.'},
      {id: 'energy', w: 1, source: 'guo', label: 'Energy and delivery',
        question: 'Will the delivery sound engaged and natural?',
        high: 'A lively human delivery that is easy to follow and never artificially slow.',
        test: 'Record one minute, then listen without the picture. Note where your attention drifts.'},
      {id: 'visuals', w: 1, source: 'guo', label: 'Visual change',
        question: 'Is there something worth looking at throughout?',
        high: 'Shows the real thing: demos, results, a face at key moments, and motion that explains.',
        test: 'List what is on screen for each 20 seconds. Fix any stretch where nothing changes.'},
    ],
  },
  {
    id: 'D', weight: 15, short: 'Enjoy', title: 'Payoff & satisfaction', icon: '😊',
    blurb: 'Will they be glad they watched, and come back?',
    criteria: [
      {id: 'payoff', w: 3, critical: true, source: 'ctr', label: 'Promise kept',
        question: 'Does the video fully deliver what the title and thumbnail promise?',
        high: 'The viewer gets exactly what they clicked for, and a bit more.',
        test: 'Write the title as a question. Highlight where the script answers it. No clear answer means clickbait.'},
      {id: 'value', w: 2, source: 'discovery', label: 'Lasting value',
        question: 'What can they do, know or feel afterwards that they could not before?',
        high: 'One outcome they would mention to a friend or save for later.',
        test: 'Ask a test viewer a day later what they remember. Compare it with what you intended.'},
      {id: 'accuracy', w: 2, source: null, label: 'Accurate and tested',
        question: 'Are the facts checked and the demos run for real?',
        high: 'Every claim has a source or a test, and limits are stated openly.',
        test: 'List every claim with its source and the date checked. Re-run each demo from a clean start.'},
      {id: 'next', w: 1, source: 'discovery', label: 'Natural next video',
        question: 'Is there an obvious next video from you to watch?',
        high: 'The ending leads directly into a specific video that the same viewer wants.',
        test: 'Name the exact next video. If it does not exist yet, plan it as the follow-up.'},
    ],
  },
  {
    id: 'E', weight: 10, short: 'Fit', title: 'Originality & fit', icon: '🧭',
    blurb: 'Why you, and is it worth your effort?',
    criteria: [
      {id: 'original', w: 3, critical: true, source: 'policy', label: 'Original substance',
        question: 'What is in this video that only you could add?',
        high: 'Your own experiment, build, data, story or opinion. Not a summary of other people’s work.',
        test: 'Delete everything that could be found in the top 5 videos. What is left is your video.'},
      {id: 'credible', w: 2, source: null, label: 'Credibility',
        question: 'Why should the viewer trust you on this?',
        high: 'You have done it, and the proof is visible on screen.',
        test: 'Show the proof in the first minute: the result, the code, the numbers or the failure.'},
      {id: 'channel', w: 2, source: 'wu', label: 'Channel fit',
        question: 'Will the people who liked your last videos want this one?',
        high: 'Same viewer, next problem.',
        test: 'Compare it with your 3 best videos. Would the same person click all four?'},
      {id: 'effort', w: 1, source: null, label: 'Doable effort',
        question: 'Can you finish this well with the time and tools you have?',
        high: 'You can publish within your normal schedule without cutting the parts that matter.',
        test: 'Estimate hours for script, filming and editing, then add 50%. Does it still fit?'},
      ],
  },
];

export const CRITERIA = SECTIONS.flatMap((s) =>
  s.criteria.map((c) => ({...c, section: s.id, sectionTitle: s.title, basis: c.source ? SOURCES[c.source].kind : 'craft'})),
);
export const CRITERION_BY_ID = Object.fromEntries(CRITERIA.map((c) => [c.id, c]));
