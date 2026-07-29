import test from 'node:test';
import assert from 'node:assert/strict';
import { buildThemeStudioPrompt } from '../server.js';

test('buildThemeStudioPrompt includes the selected choices and client brief', () => {
  const prompt = buildThemeStudioPrompt({
    budget: 48000,
    guests: 140,
    eventTheme: 'grand-bal',
    season: 'Été',
    lang: 'fr',
    customPrompt: 'Un mariage très romantique avec des roses',
    venue: 'Château de Versailles',
    coupleNames: 'Camille & Antoine',
    selectedThemeLabel: 'Grand Bal',
    ambiance: 'Intime',
  });

  assert.match(prompt, /Budget : 48000 €/);
  assert.match(prompt, /Invités : 140/);
  assert.match(prompt, /Saison : Été/);
  assert.match(prompt, /Lieu souhaité : Château de Versailles/);
  assert.match(prompt, /Univers événementiel : Grand Bal/);
  assert.match(prompt, /Camille & Antoine/);
  assert.match(prompt, /Un mariage très romantique avec des roses/);
});
