import { randomUUID } from 'node:crypto';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  const newActivity = {
    id: randomUUID(),
    date: body.date || new Date().toISOString(),
    source: body.source || 'guided',
    mode: body.mode || null,
    avgBpm: body.avgBpm ? Number(body.avgBpm) : null,
    exercisesDone: body.exercisesDone ?? [],
    activityType: body.activityType || null,
    note: body.note || null,
    durationMinutes: Number(body.durationMinutes) || 5,
    backFeelingAfter: body.backFeelingAfter || 'ras',
  };

  await appendSheetRows('Activities', [newActivity]);
  return newActivity;
});