import React, { useState } from 'react';

export default function RunPanel() {
  const [logs, setLogs] = useState<string[]>(['Server started', 'Client connected']);

  return (
    <div>
      <h3 className="text-sm font-medium mb-2">Run & Debug</h3>
      <div className="text-sm text-gray-200 bg-[#0b0b0b] p-2 rounded h-40 overflow-auto">
        {logs.map((l, i) => <div key={i} className="py-0.5">{l}</div>)}
      </div>
      <button className="mt-2 px-2 py-1 bg-blue-600 rounded text-sm" onClick={() => setLogs(l => [...l, 'Ran task at ' + new Date().toLocaleTimeString()])}>Run Task</button>
    </div>
  );
}
