import { randomUUID } from 'node:crypto';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  const newExercise = {
    id: randomUUID(),
    name: body.name,
    category: body.category || 'inspi',
    backSafety: body.backSafety || 'safe',
    cue: body.cue,
    steps: body.steps ?? [],
    bpmMin: Number(body.bpmMin) || 70,
    bpmMax: Number(body.bpmMax) || 95,
    upBeats: Number(body.upBeats) || 4,
    holdBeats: Number(body.holdBeats) || 1,
    downBeats: Number(body.downBeats) || 4,
    cycles: Number(body.cycles) || 6,
    sourceUrl: body.sourceUrl || null,
    createdAt: new Date().toISOString(),
  };

  await appendSheetRows('Exercises', [newExercise]);
  return newExercise;
});