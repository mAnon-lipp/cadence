import { INITIAL_EXERCISES } from '../../app/data/exercises';

export default defineEventHandler(async () => {
  const { exercises } = await fetchSheetData();

  // Seed automatique au tout premier lancement si le Sheet est vide
  if (!exercises || exercises.length === 0) {
    const initialRows = INITIAL_EXERCISES.map((ex) => ({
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
      sourceUrl: ex.sourceUrl ?? null,
      createdAt: new Date().toISOString(),
    }));

    await appendSheetRows('Exercises', initialRows);
    return initialRows;
  }

  return exercises.reverse();
});