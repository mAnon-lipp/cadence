export default defineEventHandler(async () => {
  const { activities } = await fetchSheetData();
  return (activities || []).reverse();
});