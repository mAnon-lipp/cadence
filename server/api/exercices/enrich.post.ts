import { GoogleGenAI, Type } from '@google/genai';

export default defineEventHandler(async () => {
  const config = useRuntimeConfig();
  const { exercises } = await fetchSheetData();

  const unenriched = (exercises || [])
    .filter((e: any) => !Array.isArray(e.steps) || e.steps.length === 0)
    .slice(0, 4);

  if (!unenriched.length) {
    return { updated: 0, remaining: 0 };
  }

  const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });

  const prompt = `Tu es un kinésithérapeute spécialisé dans les douleurs lombaires et la souplesse.
Pour chaque exercice de la liste suivante, rédige en français :
1. "cue" : un mémo ultra-court (1 phrase max) à lire en plein mouvement.
2. "steps" : un tableau de EXACTEMENT 3 consignes précises :
   - Étape 1 (Installation) : position exacte des mains, pieds, genoux et placement du bassin.
   - Étape 2 (Mouvement & souffle) : comment bouger lentement et quand inspirer/expirer.
   - Étape 3 (Sécurité dos) : le repère précis pour ne pas arrondir ni cambrer excessivement les lombaires.

Exercices à détailler :
${JSON.stringify(unenriched.map((e: any) => ({ id: e.id, name: e.name, cue: e.cue })))}`;

  const res = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                cue: { type: Type.STRING },
                steps: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['id', 'cue', 'steps'],
            },
          },
        },
        required: ['items'],
      },
    },
  });

  const parsed = JSON.parse(res.text || '{"items":[]}');
  let updatedCount = 0;

  for (const item of parsed.items || []) {
    if (Array.isArray(item.steps) && item.steps.length > 0) {
      await updateSheetRow('Exercises', item.id, {
        cue: item.cue,
        steps: item.steps,
      });
      updatedCount++;
    }
  }

  const remaining = Math.max(
    0,
    (exercises || []).filter((e: any) => !Array.isArray(e.steps) || e.steps.length === 0).length -
      updatedCount
  );

  return { updated: updatedCount, remaining };
});