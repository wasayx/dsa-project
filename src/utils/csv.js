export function exportCSV(filename, rows, columns) {
  const header = columns.map((c) => `"${String(c.label).replace(/"/g, '""')}"`).join(',');
  const body = rows.map((row) => columns.map((c) => {
    const val = typeof c.value === 'function' ? c.value(row) : row[c.value];
    return `"${String(val ?? '').replace(/"/g, '""')}"`;
  }).join(','));
  const csv = [header, ...body].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
