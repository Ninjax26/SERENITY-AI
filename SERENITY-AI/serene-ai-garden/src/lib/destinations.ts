export const paths = {
  home: '/', chat: '/aicompanion', journal: '/smartjournaling', mood: '/moodtracking',
  mindfulness: '/mindfulnesstools', dashboard: '/wellnessinsights', community: '/community',
} as const;

export function legacyDestination(search: string) {
  const params = new URLSearchParams(search);
  const aliases = { chat: paths.chat, mood: paths.mood, mindfulness: paths.mindfulness,
    smartjournaling: paths.journal, wellnessinsights: paths.dashboard };
  return Object.entries(aliases).find(([key]) => params.has(key))?.[1];
}
