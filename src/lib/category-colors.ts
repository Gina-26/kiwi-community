export const CAT_ACCENT: Record<string, string> = {
  food:          '#FF5C35',
  housing:       '#00BCD4',
  warning:       '#FF3030',
  checkin:       '#C8FF33',
  'tree-hollow': '#A855F7',
  gossip:        '#FF4B8A',
  school:        '#2F80ED',
  'find-friend': '#FFB800',
};

export function getCatAccent(category: string): string {
  return CAT_ACCENT[category] ?? '#C8FF33';
}
