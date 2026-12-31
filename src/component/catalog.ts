import { gameData } from './data';

export type Game = (typeof gameData)[number];
export type Nominal = Game['nominalOptions'][number];

const aliases: Record<number, string[]> = {
  1: ['valo', 'vp'], 2: ['ml', 'mlbb'], 3: ['ff'], 4: ['pubgm'], 6: ['hi3'],
  7: ['lol'], 8: ['mc'], 9: ['aov'], 11: ['codm'], 12: ['fc mobile'],
  13: ['hok'], 15: ['gi'], 16: ['pb'], 17: ['hsr'], 18: ['zzz'], 19: ['wuwa'],
  20: ['tof'], 27: ['coc'], 40: ['tft'],
};

const simplify = (text: string) => text.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');

export function searchGames(value: string) {
  if (!value.trim()) return gameData;
  const q = simplify(value);
  if (!q) return [];
  const exact: Game[] = [];
  const others: Game[] = [];
  for (const game of gameData) {
    const name = simplify(game.name);
    if (name === q || aliases[game.id]?.some(alias => simplify(alias) === q)) exact.push(game);
    else if (name.includes(q) || simplify(game.publisher).includes(q)) others.push(game);
  }
  return [...exact, ...others];
}

const units: Record<number, string> = {
  1: 'Valorant Points', 5: 'World Lock', 6: 'Crystal', 7: 'Riot Points', 9: 'Voucher',
  10: 'Gold', 11: 'CP', 12: 'FC Points', 13: 'Token', 15: 'Genesis Crystal', 16: 'Cash',
};

export function itemLabel(gameId: number, item: Nominal) {
  return typeof item.diamonds === 'string' ? item.diamonds : item.diamonds + ' ' + (units[gameId] ?? 'Diamond');
}

const rupiah = new Intl.NumberFormat('id-ID');
export const currency = (price: number) => 'Rp' + rupiah.format(price);
