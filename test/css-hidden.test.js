// test/css-hidden.test.js — garde-fou statique contre le piège [hidden] (cf. docs/EVENEMENTS.md).
// Toute déclaration `display:` d'auteur bat la règle `[hidden]{display:none}` du navigateur : un élément
// « masqué » reste affiché. Le piège a frappé 5 fois (.modal-overlay, .toast, .fav-pop, .stats-custom,
// #vac-range). Parade unique : chaque feuille de style pose une règle globale `[hidden]` en !important.
// Ce test échoue si une feuille (existante ou future) de src/ ne la porte pas.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');

function cssFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return cssFiles(p);
    return e.name.endsWith('.css') ? [p] : [];
  });
}

const sansCommentaires = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const GARDE = /(^|[}\s,])\[hidden\]\s*\{\s*display\s*:\s*none\s*!important\s*;?\s*\}/;

describe('piège [hidden]', () => {
  const fichiers = cssFiles(SRC);

  it('trouve les feuilles de style de src/', () => {
    expect(fichiers.length).toBeGreaterThan(0);
  });

  for (const f of fichiers) {
    it(`${path.relative(SRC, f)} porte la garde globale [hidden] { display:none !important }`, () => {
      expect(sansCommentaires(readFileSync(f, 'utf8'))).toMatch(GARDE);
    });
  }
});
