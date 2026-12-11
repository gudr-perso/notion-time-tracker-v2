// test/stats-cache.test.js — cache mémoire à péremption servant l'onglet Stats.
// L'horloge est injectée : le temps n'avance que quand le test le dit (aucun timer réel).
import { describe, it, expect } from 'vitest';
import { createStatsCache, STATS_CACHE_TTL_MS } from '../src/core/stats-cache.js';

function horloge(depart = 1_000) {
  let t = depart;
  return { now: () => t, avance: (ms) => { t += ms; } };
}

describe('createStatsCache', () => {
  it('sert une valeur posée à l’instant', () => {
    const c = createStatsCache();
    c.set('semaine|1|2', { workedMs: 42 });
    expect(c.get('semaine|1|2')).toEqual({ workedMs: 42 });
  });

  it('rend undefined sur une clé jamais posée', () => {
    expect(createStatsCache().get('absente')).toBeUndefined();
  });

  it('sert encore juste avant l’échéance', () => {
    const h = horloge();
    const c = createStatsCache({ ttlMs: 1_000, now: h.now });
    c.set('k', 'v');
    h.avance(999);
    expect(c.get('k')).toBe('v');
  });

  it('ne sert plus à l’échéance, et purge l’entrée', () => {
    const h = horloge();
    const c = createStatsCache({ ttlMs: 1_000, now: h.now });
    c.set('k', 'v');
    h.avance(1_000);
    expect(c.get('k')).toBeUndefined();
    expect(c.size).toBe(0);
  });

  it('has suit la péremption', () => {
    const h = horloge();
    const c = createStatsCache({ ttlMs: 1_000, now: h.now });
    c.set('k', 'v');
    expect(c.has('k')).toBe(true);
    h.avance(1_500);
    expect(c.has('k')).toBe(false);
  });

  it('distingue une valeur falsy d’une absence', () => {
    const c = createStatsCache();
    c.set('zero', 0);
    expect(c.has('zero')).toBe(true);
    expect(c.get('zero')).toBe(0);
    expect(c.has('rien')).toBe(false);
  });

  it('un set réécrit la valeur et repousse l’échéance', () => {
    const h = horloge();
    const c = createStatsCache({ ttlMs: 1_000, now: h.now });
    c.set('k', 'vieux');
    h.avance(900);
    c.set('k', 'neuf');
    h.avance(900);
    expect(c.get('k')).toBe('neuf');
  });

  it('clear vide tout', () => {
    const c = createStatsCache();
    c.set('a', 1);
    c.set('b', 2);
    c.clear();
    expect(c.size).toBe(0);
    expect(c.get('a')).toBeUndefined();
  });

  it('set rend la valeur posée, pour s’enchaîner', () => {
    const c = createStatsCache();
    expect(c.set('k', { a: 1 })).toEqual({ a: 1 });
  });

  it('expose un TTL par défaut d’une minute', () => {
    expect(STATS_CACHE_TTL_MS).toBe(60_000);
  });
});
