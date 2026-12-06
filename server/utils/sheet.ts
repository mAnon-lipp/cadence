export async function fetchSheetData() {
  const config = useRuntimeConfig();
  const res = await fetch(`${config.googleSheetUrl}?token=${encodeURIComponent(config.googleSheetToken)}`, {
    method: 'GET',
    redirect: 'follow',
  });
  return (await res.json()) as { exercises: any[]; activities: any[] };
}

export async function appendSheetRows(sheet: 'Exercises' | 'Activities', items: any[]) {
  const config = useRuntimeConfig();
  const res = await fetch(config.googleSheetUrl, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      token: config.googleSheetToken,
      action: 'append',
      sheet,
      items,
    }),
  });
  return await res.json();
}

export async function updateSheetRow(
  sheet: 'Exercises' | 'Activities',
  id: string,
  data: Record<string, any>
) {
  const config = useRuntimeConfig();
  const res = await fetch(config.googleSheetUrl, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      token: config.googleSheetToken,
      action: 'update',
      sheet,
      id,
      data,
    }),
  });
  return await res.json();
}