export async function fetchSheetData() {
  const config = useRuntimeConfig();
  return await $fetch<{ exercises: any[]; activities: any[] }>(config.googleSheetUrl, {
    query: { token: config.googleSheetToken },
  });
}

export async function appendSheetRows(sheet: 'Exercises' | 'Activities', items: any[]) {
  const config = useRuntimeConfig();
  return await $fetch(config.googleSheetUrl, {
    method: 'POST',
    body: {
      token: config.googleSheetToken,
      action: 'append',
      sheet,
      items,
    },
  });
}

export async function updateSheetRow(
  sheet: 'Exercises' | 'Activities',
  id: string,
  data: Record<string, any>
) {
  const config = useRuntimeConfig();
  return await $fetch(config.googleSheetUrl, {
    method: 'POST',
    body: {
      token: config.googleSheetToken,
      action: 'update',
      sheet,
      id,
      data,
    },
  });
}