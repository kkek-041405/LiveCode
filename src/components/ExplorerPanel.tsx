import React from 'react';

const files = [
  'src/app/page.tsx',
  'src/components/MonacoEditor.tsx',
  'src/lib/firebase.ts',
  'README.md',
  'package.json',
];

export default function ExplorerPanel({ onOpen }: { onOpen?: (path: string) => void }) {
  return (
    <div>
      <h3 className="text-sm font-medium mb-2">Explorer</h3>
      <ul className="text-sm space-y-1">
        {files.map((f) => (
          <li key={f}>
            <button
              className="text-left w-full hover:bg-gray-800 px-2 py-1 rounded text-gray-200"
              onClick={() => onOpen?.(f)}
            >
              {f}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
