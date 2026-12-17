// Bring the start of an opened note into view if it would fall below the fold.
for (const note of document.querySelectorAll('#perspective details')) {
  note.addEventListener('toggle', () => {
    if (!note.open) return;
    const bounds = note.getBoundingClientRect();
    if (bounds.bottom <= window.innerHeight - 16 || bounds.top < 24) return;
    const delta = Math.min(bounds.top - 24, bounds.bottom - window.innerHeight + 16);
    window.scrollBy({ top: delta, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
}
