import React, { useState } from 'react';

export default function SettingsPanel() {
  const [autoSave, setAutoSave] = useState(true);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  return (
    <div>
      <h3 className="text-sm font-medium mb-2">Settings</h3>
      <div className="text-sm space-y-2">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={autoSave} onChange={(e) => setAutoSave(e.target.checked)} />
          <span className="text-gray-200">Auto Save</span>
        </label>
        <div>
          <div className="text-gray-200 text-sm mb-1">Theme</div>
          <select value={theme} onChange={(e) => setTheme(e.target.value as any)} className="bg-[#0b0b0b] text-gray-200 p-1 rounded">
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </div>
      </div>
    </div>
  );
}
