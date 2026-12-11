// src/core/stats-cache.js — cache mémoire à péremption (logique pure, aucune API Chrome ni DOM).
//
// Pourquoi une péremption : l'onglet Stats mémorise chaque période déjà interrogée pour éviter de
// refrapper Notion à chaque aller-retour ‹ ›. Sans échéance, ce cache survivait à toute la durée de
// vie du popup — une session enregistrée entre-temps (dans l'extension ou directement dans Notion)
// restait invisible, et le geste naturel de rafraîchissement (reculer d'un jour puis revenir)
// retombait sur la valeur mémorisée. Au-delà du TTL, la valeur est jetée et Notion réinterrogé.
//
// L'horloge est injectable (`now`) pour que les tests pilotent le temps sans timer réel.

export const STATS_CACHE_TTL_MS = 60_000;

export function createStatsCache({ ttlMs = STATS_CACHE_TTL_MS, now = () => Date.now() } = {}) {
  const entrees = new Map();

  // Entrée encore valide, sinon undefined — et l'entrée périmée est purgée au passage.
  const vivante = (cle) => {
    const entree = entrees.get(cle);
    if (!entree) return undefined;
    if (now() - entree.pose >= ttlMs) { entrees.delete(cle); return undefined; }
    return entree;
  };

  return {
    get(cle) { return vivante(cle)?.valeur; },
    // Distingue « valeur absente ou périmée » de « valeur falsy mémorisée » (0, '', null).
    has(cle) { return vivante(cle) !== undefined; },
    set(cle, valeur) { entrees.set(cle, { valeur, pose: now() }); return valeur; },
    clear() { entrees.clear(); },
    get size() { return entrees.size; },
  };
}
