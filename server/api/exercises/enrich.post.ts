import { GoogleGenAI } from '@google/genai';

export default defineEventHandler(async () => {
  try {
    const config = useRuntimeConfig();

    if (!config.googleSheetUrl || !config.geminiApiKey) {
      throw createError({
        statusCode: 500,
        statusMessage: 'Variables GOOGLE_SHEET_URL ou GEMINI_API_KEY manquantes sur Vercel.',
      });
    }

    const sheetData = await fetchSheetData();
    const exercises = sheetData?.exercises || [];

    const unenriched = exercises
      .filter((e: any) => !Array.isArray(e.steps) || e.steps.length === 0)
      .slice(0, 4);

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
        "Installation détaillée en 1 à 2 phrases : décris concrètement la position de départ, l'orientation du corps, le placement des pieds, genoux, mains et bassin, ainsi que les appuis utiles. Donne des repères précis d'alignement (par exemple genou au-dessus de la cheville) et précise le côté si nécessaire.",
        "Déroulement détaillé en 1 à 2 phrases : décris le mouvement lent, son amplitude et la coordination avec l'inspiration ou l'expiration.",
        "Sécurité en 1 à 2 phrases : indique comment protéger le dos, les compensations à éviter et comment adapter ou stabiliser la posture."
      ]
    }
  ]
}

Chaque étape doit être une consigne directement compréhensible et assez détaillée pour être suivie sans démonstration. Écris des phrases complètes et concrètes, pas des intitulés ou des fragments courts. L'installation doit être la plus précise : indique où placer chaque partie du corps et comment prendre ses appuis, sans laisser de position importante implicite. Pour un exercice à faire des deux côtés, indique clairement le côté de départ et comment changer de côté. N'invente pas de détails que le nom ou la description de l'exercice ne permettent pas de déterminer.

Exercices :
${JSON.stringify(indexedList)}`;

    const res = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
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
        await updateSheetRow('Exercises', String(target.id), {
          cue: item.cue || target.cue,
          steps: item.steps,
        });
        updatedCount++;
      }
    }

    const remaining = Math.max(
      0,
      exercises.filter((e: any) => !Array.isArray(e.steps) || e.steps.length === 0).length -
        updatedCount
    );

    return { updated: updatedCount, remaining };
  } catch (err: any) {
    throw createError({
      statusCode: err?.statusCode || 500,
      statusMessage: err?.statusMessage || err?.message || 'Erreur inconnue dans enrich',
    });
  }
});