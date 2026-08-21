import React, { useRef, useState } from "react";
import { Upload, File, X } from "lucide-react";

interface FileDropzoneProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  label?: string;
  sublabel?: string;
  currentFile?: File | null;
  onClear?: () => void;
  className?: string;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  onFileSelect,
  accept,
  label = "Click or drag & drop file here",
  sublabel = "Supports standard developer formats",
  currentFile,
  onClear,
  className = "",
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className={`w-full ${className}`}>
      {currentFile ? (
        <div className="flex items-center justify-between p-3 bg-neutral-100 dark:bg-neutral-800/80 rounded-xl border border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg">
              <File className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200 truncate">
                {currentFile.name}
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {(currentFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>
          {onClear && (
            <button
              onClick={onClear}
              aria-label="Remove selected file"
              className="p-1.5 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-lg text-neutral-500 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`cursor-pointer flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl transition-all duration-150 text-center ${
            isDragOver
              ? "border-blue-500 bg-blue-500/10"
              : "border-neutral-300 dark:border-neutral-700 bg-neutral-50 hover:bg-neutral-100 dark:bg-neutral-900/50 dark:hover:bg-neutral-800/50"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            onChange={handleChange}
            className="hidden"
          />
          <div className="p-3 bg-neutral-200/60 dark:bg-neutral-800 rounded-full mb-3 text-neutral-600 dark:text-neutral-300">
            <Upload className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
            {label}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            {sublabel}
          </p>
        </div>
      )}
    </div>
  );
};
