export function downloadCSV(arg1: any, arg2: any) {
  let data: any[] = [];
  let filename = 'export.csv';

  if (typeof arg1 === 'string') {
    filename = arg1;
    data = arg2;
  } else {
    data = arg1;
    filename = arg2;
  }

  exportToCsv(data, filename);
}

export function exportToCsv(data: any[], filename: string) {
  if (!data || !data.length) return;
  
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(obj => 
    Object.values(obj).map(val => 
      typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val
    ).join(',')
  );
  
  const csvContent = [headers, ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
