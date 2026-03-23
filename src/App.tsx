/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  Table as TableIcon, 
  Database as DatabaseIcon, 
  Settings, 
  FileText, 
  Save, 
  Trash2, 
  ChevronRight,
  ChevronDown,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SavedRow {
  id: number;
  file_name: string;
  row_index: number;
  data: string[];
  created_at: string;
}

export default function App() {
  const [fileContent, setFileContent] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [delimiterType, setDelimiterType] = useState<'spaces' | 'fixed' | 'none'>('spaces');
  const [spaceCount, setSpaceCount] = useState<number>(2);
  const [fixedWidths, setFixedWidths] = useState<string>('10, 20, 30');
  const [parsedData, setParsedData] = useState<string[][]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (fileContent) {
      parsePRN();
    }
  }, [fileContent, delimiterType, spaceCount, fixedWidths]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setFileContent(event.target?.result as string);
    };
    reader.readAsText(file);
  };

  const parsePRN = () => {
    const lines = fileContent.split(/\r?\n/).filter(line => line.trim().length > 0);
    let result: string[][] = [];

    if (delimiterType === 'spaces') {
      // Split by N or more spaces
      const regex = new RegExp(`\\s{${spaceCount},}`);
      result = lines.map(line => line.split(regex).map(cell => cell.trim()));
    } else if (delimiterType === 'fixed') {
      // Fixed width parsing
      const widths = fixedWidths.split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));
      result = lines.map(line => {
        let row: string[] = [];
        let currentPos = 0;
        widths.forEach(width => {
          row.push(line.substring(currentPos, currentPos + width).trim());
          currentPos += width;
        });
        // Add remainder of line if any
        if (currentPos < line.length) {
          row.push(line.substring(currentPos).trim());
        }
        return row;
      });
    } else {
      // No delimiter - Full line
      result = lines.map(line => [line.trim()]);
    }
    setParsedData(result);
  };

  const downloadCSV = () => {
    if (parsedData.length === 0) return;
    const csvContent = parsedData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${fileName.replace('.prn', '')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-sans">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-2 rounded-lg">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-800">PRN Viewer</span>
            </div>
            <div className="flex gap-4">
              <div className="px-4 py-2 text-sm font-medium rounded-lg bg-indigo-50 text-indigo-700">
                <div className="flex items-center gap-2">
                  <TableIcon className="w-4 h-4" />
                  Viewer Mode
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Main Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-indigo-600" />
                  Configuration
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">File Upload</label>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-indigo-400 hover:bg-indigo-50/30 transition-all cursor-pointer group"
                    >
                      <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2 group-hover:text-indigo-500 transition-colors" />
                      <p className="text-sm text-slate-600">
                        {fileName ? <span className="font-semibold text-indigo-600">{fileName}</span> : "Click to select .prn file"}
                      </p>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileUpload} 
                        className="hidden" 
                        accept=".prn,.txt"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <label className="block text-sm font-medium text-slate-700 mb-2">Delimiter Strategy</label>
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                      <button 
                        onClick={() => setDelimiterType('spaces')}
                        className={cn(
                          "flex-1 py-1.5 text-[10px] font-semibold rounded-md transition-all",
                          delimiterType === 'spaces' ? "bg-white shadow-sm text-indigo-600" : "text-slate-500"
                        )}
                      >
                        Spaces
                      </button>
                      <button 
                        onClick={() => setDelimiterType('fixed')}
                        className={cn(
                          "flex-1 py-1.5 text-[10px] font-semibold rounded-md transition-all",
                          delimiterType === 'fixed' ? "bg-white shadow-sm text-indigo-600" : "text-slate-500"
                        )}
                      >
                        Fixed
                      </button>
                      <button 
                        onClick={() => setDelimiterType('none')}
                        className={cn(
                          "flex-1 py-1.5 text-[10px] font-semibold rounded-md transition-all",
                          delimiterType === 'none' ? "bg-white shadow-sm text-indigo-600" : "text-slate-500"
                        )}
                      >
                        None
                      </button>
                    </div>
                  </div>

                  {delimiterType === 'spaces' ? (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Min. Spaces</label>
                      <input 
                        type="number" 
                        value={spaceCount} 
                        onChange={(e) => setSpaceCount(parseInt(e.target.value) || 1)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        min="1"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">Splits columns when N or more spaces are found.</p>
                    </div>
                  ) : delimiterType === 'fixed' ? (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Column Widths</label>
                      <input 
                        type="text" 
                        value={fixedWidths} 
                        onChange={(e) => setFixedWidths(e.target.value)}
                        placeholder="e.g. 10, 20, 15"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">Comma-separated character counts for each column.</p>
                    </div>
                  ) : (
                    <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                      <p className="text-xs text-indigo-700 leading-relaxed">
                        <strong>Full Line Mode:</strong> Each line will be treated as a single column. No splitting will occur.
                      </p>
                    </div>
                  )}

                  <button 
                    onClick={downloadCSV}
                    disabled={parsedData.length === 0}
                    className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-200"
                  >
                    <Save className="w-4 h-4" />
                    Export as CSV
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full min-h-[500px]">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                    <TableIcon className="w-4 h-4 text-indigo-600" />
                    Preview Table
                  </h3>
                  <span className="text-xs text-slate-500">{parsedData.length} rows detected</span>
                </div>
                
                <div className="flex-1 overflow-auto">
                  {parsedData.length > 0 ? (
                    <div className="flex flex-col h-full">
                      <div className="p-4 bg-slate-900 text-slate-300 font-mono text-[10px] overflow-x-auto border-b border-slate-800">
                        <div className="mb-2 text-indigo-400 font-bold flex items-center gap-2">
                          <ChevronRight className="w-3 h-3" />
                          Character Ruler & Raw Preview (First 5 lines)
                        </div>
                        <div className="relative">
                          {/* Ruler */}
                          <div className="flex border-b border-slate-700 pb-1 mb-1 select-none">
                            {Array.from({ length: 10 }).map((_, i) => (
                              <div key={i} className="w-[80px] shrink-0 border-l border-slate-700 pl-1">
                                {i * 10}
                              </div>
                            ))}
                          </div>
                          {/* Raw Lines with split markers */}
                          <div className="space-y-1">
                            {fileContent.split(/\r?\n/).slice(0, 5).map((line, i) => {
                              const regex = new RegExp(`\\s{${spaceCount},}`, 'g');
                              const parts = [];
                              let lastIndex = 0;
                              let match;
                              
                              if (delimiterType === 'spaces') {
                                while ((match = regex.exec(line)) !== null) {
                                  parts.push(<span key={`text-${match.index}`}>{line.substring(lastIndex, match.index)}</span>);
                                  parts.push(<span key={`split-${match.index}`} className="bg-indigo-500/30 border-x border-indigo-400/50 text-transparent select-none">{match[0]}</span>);
                                  lastIndex = regex.lastIndex;
                                }
                                parts.push(<span key="last">{line.substring(lastIndex)}</span>);
                              } else if (delimiterType === 'fixed') {
                                const widths = fixedWidths.split(',').map(w => parseInt(w.trim())).filter(w => !isNaN(w));
                                let currentPos = 0;
                                widths.forEach((width, idx) => {
                                  parts.push(<span key={`fixed-${idx}`} className="border-r border-indigo-400/30">{line.substring(currentPos, currentPos + width)}</span>);
                                  currentPos += width;
                                });
                                parts.push(<span key="remainder">{line.substring(currentPos)}</span>);
                              } else {
                                parts.push(<span key="full">{line}</span>);
                              }

                              return (
                                <div key={i} className="whitespace-pre relative group h-4 flex items-center">
                                  {parts}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex-1 overflow-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                              {parsedData[0].map((_, i) => (
                                <th key={i} className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-r border-slate-100 last:border-0">
                                  Col {i + 1}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {parsedData.map((row, rowIndex) => (
                              <tr key={rowIndex} className="border-b border-slate-50 hover:bg-indigo-50/30 transition-colors">
                                {row.map((cell, cellIndex) => (
                                  <td key={cellIndex} className="px-4 py-3 text-sm text-slate-600 border-r border-slate-50 last:border-0 whitespace-nowrap">
                                    {cell || <span className="text-slate-300 italic">empty</span>}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 p-12">
                      <TableIcon className="w-12 h-12 mb-4 opacity-20" />
                      <p className="text-sm">Upload a file to see the parsed table preview</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
