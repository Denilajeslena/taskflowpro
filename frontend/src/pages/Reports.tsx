import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Download, FileText, FileSpreadsheet } from 'lucide-react';
import { useProjects } from '../lib/hooks/useProjects';
import api from '../lib/api';
import toast from 'react-hot-toast';

const Reports = () => {
  const { data: projects, isLoading } = useProjects();
  const [selectedProject, setSelectedProject] = useState('');
  const [reportType, setReportType] = useState('project');
  const [generating, setGenerating] = useState(false);

  const generateCSV = async () => {
    if (!selectedProject) return toast.error("Please select a project.");
    setGenerating(true);
    try {
      // In a real app we might have a dedicated CSV export endpoint
      // For this demo, we'll fetch project tasks and build it client side.
      const { data: tasks } = await api.get(`/tasks/project/${selectedProject}`);
      
      const headers = ['Title', 'Status', 'Priority', 'Estimated Hours', 'Due Date'];
      const csvRows = [
        headers.join(','),
        ...tasks.map((t: any) => [
          `"${t.title.replace(/"/g, '""')}"`,
          t.status,
          t.priority,
          t.estimatedHours || 0,
          t.dueDate ? t.dueDate.split('T')[0] : 'N/A'
        ].join(','))
      ];
      
      const csvContent = csvRows.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('hidden', '');
      a.setAttribute('href', url);
      a.setAttribute('download', `report-${selectedProject}.csv`);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success("CSV Downloaded!");
    } catch (err) {
      toast.error("Failed to generate CSV.");
    } finally {
      setGenerating(false);
    }
  };

  const generatePDF = async () => {
    if (!selectedProject) return toast.error("Please select a project.");
    setGenerating(true);
    try {
      const { data: tasks } = await api.get(`/tasks/project/${selectedProject}`);
      
      // Dynamic import to avoid SSR issues if ever migrated, and keep bundle light
      const { default: jsPDF } = await import('jspdf');
      const autoTable = (await import('jspdf-autotable')).default;

      const doc = new jsPDF();
      
      doc.setFontSize(20);
      doc.text("Project Report", 14, 22);
      
      doc.setFontSize(12);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 32);

      const tableData = tasks.map((t: any) => [
        t.title,
        t.status,
        t.priority,
        t.estimatedHours || 0
      ]);

      autoTable(doc, {
        startY: 40,
        head: [['Task Title', 'Status', 'Priority', 'Est. Hours']],
        body: tableData,
      });

      doc.save(`report-${selectedProject}.pdf`);
      toast.success("PDF Downloaded!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF.");
    } finally {
      setGenerating(false);
    }
  };

  if (isLoading) return <div className="p-10 font-bold text-center animate-pulse">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto w-full pb-10">
      <div className="flex justify-between items-end mb-8 border-b-2 border-border pb-6">
        <div>
          <h1 className="text-5xl font-display uppercase tracking-tighter mb-2">Reports</h1>
          <p className="text-muted-foreground uppercase tracking-widest font-bold text-sm">Export project data</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Generate Report</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1 block">Project</label>
              <select 
                value={selectedProject} 
                onChange={(e) => setSelectedProject(e.target.value)}
                className="w-full bg-background border-2 border-border p-2 focus:border-primary outline-none font-medium"
              >
                <option value="">Select a Project...</option>
                {projects?.map((p: any) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1 block">Report Type</label>
              <select 
                value={reportType} 
                onChange={(e) => setReportType(e.target.value)}
                className="w-full bg-background border-2 border-border p-2 focus:border-primary outline-none font-medium"
              >
                <option value="project">Full Project Report</option>
                <option value="sprint">Sprint Progress</option>
                <option value="workload">Team Workload</option>
              </select>
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t-2 border-border">
            <Button onClick={generatePDF} disabled={generating || !selectedProject} className="gap-2 bg-red-600 hover:bg-red-700 text-white">
              <FileText size={18} /> Export as PDF
            </Button>
            <Button onClick={generateCSV} disabled={generating || !selectedProject} className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
              <FileSpreadsheet size={18} /> Export as CSV
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;
