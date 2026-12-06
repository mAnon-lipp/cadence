import { GoogleGenAI } from '@google/genai';

export default defineEventHandler(async () => {
  const config = useRuntimeConfig();

  if (!config.geminiApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'GEMINI_API_KEY manquante.',
    });
  }

  const { exercises } = await fetchSheetData();

  const unenriched = (exercises || [])
    .filter((e: any) => !Array.isArray(e.steps) || e.steps.length === 0)
    .slice(0, 3);

  if (!unenriched.length) {
    return { updated: 0, remaining: 0 };
  }

  const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });

  const prompt = `Tu es un kinésithérapeute spécialisé dans la protection du dos et la souplesse.
Pour chaque exercice ci-dessous, réponds UNIQUEMENT avec un objet JSON valide au format exact suivant :
{
  "items": [
    {
      "id": "id_exact_de_lexercice",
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
${JSON.stringify(unenriched.map((e: any) => ({ id: String(e.id), name: e.name, cue: e.cue })))}`;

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
    if (item.id && Array.isArray(item.steps) && item.steps.length > 0) {
      await updateSheetRow('Exercises', String(item.id), {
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