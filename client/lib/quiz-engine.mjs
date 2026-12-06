// Interest tags and the words that reveal them in a club's details.
const TAGS = {
  tech: { label: 'technology', words: ['tech', 'code', 'coding', 'program', 'software', 'engineer', 'ieee', 'computer', 'developer', 'microsoft', 'msp', 'acpc', 'hackathon', 'robot', ' ai ', 'artificial', 'web', 'app', 'activex', 'data', 'cyber', 'electronic'] },
  debate: { label: 'debate & public speaking', words: ['debate', 'united nations', 'mun', 'diplomac', 'public speaking', 'politic', 'negotiat', 'model ', 'parliament', 'speech'] },
  art: { label: 'art & design', words: ['art', 'design', 'draw', 'paint', 'photo', 'jewel', 'craft', 'creative', 'visual', 'fashion', 'handmade'] },
  performance: { label: 'stage & music', words: ['theat', 'drama', 'acting', 'music', 'sing', 'band', 'perform', 'stage', 'dance', 'tuner', 'tunner', 'choir'] },
  business: { label: 'business & careers', words: ['business', 'entrepreneur', 'startup', 'marketing', 'finance', 'career', 'aiesec', 'pace', 'cdc', 'workshop', 'warsha', 'econom', 'professional', 'employ', 'internship'] },
  community: { label: 'helping the community', words: ['volunteer', 'charity', 'community', 'social', 'impact', 'sustainab', 'environment', 'donat', 'help', 'awareness', 'entity'] },
  health: { label: 'health', words: ['health', 'medical', 'medicine', 'pharma', 'dental', 'first aid', 'ihepc', 'hospital', 'blood', 'wellbeing', 'nutrition'] },
  media: { label: 'media & storytelling', words: ['media', 'ted', 'talk', 'film', 'video', 'content', 'writ', 'rawi', 'story', 'journal', 'podcast', 'idea'] },
  games: { label: 'gaming', words: ['game', 'gaming', 'esport', 'gamer', 'tournament', 'play'] },
  leadership: { label: 'leadership', words: ['leader', 'lead', 'manag', 'innovation', 'utopia', 'initiative', 'organiz', 'team'] },
  international: { label: 'international culture', words: ['international', 'exchange', 'global', 'travel', 'cultur', 'world', 'language', 'abroad'] }
};

const QUESTIONS = [
  { id: 'q1', text: 'What do you enjoy most?', options: [['💻', 'Tech & coding', { tech: 3 }], ['🎨', 'Art & design', { art: 3 }], ['🎭', 'Stage & music', { performance: 3 }], ['🤝', 'Helping people', { community: 2, health: 1 }], ['💼', 'Business', { business: 3 }], ['🎮', 'Gaming', { games: 3 }]] },
  { id: 'q2', text: 'Pick a weekend plan', options: [['🧩', 'A hackathon', { tech: 2 }], ['🎤', 'A talk or workshop', { media: 1, business: 1 }], ['🌱', 'Volunteering', { community: 2 }], ['🎬', 'A show or rehearsal', { performance: 2 }], ['🕹️', 'A game tournament', { games: 2 }]] },
  { id: 'q3', text: 'Which skill do you want?', options: [['⌨️', 'Coding', { tech: 2 }], ['🗣️', 'Public speaking', { debate: 2, leadership: 1 }], ['✏️', 'Design', { art: 2 }], ['🧭', 'Leading a team', { leadership: 2, business: 1 }], ['📖', 'Storytelling', { media: 2 }]] },
  { id: 'q4', text: 'In a team, you are…', options: [['📋', 'The planner', { leadership: 2 }], ['💡', 'The creative', { art: 1, media: 1 }], ['🔧', 'The problem-solver', { tech: 2 }], ['📣', 'The speaker', { debate: 2 }], ['💛', 'The helper', { community: 2 }]] },
  { id: 'q5', text: 'What would you read about?', options: [['🤖', 'Tech & AI', { tech: 2 }], ['🌍', 'World news', { debate: 1, international: 1 }], ['🩺', 'Health', { health: 2 }], ['📈', 'Startups & money', { business: 2 }], ['🎞️', 'Movies & stories', { media: 1, performance: 1 }]] },
  { id: 'q6', text: 'Pick an event', options: [['🏆', 'Coding contest', { tech: 2 }], ['🏛️', 'Debate conference', { debate: 2 }], ['❤️', 'Charity campaign', { community: 1, health: 1 }], ['🎶', 'Concert or play', { performance: 2 }], ['🎙️', 'TED-style talk', { media: 2 }]] },
  { id: 'q7', text: 'How do you like to work?', options: [['🎉', 'With big crowds', { performance: 1, debate: 1 }], ['👥', 'In a small team', { tech: 1, art: 1 }], ['🔀', 'A bit of both', { leadership: 1 }], ['🙋', 'One-to-one, helping', { health: 1, community: 1 }]] },
  { id: 'q8', text: 'Your dream impact', options: [['📱', 'Build an app', { tech: 2 }], ['⚖️', 'Change opinions', { debate: 2 }], ['📢', 'Raise awareness', { health: 1, community: 1 }], ['🚀', 'Start a business', { business: 2 }], ['😄', 'Entertain people', { performance: 1, games: 1 }]] },
  { id: 'q9', text: 'Other cultures & travel?', options: [['✈️', 'Love it', { international: 2 }], ['🙂', 'Sometimes', { international: 1 }], ['🏠', 'Not really', {}]] },
  { id: 'q10', text: 'What do you like making?', options: [['🤖', 'Code or robots', { tech: 2 }], ['📸', 'Photos or videos', { media: 1, art: 1 }], ['💍', 'Crafts or jewellery', { art: 2 }], ['🗓️', 'Plans & events', { leadership: 1, business: 1 }], ['♟️', 'Game strategies', { games: 2 }]] }
].map(q => ({ ...q, options: q.options.map(([icon, label, tags], i) => ({ id: q.id + String.fromCharCode(97 + i), icon, label, tags })) }));

const normalize = text => ' ' + String(text || '').toLowerCase().replace(/[^a-z0-9؀-ۿ]+/g, ' ') + ' ';

// How strongly a club relates to each tag (name counts double).
function clubProfile(club) {
  const name = normalize(club.name), details = normalize([club.committee, club.category, club.tagline, club.description].join(' '));
  const profile = {};
  for (const [tag, { words }] of Object.entries(TAGS)) {
    let score = 0;
    for (const word of words) { const w = word.trim(); if (!w) continue; if (name.includes(w)) score += 2; if (details.includes(w)) score += 1; }
    if (score) profile[tag] = Math.min(score, 4);
  }
  return profile;
}

function userTags(answers) {
  const tags = {};
  for (const q of QUESTIONS) {
    const option = q.options.find(o => o.id === answers[q.id]);
    if (option) for (const [tag, value] of Object.entries(option.tags)) tags[tag] = (tags[tag] || 0) + value;
  }
  return tags;
}

// Top clubs for these answers; closed clubs are left out.
function recommend(clubs, answers, count = 3) {
  const tags = userTags(answers);
  const rows = (clubs || []).filter(club => club && club.status !== 'closed').map(club => {
    const profile = clubProfile(club);
    let score = 0; const reasons = [];
    for (const [tag, weight] of Object.entries(tags)) if (profile[tag]) { score += weight * profile[tag]; reasons.push([tag, weight * profile[tag]]); }
    return { club, score, reasons: reasons.sort((a, b) => b[1] - a[1]).slice(0, 2).map(([tag]) => TAGS[tag].label) };
  }).filter(row => row.score > 0).sort((a, b) => b.score - a.score || String(a.club.name).localeCompare(String(b.club.name)));
  const top = rows[0]?.score || 1;
  return rows.slice(0, count).map(row => ({ ...row, match: Math.max(40, Math.min(98, Math.round(50 + 48 * Math.pow(row.score / top, 2)))) }));
}

const validAnswers = answers => answers && typeof answers === 'object' && QUESTIONS.every(q => q.options.some(o => o.id === answers[q.id]));

export { TAGS, QUESTIONS, clubProfile, userTags, recommend, validAnswers };
