import test from 'node:test';
import assert from 'node:assert/strict';
import { composePrompt } from './prompt.ts';

test('composePrompt includes kickoff, brief and extra reference fields', () => {
  const prompt = composePrompt('Acme', '1:1', {
    subject: 'Prodotto',
    composition: 'Hero shot',
    style: 'Minimal',
    lighting: 'Soft',
    background: 'Studio',
    palette: 'Blu e bianco',
    text: 'Scopri di più',
    textPosition: 'in basso',
    textStyle: 'bold',
    avoid: 'testi troppo lunghi',
  }, {
    kickoff: {
      objectives: ['Aumentare conversioni'],
      audienceDescription: 'Giovani professionisti',
      brandTone: 'Energetico',
      competitors: ['Brand A', 'Brand B'],
      notes: 'Focus su premium',
    },
    brief: {
      keyMessage: 'Massimizza il valore',
      formatsRequested: ['1:1', '9:16'],
      mandatoryElements: ['logo', 'call to action'],
      forbiddenElements: ['sfarzo eccessivo'],
      brandColors: ['#0F172A', '#F8FAFC'],
      brandFonts: ['Inter'],
      notes: 'Stile premium',
    },
    websiteUrl: 'https://example.com/landing',
    adCopy: 'Scopri il nuovo prodotto premium',
  });

  assert.match(prompt, /OBIETTIVI:/);
  assert.match(prompt, /Aumentare conversioni/);
  assert.match(prompt, /Messaggio chiave/);
  assert.match(prompt, /Massimizza il valore/);
  assert.match(prompt, /URL LANDING\/SITO/);
  assert.match(prompt, /https:\/\/example.com\/landing/);
  assert.match(prompt, /COPY ADS/);
  assert.match(prompt, /Scopri il nuovo prodotto premium/);
});
