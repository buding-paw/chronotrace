import { z } from 'zod';

export const LocalizedTextSchema = z.object({
  zh: z.string().min(1, 'zh text is required'),
  en: z.string().min(1, 'en text is required'),
});

export type LocalizedText = z.infer<typeof LocalizedTextSchema>;
export type Lang = 'zh' | 'en';

export const QuestionKeySchema = z.enum([
  'ming',
  'qian',
  'bing',
  'di',
  'ren',
  'chuan',
  'wai',
]);

export type QuestionKey = z.infer<typeof QuestionKeySchema>;

export const QUESTION_KEYS: readonly QuestionKey[] = [
  'ming',
  'qian',
  'bing',
  'di',
  'ren',
  'chuan',
  'wai',
] as const;

export const QuestionStatusSchema = z.enum([
  'stable',
  'tension',
  'critical',
  'reformed',
  'asymmetric',
]);

export type QuestionStatus = z.infer<typeof QuestionStatusSchema>;

export const EpistemicKindSchema = z.enum(['fact', 'interp', 'disputed', 'benno']);
export type EpistemicKind = z.infer<typeof EpistemicKindSchema>;

export const EpistemicClaimSchema = z
  .object({
    kind: EpistemicKindSchema,
    text: LocalizedTextSchema,
    source: LocalizedTextSchema.optional(),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD')
      .optional(),
  })
  .superRefine((val, ctx) => {
    if ((val.kind === 'fact' || val.kind === 'disputed') && !val.source) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Epistemic claim of kind "${val.kind}" must include a source citation`,
        path: ['source'],
      });
    }
    if (val.kind === 'benno' && !val.date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Benno learning note must include a YYYY-MM-DD date',
        path: ['date'],
      });
    }
  });

export type EpistemicClaim = z.infer<typeof EpistemicClaimSchema>;

export const QuestionDefinitionSchema = z.object({
  key: QuestionKeySchema,
  glyph: LocalizedTextSchema,
  name: LocalizedTextSchema,
  corePrompt: LocalizedTextSchema,
  systemAnalogy: LocalizedTextSchema,
  accent: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

export type QuestionDefinition = z.infer<typeof QuestionDefinitionSchema>;

export const MetaDataSchema = z.object({
  projectName: z.string().min(1),
  version: z.string().min(1),
  author: z.object({
    name: z.string().min(1),
    handle: z.string().min(1),
    githubUrl: z.string().url(),
    tagline: LocalizedTextSchema,
  }),
  philosophy: LocalizedTextSchema,
  questions: z.array(QuestionDefinitionSchema).length(7),
});

export type MetaData = z.infer<typeof MetaDataSchema>;

export const LaneSchema = z.object({
  id: z.string().min(1),
  name: LocalizedTextSchema,
  shortCode: z.string().min(2).max(12),
  region: z.enum(['china', 'world']),
  accent: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  description: LocalizedTextSchema,
});

export type Lane = z.infer<typeof LaneSchema>;

export const QuestionAssessmentSchema = z.object({
  question: QuestionKeySchema,
  status: QuestionStatusSchema,
  summary: LocalizedTextSchema,
  analogy: LocalizedTextSchema.optional(),
});

export type QuestionAssessment = z.infer<typeof QuestionAssessmentSchema>;

export const RegimeSchema = z
  .object({
    id: z.string().min(1),
    laneId: z.string().min(1),
    name: LocalizedTextSchema,
    shortName: LocalizedTextSchema,
    startYear: z.number().int(),
    endYear: z.number().int(),
    sliceStartYear: z.number().int().optional(),
    sliceEndYear: z.number().int().optional(),
    capital: LocalizedTextSchema,
    founder: LocalizedTextSchema,
    accent: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/)
      .optional(),
    tagline: LocalizedTextSchema,
    systemArchetype: LocalizedTextSchema,
    questions: z.array(QuestionAssessmentSchema).min(1),
    claims: z.array(EpistemicClaimSchema).min(1),
    figureIds: z.array(z.string()),
  })
  .refine((r) => r.endYear >= r.startYear, {
    message: 'Regime endYear must be >= startYear',
    path: ['endYear'],
  });

export type Regime = z.infer<typeof RegimeSchema>;

export const FigureDecisionSchema = z.object({
  year: z.number().int(),
  title: LocalizedTextSchema,
  constraint: LocalizedTextSchema,
  choice: LocalizedTextSchema,
  tradeoff: LocalizedTextSchema,
});

export const FigureSchema = z
  .object({
    id: z.string().min(1),
    name: LocalizedTextSchema,
    courtesyOrTitle: LocalizedTextSchema,
    laneId: z.string().min(1),
    regimeIds: z.array(z.string()).min(1),
    birthYear: z.number().int(),
    birthApproximate: z.boolean().optional(),
    deathYear: z.number().int(),
    peakStartYear: z.number().int(),
    peakEndYear: z.number().int(),
    role: LocalizedTextSchema,
    oneLiner: LocalizedTextSchema,
    questionTags: z.array(QuestionKeySchema).min(1),
    decisions: z.array(FigureDecisionSchema).min(1),
    historiographyWarning: LocalizedTextSchema.optional(),
    claims: z.array(EpistemicClaimSchema).min(1),
  })
  .refine((f) => f.deathYear >= f.birthYear, {
    message: 'Figure deathYear must be >= birthYear',
    path: ['deathYear'],
  })
  .refine((f) => f.peakStartYear >= f.birthYear && f.peakEndYear <= f.deathYear && f.peakEndYear >= f.peakStartYear, {
    message: 'Figure peak years must fall within [birthYear, deathYear]',
    path: ['peakStartYear'],
  });

export type Figure = z.infer<typeof FigureSchema>;

export const TimelineEventSchema = z.object({
  id: z.string().min(1),
  year: z.number().int(),
  yearLabel: LocalizedTextSchema.optional(),
  laneId: z.string().min(1),
  regimeId: z.string().optional(),
  title: LocalizedTextSchema,
  shortTitle: LocalizedTextSchema,
  severity: z.enum(['inflection', 'major', 'parallel']),
  questionTags: z.array(QuestionKeySchema).min(1),
  figureIds: z.array(z.string()),
  summary: LocalizedTextSchema,
  claims: z.array(EpistemicClaimSchema).min(1),
});

export type TimelineEvent = z.infer<typeof TimelineEventSchema>;

export const CausalEdgeSchema = z.object({
  id: z.string().min(1),
  fromEventId: z.string().min(1),
  toEventId: z.string().min(1),
  kind: z.enum(['causes', 'triggers', 'parallels']),
  label: LocalizedTextSchema,
});

export type CausalEdge = z.infer<typeof CausalEdgeSchema>;

const MatrixCellSchema = z.object({
  status: QuestionStatusSchema,
  answer: LocalizedTextSchema,
  systemNote: LocalizedTextSchema,
});

export const MatrixColumnSchema = z.object({
  id: z.string().min(1),
  title: LocalizedTextSchema,
  subtitle: LocalizedTextSchema,
  accent: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  assessments: z.object({
    ming: MatrixCellSchema,
    qian: MatrixCellSchema,
    bing: MatrixCellSchema,
    di: MatrixCellSchema,
    ren: MatrixCellSchema,
    chuan: MatrixCellSchema,
    wai: MatrixCellSchema,
  }),
});

export type MatrixColumn = z.infer<typeof MatrixColumnSchema>;

export const SliceDataSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  title: LocalizedTextSchema,
  subtitle: LocalizedTextSchema,
  startYear: z.number().int(),
  endYear: z.number().int(),
  status: z.enum(['live', 'planned']),
  thesis: LocalizedTextSchema,
  deathChain: LocalizedTextSchema,
  bennoOverview: EpistemicClaimSchema,
  lanes: z.array(LaneSchema).min(2),
  regimes: z.array(RegimeSchema).min(1),
  figures: z.array(FigureSchema).min(1),
  events: z.array(TimelineEventSchema).min(1),
  causalEdges: z.array(CausalEdgeSchema),
  matrixColumns: z.array(MatrixColumnSchema).min(2),
});

export type SliceData = z.infer<typeof SliceDataSchema>;

export const MacroDataSchema = z.object({
  startYear: z.number().int(),
  endYear: z.number().int(),
  twoBigQuestions: z.array(
    z.object({
      id: z.string(),
      title: LocalizedTextSchema,
      forkPoint: LocalizedTextSchema,
      debate: LocalizedTextSchema,
    })
  ),
  chinaEras: z.array(
    z.object({
      id: z.string(),
      name: LocalizedTextSchema,
      startYear: z.number().int(),
      endYear: z.number().int(),
      unified: z.boolean(),
      sliceId: z.string().optional(),
      note: LocalizedTextSchema,
    })
  ),
  worldEras: z.array(
    z.object({
      id: z.string(),
      name: LocalizedTextSchema,
      startYear: z.number().int(),
      endYear: z.number().int(),
      region: LocalizedTextSchema,
      note: LocalizedTextSchema,
    })
  ),
  chinaAnchors: z.array(
    z.object({
      year: z.number().int(),
      title: LocalizedTextSchema,
      significance: LocalizedTextSchema,
      questionTags: z.array(QuestionKeySchema).min(1),
      sliceId: z.string().optional(),
    })
  ),
  worldAnchors: z.array(
    z.object({
      year: z.number().int(),
      title: LocalizedTextSchema,
      chinaParallel: LocalizedTextSchema,
      significance: LocalizedTextSchema,
      questionTags: z.array(QuestionKeySchema).min(1),
    })
  ),
  sliceRoadmap: z.array(
    z.object({
      id: z.string(),
      code: z.string(),
      range: z.string(),
      title: LocalizedTextSchema,
      status: z.enum(['live', 'next', 'queued']),
      focus: LocalizedTextSchema,
    })
  ),
});

export type MacroData = z.infer<typeof MacroDataSchema>;

export function validateSliceReferentialIntegrity(slice: SliceData): string[] {
  const errors: string[] = [];
  const laneIds = new Set(slice.lanes.map((l) => l.id));
  const regimeIds = new Set(slice.regimes.map((r) => r.id));
  const figureIds = new Set(slice.figures.map((f) => f.id));
  const eventIds = new Set(slice.events.map((e) => e.id));

  for (const r of slice.regimes) {
    if (!laneIds.has(r.laneId)) {
      errors.push(`Regime "${r.id}" references unknown laneId "${r.laneId}"`);
    }
    for (const fid of r.figureIds) {
      if (!figureIds.has(fid)) {
        errors.push(`Regime "${r.id}" references unknown figureId "${fid}"`);
      }
    }
  }

  for (const f of slice.figures) {
    if (!laneIds.has(f.laneId)) {
      errors.push(`Figure "${f.id}" references unknown laneId "${f.laneId}"`);
    }
    for (const rid of f.regimeIds) {
      if (!regimeIds.has(rid)) {
        errors.push(`Figure "${f.id}" references unknown regimeId "${rid}"`);
      }
    }
  }

  for (const e of slice.events) {
    if (!laneIds.has(e.laneId)) {
      errors.push(`Event "${e.id}" references unknown laneId "${e.laneId}"`);
    }
    if (e.regimeId && !regimeIds.has(e.regimeId)) {
      errors.push(`Event "${e.id}" references unknown regimeId "${e.regimeId}"`);
    }
    for (const fid of e.figureIds) {
      if (!figureIds.has(fid)) {
        errors.push(`Event "${e.id}" references unknown figureId "${fid}"`);
      }
    }
  }

  for (const edge of slice.causalEdges) {
    if (!eventIds.has(edge.fromEventId)) {
      errors.push(`CausalEdge "${edge.id}" references unknown fromEventId "${edge.fromEventId}"`);
    }
    if (!eventIds.has(edge.toEventId)) {
      errors.push(`CausalEdge "${edge.id}" references unknown toEventId "${edge.toEventId}"`);
    }
    const fromEvent = slice.events.find((e) => e.id === edge.fromEventId);
    const toEvent = slice.events.find((e) => e.id === edge.toEventId);
    if (edge.kind !== 'parallels' && fromEvent && toEvent && toEvent.year < fromEvent.year) {
      errors.push(
        `CausalEdge "${edge.id}" goes backward in time: ${fromEvent.id}(${fromEvent.year}) -> ${toEvent.id}(${toEvent.year})`
      );
    }
  }

  return errors;
}
