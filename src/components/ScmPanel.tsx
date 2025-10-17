import React from 'react';

export default function ScmPanel() {
  const status = [
    { file: 'src/app/page.tsx', status: 'modified' },
    { file: 'src/components/MonacoEditor.tsx', status: 'staged' },
  ];

  return (
    <div>
      <h3 className="text-sm font-medium mb-2">Source Control</h3>
      <ul className="text-sm">
        {status.map((s) => (
          <li key={s.file} className="flex items-center justify-between px-1 py-0.5">
            <span className="text-gray-200">{s.file}</span>
            <span className={`text-xs ${s.status === 'modified' ? 'text-yellow-400' : 'text-green-400'}`}>{s.status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
