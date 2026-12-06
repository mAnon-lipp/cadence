import { FLEXIBILITY_EXERCISES } from '../../../app/data/exercises';

export default defineEventHandler(async () => {
  const { exercises } = await fetchSheetData();
  const existingNames = new Set((exercises || []).map((e: any) => e.name));

  const toCreate = FLEXIBILITY_EXERCISES.filter((ex) => !existingNames.has(ex.name)).map((ex) => ({
    id: ex.id,
    name: ex.name,
    category: ex.category,
    backSafety: ex.backSafety,
    cue: ex.cue,
    steps: ex.steps ?? [],
    bpmMin: ex.idealBpmRange[0],
    bpmMax: ex.idealBpmRange[1],
    upBeats: ex.pattern.upBeats,
    holdBeats: ex.pattern.holdBeats,
    downBeats: ex.pattern.downBeats,
    cycles: ex.cycles,
    sourceUrl: null,
    createdAt: new Date().toISOString(),
  }));

  if (toCreate.length > 0) {
    await appendSheetRows('Exercises', toCreate);
  }

  return { added: toCreate.length };
});