import { useCallback, useRef, useState } from 'react';
import { FileUp } from 'lucide-react';

interface DropZoneProps {
  onFiles: (files: File[]) => void;
}

const ACCEPTED = '.json,.xml,.csv,.html';

export default function DropZone({ onFiles }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (list: FileList | null) => {
      const files = Array.from(list ?? []);
      if (files.length) onFiles(files);
    },
    [onFiles],
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors duration-200 ${
        dragging
          ? 'border-amber-500 bg-amber-500/10'
          : 'border-slate-700 bg-slate-800/40 hover:border-slate-500'
      }`}
    >
      <FileUp className="h-8 w-8 text-amber-500" aria-hidden="true" />
      <p className="mt-3 text-sm font-medium text-slate-200">
        Arrastra tus estados de cuenta aquí
      </p>
      <p className="mt-1 text-xs text-slate-400">JSON, XML, CSV o HTML</p>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED}
        className="sr-only"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-4 h-10 cursor-pointer rounded-lg border border-slate-600 bg-slate-800 px-4 text-sm font-medium text-slate-200 transition-colors duration-200 hover:border-slate-500 hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
      >
        Seleccionar archivos
      </button>
    </div>
  );
}
