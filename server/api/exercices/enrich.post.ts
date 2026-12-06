import { GoogleGenAI } from '@google/genai';

export default defineEventHandler(async () => {
  const config = useRuntimeConfig();
  const { exercises } = await fetchSheetData();

  const unenriched = (exercises || [])
    .filter((e: any) => !Array.isArray(e.steps) || e.steps.length === 0)
    .slice(0, 3);

  if (!unenriched.length) {
    return { updated: 0, remaining: 0 };
  }

  const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });

  const indexedList = unenriched.map((e: any, idx: number) => ({
    index: idx,
    name: e.name,
    cue: e.cue,
  }));

  const prompt = `Tu es un kinésithérapeute spécialisé dans la protection du dos et la souplesse.
Pour chaque exercice ci-dessous, réponds UNIQUEMENT avec un JSON valide de cette forme :
{
  "items": [
    {
      "index": 0,
      "cue": "Mémo ultra-court (1 phrase max)",
      "steps": [
        "1. Installation précise (mains, pieds, bassin)",
        "2. Mouvement lent et respiration (quand inspirer/expirer)",
        "3. Sécurité dos (comment protéger les lombaires)"
      ]
    }
  ]
}

Exercices :
${JSON.stringify(indexedList)}`;

  const res = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
    },
  });

  const cleanText = (res.text || '{"items":[]}').replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(cleanText);

  let updatedCount = 0;
  for (const item of parsed.items || []) {
    const target = unenriched[Number(item.index)];
    if (target && Array.isArray(item.steps) && item.steps.length > 0) {
      const sheetRes: any = await updateSheetRow('Exercises', String(target.id), {
        cue: item.cue || target.cue,
        steps: item.steps,
      });
      if (sheetRes?.matched > 0) {
        updatedCount++;
      }
    }
  }

  const remaining = Math.max(
    0,
    (exercises || []).filter((e: any) => !Array.isArray(e.steps) || e.steps.length === 0).length -
      updatedCount
  );

  return { updated: updatedCount, remaining };
});