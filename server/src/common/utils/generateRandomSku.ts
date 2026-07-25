import { customAlphabet } from 'nanoid';

export function generateRandom(prefix: string = 'PROD'): string {
  const nanoid = customAlphabet('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ', 6);
  return `${prefix.toUpperCase()}-${nanoid()}`;
}
