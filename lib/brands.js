import cleanyGenie from '@/content/seed/cleany-genie.json';

export const SEEDS = { 'cleany-genie': cleanyGenie };
export const BRANDS = Object.keys(SEEDS);
export const MAIN = 'cleany-genie';

export function isBrand(b) {
  return Object.prototype.hasOwnProperty.call(SEEDS, b);
}
