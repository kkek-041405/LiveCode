"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import React, { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import JoinSession from "../components/JoinSession";
import ExplorerPanel from "../components/ExplorerPanel";
import SearchPanel from "../components/SearchPanel";
import ScmPanel from "../components/ScmPanel";
import RunPanel from "../components/RunPanel";
import SettingsPanel from "../components/SettingsPanel";

const MonacoEditor = dynamic(() => import("../components/MonacoEditor"), { ssr: false });

export default function Home() {
  const [value, setValue] = useState<string>("console.log('Hello LiveCode')");
  const socketRef = useRef<any>(null);
  const lastLocalRef = useRef<number>(0);
  const [room, setRoom] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  // UI state: which sidebar view is active and whether the sidebar is collapsed
  const [activeView, setActiveView] = useState<'explorer' | 'search' | 'scm' | 'run' | 'settings'>('explorer');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentFilePath, setCurrentFilePath] = useState<string | null>(null);
  const [loadingFile, setLoadingFile] = useState(false);

  useEffect(() => {
    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  // Keyboard shortcuts: Ctrl+1..5 to switch sidebar, Ctrl+B to toggle sidebar
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // support cmd on Mac too
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;

      // Ctrl+B to toggle sidebar
      if (e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarCollapsed(s => !s);
        return;
      }

      switch (e.key) {
        case '1':
          e.preventDefault();
          setActiveView('explorer');
          break;
        case '2':
          e.preventDefault();
          setActiveView('search');
          break;
        case '3':
          e.preventDefault();
          setActiveView('scm');
          break;
        case '4':
          e.preventDefault();
          setActiveView('run');
          break;
        case '5':
          e.preventDefault();
          setActiveView('settings');
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleJoin = (roomId: string) => {
    // disconnect previous
    socketRef.current?.disconnect();
    const url = process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:4000";
    const s = io(url);
    socketRef.current = s;

    s.on("connect", () => {
      setConnected(true);
      s.emit("join", { room: roomId });
      // ask for the latest content in the room
      s.emit("request_content", { room: roomId });
    });

    s.on("disconnect", () => setConnected(false));

    s.on("patch", (data: any) => {
      const now = Date.now();
      if (now - lastLocalRef.current < 300) return; // ignore our own recent changes
      if (data?.value !== undefined) setValue(data.value);
    });

    s.on("full_content", (data: any) => {
      // full content for new joiners
      if (data?.value !== undefined) setValue(data.value);
    });

    setRoom(roomId);
  };

  const handleLeave = () => {
    socketRef.current?.disconnect();
    socketRef.current = null;
    setRoom(null);
    setConnected(false);
  };

  const handleChange = (v: string) => {
    setValue(v);
    if (socketRef.current && room) {
      // debounce quick typing to reduce traffic
      if ((socketRef.current as any)._emitTimeout) clearTimeout((socketRef.current as any)._emitTimeout);
      (socketRef.current as any)._emitTimeout = setTimeout(() => {
        lastLocalRef.current = Date.now();
        socketRef.current.emit("patch", { room, value: v });
      }, 120);
    }
  };

  // Open a file in the editor by requesting the server to read it
  const openFile = async (filePath: string) => {
    try {
      setLoadingFile(true);
      setCurrentFilePath(filePath);
      const res = await fetch(`/api/read-file?path=${encodeURIComponent(filePath)}`);
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e?.error || 'Failed to read file');
      }
      const data = await res.json();
      if (data?.content !== undefined) {
        setValue(data.content);
      } else {
        throw new Error('No content returned');
      }
    } catch (err: any) {
      // keep it simple for now
      alert('Could not open file: ' + (err?.message ?? err));
    } finally {
      setLoadingFile(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#1e1e1e] text-white font-sans">
      {/* Top Bar */}
      <div className="flex items-center h-10 px-4 bg-[#2c2c32] border-b border-[#232323]">
        <div className="flex items-center gap-2">
          <Image src="/next.svg" alt="logo" width={28} height={28} className="dark:invert" />
          <span className="font-semibold text-sm tracking-wide">LiveCode</span>
        </div>
        <div className="ml-auto flex gap-2">
          <Link href="/landing" className="px-2 py-1 rounded hover:bg-[#232323] text-sm">Landing</Link>
          <button className="px-2 py-1 rounded hover:bg-[#232323]">File</button>
          <button className="px-2 py-1 rounded hover:bg-[#232323]">Edit</button>
          <button className="px-2 py-1 rounded hover:bg-[#232323]">View</button>
        </div>
      </div>
      <div className="flex flex-1">
        {/* Sidebar */}
        <div className={`flex flex-col items-center ${sidebarCollapsed ? 'w-10' : 'w-14'} bg-[#232323] border-r border-[#232323] py-2 transition-all`}>
          <SidebarIcon icon="📁" label="Explorer" active={activeView === 'explorer'} onClick={() => setActiveView('explorer')} shortcut="Ctrl+1" />
          <SidebarIcon icon="🔍" label="Search" active={activeView === 'search'} onClick={() => setActiveView('search')} shortcut="Ctrl+2" />
          <SidebarIcon icon="🔄" label="Source Control" active={activeView === 'scm'} onClick={() => setActiveView('scm')} shortcut="Ctrl+3" />
          <SidebarIcon icon="🐞" label="Run & Debug" active={activeView === 'run'} onClick={() => setActiveView('run')} shortcut="Ctrl+4" />
          <SidebarIcon icon="⚙️" label="Settings" active={activeView === 'settings'} onClick={() => setActiveView('settings')} shortcut="Ctrl+5" />
        </div>
        {/* Main Area */}
        <div className="flex-1 flex flex-col">
          {/* Editor Tabs */}
          <div className="flex h-8 bg-[#232323] border-b border-[#232323] items-center px-4 gap-2">
            <span className="text-xs">page.tsx</span>
            <span className="text-xs text-green-400">●</span>
            <span className="ml-4 text-xs text-gray-300/70">{activeView.toUpperCase()}</span>
            {/* Session Controls */}
            <div className="ml-auto flex items-center gap-3">
              {room ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs">Session: <strong>{room}</strong></span>
                  <span className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500' : 'bg-gray-400'}`} />
                  <button className="ml-2 px-2 py-1 bg-red-600 text-white rounded text-xs" onClick={handleLeave}>Leave</button>
                </div>
              ) : (
                <JoinSession onJoin={handleJoin} />
              )}
            </div>
          </div>
          {/* Editor Content */}
          <div className="flex-1 p-4 bg-[#1e1e1e] flex">
            {/* Left panel area (shows active view when not explorer) */}
            {!sidebarCollapsed && (
              <div className="w-56 mr-4 bg-[#151515] rounded border border-[#232323] p-3 text-sm text-gray-300">
                {activeView === 'explorer' && <ExplorerPanel onOpen={(p) => openFile(p)} />}
                {activeView === 'search' && <SearchPanel />}
                {activeView === 'scm' && <ScmPanel />}
                {activeView === 'run' && <RunPanel />}
                {activeView === 'settings' && <SettingsPanel />}
                <div className="mt-3 text-xs text-gray-500">Tip: Ctrl+1..5 to switch, Ctrl+B to toggle sidebar</div>
              </div>
            )}
            <div className="flex-1 border border-[#232323] rounded-lg h-full flex flex-col">
              <div className="flex items-center justify-between px-3 py-1 border-b border-[#232323] bg-[#1b1b1b] text-xs text-gray-300">
                <div className="truncate">{currentFilePath ?? 'Untitled'}</div>
                <div className="text-gray-500">{loadingFile ? 'Loading…' : ''}</div>
              </div>
              <MonacoEditor value={value} onChange={handleChange} language="typescript" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
// Sidebar icon component
function SidebarIcon({
  icon,
  label,
  active = false,
  onClick,
  shortcut,
}: {
  icon: string;
  label: string;
  active?: boolean;
  onClick?: () => void;
  shortcut?: string;
}) {
  return (
    <button
      onClick={onClick}
      title={`${label}${shortcut ? ` (${shortcut})` : ''}`}
      className={`group flex flex-col items-center mb-4 cursor-pointer focus:outline-none ${
        active ? 'text-blue-400' : 'text-gray-300'
      }`}
    >
      <span className="text-2xl transition-colors">{icon}</span>
      <span className="text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">{label}</span>
    </button>
  );
}
}
