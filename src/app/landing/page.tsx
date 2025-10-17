import React from 'react';
import Link from 'next/link';

export default function Landing() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#0b1220] to-[#0b0b0b] text-white">
      <div className="max-w-4xl mx-auto p-12">
        <h1 className="text-4xl font-bold mb-4">LiveCode</h1>
        <p className="text-lg text-gray-300 mb-6">A lightweight collaborative editor UI inspired by VS Code. Edit, run, and share code with live sessions.</p>
        <div className="flex gap-4">
          <Link href="/" className="px-4 py-2 bg-blue-600 rounded">Open Editor</Link>
          <Link href="/landing" className="px-4 py-2 border border-gray-600 rounded text-gray-300">Learn more</Link>
        </div>
        <div className="mt-8 bg-[#0b0b0b] rounded p-4 text-sm text-gray-300">
          <h3 className="font-semibold mb-2">Features</h3>
          <ul className="list-disc ml-5 space-y-1">
            <li>VS Code-like layout</li>
            <li>Collaborative editing with socket sessions</li>
            <li>Monaco editor integration</li>
            <li>Built with Next.js + Tailwind</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
