import type { MetaFormat } from './types';

// Stesso identico output del template usato dalla CLI Python
// (templates/nano_banana_prompt_template.md nel repo creativeimage-main).

const PLACEMENT_BY_FORMAT: Record<MetaFormat, string> = {
  '1:1': 'feed Instagram/Facebook',
  '4:5': 'feed Instagram/Facebook (formato verticale)',
  '9:16': 'Stories/Reels',
  carousel: 'carosello Instagram/Facebook',
};

export interface PromptFields {
  subject: string;
  composition: string;
  style: string;
  lighting: string;
  background: string;
  palette: string;
  text?: string | null;
  textPosition?: string | null;
  textStyle?: string | null;
  avoid: string;
}

export function composePrompt(
  brandName: string,
  format: MetaFormat,
  fields: PromptFields
): string {
  const placement = PLACEMENT_BY_FORMAT[format] ?? format;

  let textBlock: string;
  if (fields.text) {
    const position = fields.textPosition || "nella parte inferiore dell'immagine";
    const style = fields.textStyle || 'coerente col brand';
    textBlock =
      `TESTO NELL'IMMAGINE: il testo esatto "${fields.text}" deve comparire ` +
      `${position}, con stile ${style}.`;
  } else {
    textBlock = "Nessun testo visibile nell'immagine.";
  }

  return [
    `Crea un'immagine pubblicitaria per ${brandName}, destinata a ${placement}`,
    `(formato ${format}).`,
    '',
    `SOGGETTO: ${fields.subject}.`,
    '',
    `COMPOSIZIONE: ${fields.composition}.`,
    '',
    `STILE VISIVO: ${fields.style}.`,
    '',
    `ILLUMINAZIONE: ${fields.lighting}.`,
    '',
    `AMBIENTAZIONE: ${fields.background}.`,
    '',
    `PALETTE COLORI: ${fields.palette}.`,
    '',
    textBlock,
    '',
    `DA EVITARE: ${fields.avoid}.`,
    '',
    `Rispetta rigorosamente il formato ${format}.`,
  ].join('\n');
}
