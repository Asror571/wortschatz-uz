export {
  createPlacementSession,
  nextDifficultyLevel,
  recordPlacementAnswer,
  finalizePlacement,
  type PlacementCefrLevel,
  type PlacementItem,
  type PlacementSessionState,
  type PlacementResult,
} from "./placement-engine";

export {
  DEFAULT_CEFR_MAPPING,
  mapScoreToEstimatedCefr,
  validateTestDuration,
  generateCertificateCode,
  type CefrScoreMappingRow,
  type DurationCheckResult,
} from "./scoring";
