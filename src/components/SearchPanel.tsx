import React, { useMemo, useState } from 'react';

const searchable = [
  'console.log("Hello LiveCode")',
  'export default function Home()',
  'MonacoEditor',
  'socket.io',
  'JoinSession',
];

export default function SearchPanel() {
  const [q, setQ] = useState('');
  const results = useMemo(() => {
    if (!q) return [];
    return searchable.filter((s) => s.toLowerCase().includes(q.toLowerCase()));
  }, [q]);

  return (
    <div>
      <h3 className="text-sm font-medium mb-2">Search</h3>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search in workspace"
        className="w-full px-2 py-1 rounded bg-[#0f0f0f] text-sm text-gray-200"
      />
      <div className="mt-2 text-sm">
        {results.length === 0 ? <div className="text-gray-500">No results</div> : (
          <ul className="space-y-1 text-gray-200">
            {results.map((r) => <li key={r} className="px-1">{r}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}
