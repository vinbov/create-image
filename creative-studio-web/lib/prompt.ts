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

export interface PromptContext {
  kickoff?: {
    objectives?: string[];
    audienceDescription?: string;
    brandTone?: string;
    competitors?: string[];
    notes?: string | null;
  } | null;
  brief?: {
    keyMessage?: string;
    formatsRequested?: string[];
    mandatoryElements?: string[];
    forbiddenElements?: string[];
    brandColors?: string[];
    brandFonts?: string[];
    notes?: string | null;
  } | null;
  websiteUrl?: string | null;
  adCopy?: string | null;
}

export function composePrompt(
  brandName: string,
  format: MetaFormat,
  fields: PromptFields,
  context?: PromptContext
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

  const contextSections: string[] = [];

  if (context?.kickoff) {
    contextSections.push(
      'CONTESTO KICKOFF:',
      `OBIETTIVI: ${(context.kickoff.objectives ?? []).filter(Boolean).join(', ') || '—'}.`,
      `TARGET: ${context.kickoff.audienceDescription || '—'}.`,
      `TONO: ${context.kickoff.brandTone || '—'}.`,
      `COMPETITOR: ${(context.kickoff.competitors ?? []).filter(Boolean).join(', ') || '—'}.`,
      `NOTE: ${context.kickoff.notes || '—'}.`
    );
  }

  if (context?.brief) {
    contextSections.push(
      'CONTESTO BRIEF:',
      `MESSAGGIO CHIAVE: ${context.brief.keyMessage || '—'}.`,
      `FORMATI RICHIESTI: ${(context.brief.formatsRequested ?? []).filter(Boolean).join(', ') || '—'}.`,
      `ELEMENTI OBBLIGATORI: ${(context.brief.mandatoryElements ?? []).filter(Boolean).join(', ') || '—'}.`,
      `ELEMENTI VIETATI: ${(context.brief.forbiddenElements ?? []).filter(Boolean).join(', ') || '—'}.`,
      `COLORI BRAND: ${(context.brief.brandColors ?? []).filter(Boolean).join(', ') || '—'}.`,
      `FONT BRAND: ${(context.brief.brandFonts ?? []).filter(Boolean).join(', ') || '—'}.`,
      `NOTE BRIEF: ${context.brief.notes || '—'}.`
    );
  }

  if (context?.websiteUrl || context?.adCopy) {
    contextSections.push('RIFERIMENTI ESTERNI:');
    if (context.websiteUrl) {
      contextSections.push(`URL LANDING/SITO: ${context.websiteUrl}.`);
    }
    if (context.adCopy) {
      contextSections.push(`COPY ADS: ${context.adCopy}.`);
    }
  }

  return [
    `Crea un'immagine pubblicitaria per ${brandName}, destinata a ${placement}`,
    `(formato ${format}).`,
    '',
    ...contextSections,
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
