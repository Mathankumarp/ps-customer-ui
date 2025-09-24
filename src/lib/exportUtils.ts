import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { toast } from 'sonner';

export const exportToPDF = async (elementId: string, fileName: string = 'export.pdf') => {
  try {
    toast.loading('Generating PDF...');
    
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error('Element not found');
    }

    // Create canvas from element
    const canvas = await html2canvas(element, {
      scale: 1.5,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      height: element.scrollHeight,
      width: element.scrollWidth,
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    const imgWidth = 297; // A4 landscape width in mm
    const pageHeight = 210; // A4 landscape height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    // Add first page
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    // Add additional pages if needed
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    // Save the PDF
    pdf.save(fileName);
    
    toast.dismiss();
    toast.success('PDF exported successfully!');
  } catch (error) {
    console.error('Error exporting PDF:', error);
    toast.dismiss();
    toast.error('Failed to export PDF. Please try again.');
  }
};

export const exportToCSV = (data: any[], fileName: string = 'export.csv') => {
  try {
    if (!data || data.length === 0) {
      toast.error('No data available to export');
      return;
    }

    // Get headers from the first object
    const headers = Object.keys(data[0]);
    
    // Create CSV content
    const csvContent = [
      headers.join(','), // Header row
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          // Handle values that might contain commas
          return typeof value === 'string' && value.includes(',') 
            ? `"${value}"` 
            : value;
        }).join(',')
      )
    ].join('\n');

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', fileName);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('CSV exported successfully!');
    }
  } catch (error) {
    console.error('Error exporting CSV:', error);
    toast.error('Failed to export CSV. Please try again.');
  }
};

export const exportToExcel = async (data: any[], fileName: string = 'export.xlsx') => {
  try {
    // For Excel export, we'll use CSV format as a fallback
    // In a real application, you might want to use a library like xlsx
    exportToCSV(data, fileName.replace('.xlsx', '.csv'));
  } catch (error) {
    console.error('Error exporting Excel:', error);
    toast.error('Failed to export Excel. Please try again.');
  }
};