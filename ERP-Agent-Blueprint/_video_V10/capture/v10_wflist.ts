// shared: show only the Video 10 Stocky workflows in the n8n workflow list (no side effects on import)
export const V10 = ['Stocky – Chat', 'Stocky – Daily Reorder Check', 'Stocky – Supplier Risk Check', 'Stocky – Monday Report', 'Stocky – Error Alerts'];
/** names = exact workflow names to keep visible; every other card (and its wrapper) is hidden. */
export const onlyV10 = (names: string[]) => document.querySelectorAll('[data-test-id="resources-list-item-workflow"]').forEach((c) => {
  const t = (c.querySelector('[data-test-id="workflow-card-name"]')?.textContent || '').trim();
  const box = (c.closest('[data-test-id="draggable"]') || c) as HTMLElement;
  box.style.setProperty('display', names.includes(t) ? '' : 'none', 'important');
});
export const cardSel = (name: string) => `js:[...document.querySelectorAll('[data-test-id="resources-list-item-workflow"]')].find(c => (c.querySelector('[data-test-id="workflow-card-name"]')?.textContent || '').trim() === ${JSON.stringify(name)})`;
