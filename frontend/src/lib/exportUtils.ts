import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const exportTasksToPDF = (tasks: any[], projectName: string) => {
  const doc = new jsPDF();
  
  doc.setFontSize(20);
  doc.text(`${projectName} - Task Report`, 14, 22);
  
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);

  const tableColumn = ["Title", "Status", "Priority", "Progress", "Due Date"];
  const tableRows = tasks.map(task => [
    task.title,
    task.status,
    task.priority,
    `${task.progress || 0}%`,
    task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'
  ]);

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 40,
    theme: 'grid',
    headStyles: { fillColor: [239, 68, 68] } // primary red
  });

  doc.save(`${projectName}_Report.pdf`);
};

export const exportTasksToCSV = (tasks: any[], projectName: string) => {
  const headers = ['Title', 'Status', 'Priority', 'Progress', 'Due Date'];
  const rows = tasks.map(task => [
    `"${task.title.replace(/"/g, '""')}"`,
    task.status,
    task.priority,
    task.progress || 0,
    task.dueDate ? new Date(task.dueDate).toLocaleDateString() : ''
  ]);

  const csvContent = "data:text/csv;charset=utf-8," 
    + headers.join(",") + "\n" 
    + rows.map(e => e.join(",")).join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${projectName}_Export.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
