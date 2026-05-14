import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { FileText, Upload, X, CheckCircle } from "lucide-react";

export default function UploadSection({ file, onFileChange }) {
  const onDrop = useCallback(
    (accepted) => {
      if (accepted.length > 0) onFileChange(accepted[0]);
    },
    [onFileChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"], "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-slate-300 tracking-wide uppercase">
        Upload Resume
      </label>

      <div
        {...getRootProps()}
        className={`glass border-2 border-dashed border-indigo-500/30 rounded-xl p-8 cursor-pointer text-center transition-all duration-200 ${
          isDragActive ? "dropzone-active" : "hover:border-indigo-500/60 hover:bg-indigo-500/5"
        }`}
      >
        <input {...getInputProps()} id="resume-file-input" />

        {file ? (
          <div className="flex flex-col items-center gap-3">
            <CheckCircle className="w-10 h-10 text-emerald-400" />
            <p className="text-emerald-400 font-semibold">{file.name}</p>
            <p className="text-slate-400 text-sm">{(file.size / 1024).toFixed(1)} KB</p>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onFileChange(null); }}
              className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 mt-1 transition-colors"
            >
              <X className="w-3 h-3" /> Remove
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/30">
              {isDragActive ? (
                <Upload className="w-7 h-7 text-indigo-400 animate-bounce" />
              ) : (
                <FileText className="w-7 h-7 text-indigo-400" />
              )}
            </div>
            <div>
              <p className="text-slate-200 font-medium">
                {isDragActive ? "Drop your resume here" : "Drag & drop your resume"}
              </p>
              <p className="text-slate-500 text-sm mt-1">
                or <span className="text-indigo-400 underline cursor-pointer">browse files</span>
              </p>
            </div>
            <p className="text-slate-600 text-xs">PDF or DOCX · Max 10 MB</p>
          </div>
        )}
      </div>
    </div>
  );
}
