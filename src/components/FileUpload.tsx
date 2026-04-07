import React, { useCallback } from 'react';
import Papa from 'papaparse';
import { Upload, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { MeeshoOrder } from '../types';
import { cn } from '../lib/utils';

interface FileUploadProps {
  onDataLoaded: (data: MeeshoOrder[]) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const [isDragging, setIsDragging] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const processFile = (file: File) => {
    if (!file.name.endsWith('.csv') && !file.name.endsWith('.txt')) {
      setError('Please upload a CSV or text file.');
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const mappedData: MeeshoOrder[] = results.data.map((row: any) => ({
          reasonForCreditEntry: row["Reason for Credit Entry"] || "",
          subOrderNo: row["Sub Order No"] || "",
          catalogId: row["Catalog ID"] || "",
          orderDate: row["Order Date"] || "",
          orderSource: row["Order source"] || "",
          customerState: row["Customer State"] || "",
          productName: row["Product Name"] || "",
          sku: row["SKU"] || "",
          size: row["Size"] || "",
          quantity: parseInt(row["Quantity"]) || 0,
          supplierListedPrice: parseFloat(row["Supplier Listed Price (Incl. GST + Commission)"]) || 0,
          supplierDiscountedPrice: parseFloat(row["Supplier Discounted Price (Incl GST and Commision)"]) || 0,
          packetId: row["Packet Id"] || "",
        }));

        if (mappedData.length === 0) {
          setError('No valid data found in the file.');
        } else {
          onDataLoaded(mappedData);
          setError(null);
        }
      },
      error: (err) => {
        setError(`Error parsing file: ${err.message}`);
      }
    });
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-8">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative group cursor-pointer border-2 border-dashed rounded-lg p-12 transition-all duration-300 flex flex-col items-center justify-center gap-4",
          isDragging ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:border-indigo-400 hover:bg-slate-50"
        )}
      >
        <input
          type="file"
          accept=".csv,.txt"
          onChange={onFileChange}
          className="absolute inset-0 opacity-0 cursor-pointer"
        />
        
        <div className="w-16 h-16 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform duration-300">
          <Upload size={32} />
        </div>
        
        <div className="text-center">
          <h3 className="text-xl font-semibold text-slate-900">Upload Meesho Order Sheet</h3>
          <p className="text-slate-500 mt-1">Drag and drop your CSV file here, or click to browse</p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-100 px-3 py-1 rounded-sm mt-4">
          <FileSpreadsheet size={14} />
          <span>Supports .csv and .txt exports</span>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-600 animate-in fade-in slide-in-from-top-2">
          <AlertCircle size={20} className="shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-4 rounded-xl bg-white border border-slate-100 shadow-sm">
          <div className="text-indigo-600 font-medium mb-1">SKU Analytics</div>
          <p className="text-xs text-slate-500">Deep dive into your best performing products</p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-100 shadow-sm">
          <div className="text-emerald-600 font-medium mb-1">Order Tracking</div>
          <p className="text-xs text-slate-500">Monitor status from Shipped to Cancelled</p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-100 shadow-sm">
          <div className="text-amber-600 font-medium mb-1">Revenue Insights</div>
          <p className="text-xs text-slate-500">Track your gross and discounted earnings</p>
        </div>
      </div>
    </div>
  );
};
