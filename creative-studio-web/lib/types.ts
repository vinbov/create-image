export type MetaFormat = '1:1' | '4:5' | '9:16' | 'carousel';

export interface Kickoff {
  id: string;
  project_id: string;
  created_at: string;
  objectives: string[];
  audience_description: string;
  audience_demographics: string;
  pain_points: string[];
  brand_tone: string;
  brand_constraints: string[];
  competitors: string[];
  source_document: string | null;
  notes: string | null;
}

export interface Brief {
  id: string;
  project_id: string;
  kickoff_id: string;
  version: number;
  created_at: string;
  key_message: string;
  formats_requested: MetaFormat[];
  mandatory_elements: string[];
  forbidden_elements: string[];
  visual_references: string[];
  brand_colors: string[];
  brand_fonts: string[];
  notes: string | null;
}

export interface VariantFamily {
  id: string;
  project_id: string;
  brief_id: string;
  name: string;
  description: string;
  created_at: string;
  variants: Variant[];
}

export interface Variant {
  id: string;
  family_id: string;
  name: string;
  visual_direction: string;
  format: MetaFormat;
  created_at: string;
  prompts: Prompt[];
}

export type PromptStatus = 'draft' | 'exported' | 'generated' | 'approved' | 'rejected';

export interface Prompt {
  id: string;
  variant_id: string;
  version: number;
  created_at: string;
  prompt_text: string;
  subject: string;
  composition: string;
  style: string;
  lighting: string;
  background: string;
  palette: string;
  overlay_text: string | null;
  text_position: string | null;
  text_style: string | null;
  avoid: string;
  status: PromptStatus;
  results: Result[];
}

export interface Result {
  id: string;
  prompt_id: string;
  uploaded_at: string;
  blob_url: string;
  approved: boolean | null;
  notes: string | null;
}

export interface ProjectSummary {
  id: string;
  client: string;
  project: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectFull extends ProjectSummary {
  kickoff: Kickoff | null;
  brief: Brief | null;
  variant_families: VariantFamily[];
}
