import type {
  AppMode,
  AppStep,
  AuthorProfile,
  BookBible,
  BookGenre,
  BookOutline,
  GenreSuggestion,
  KdpAutomationPayload,
  KdpMarketingInfo,
  MarketReport,
  NonFictionResearchContext,
} from '../types';

const APP_MODE_SINGLE = 0 as AppMode;
const APP_MODE_BATCH = 1 as AppMode;
const APP_STEP_MARKET_RESEARCH = 0 as AppStep;
const APP_STEP_REVIEW = 4 as AppStep;
const DEFAULT_PAGES_PER_CHAPTER = '3-5 pages (medium)';

export interface RestoredProjectFile {
  mode: AppMode;
  currentStep: AppStep;
  selectedGenre: GenreSuggestion | null;
  marketReport: MarketReport | null;
  bookOutline: BookOutline | null;
  bookCoverUrl: string | null;
  authorProfile: AuthorProfile | null;
  kdpMarketingInfo: KdpMarketingInfo | null;
  pagesPerChapter: string;
  automationPayload: KdpAutomationPayload | null;
  bookGenre: BookGenre;
  bookBible: BookBible | null;
  researchContext: NonFictionResearchContext | null;
  hasViewedReport: boolean;
}

const isAppStep = (value: unknown): value is AppStep =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  value >= APP_STEP_MARKET_RESEARCH &&
  value <= APP_STEP_REVIEW;

/**
 * Build the workspace state for a loaded project file.
 *
 * Every project field is taken from the file or reset. Missing values become
 * null/defaults so a previous book's cover, marketing copy, or manuscript
 * cannot remain after the user confirms that current progress will be overwritten.
 */
export const restoredProjectFromFile = (data: unknown): RestoredProjectFile => {
  const raw = data && typeof data === 'object' ? (data as Record<string, unknown>) : {};

  let bookOutline = (raw.bookOutline as BookOutline | null | undefined) ?? null;
  let currentStep = isAppStep(raw.currentStep) ? raw.currentStep : APP_STEP_MARKET_RESEARCH;

  if (
    currentStep > APP_STEP_MARKET_RESEARCH &&
    (!bookOutline || !Array.isArray(bookOutline.tableOfContents))
  ) {
    currentStep = APP_STEP_MARKET_RESEARCH;
    bookOutline = null;
  }

  const marketReport = (raw.marketReport as MarketReport | null | undefined) ?? null;

  return {
    mode: raw.mode === APP_MODE_BATCH ? APP_MODE_BATCH : APP_MODE_SINGLE,
    currentStep,
    selectedGenre: (raw.selectedGenre as GenreSuggestion | null | undefined) ?? null,
    marketReport,
    bookOutline,
    bookCoverUrl: (raw.bookCoverUrl as string | null | undefined) ?? null,
    authorProfile: (raw.authorProfile as AuthorProfile | null | undefined) ?? null,
    kdpMarketingInfo: (raw.kdpMarketingInfo as KdpMarketingInfo | null | undefined) ?? null,
    pagesPerChapter:
      typeof raw.pagesPerChapter === 'string' && raw.pagesPerChapter
        ? raw.pagesPerChapter
        : DEFAULT_PAGES_PER_CHAPTER,
    automationPayload: (raw.automationPayload as KdpAutomationPayload | null | undefined) ?? null,
    bookGenre: raw.bookGenre === 'fiction' ? 'fiction' : 'non-fiction',
    bookBible: (raw.bookBible as BookBible | null | undefined) ?? null,
    researchContext: (raw.researchContext as NonFictionResearchContext | null | undefined) ?? null,
    hasViewedReport:
      typeof raw.hasViewedReport === 'boolean' ? raw.hasViewedReport : Boolean(marketReport),
  };
};
