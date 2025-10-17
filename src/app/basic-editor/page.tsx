"use client";
import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import io from "socket.io-client";

const Monaco: any = dynamic(() => import("@monaco-editor/react"), { ssr: false });

export default function BasicEditorPage() {
  const [value, setValue] = useState<string>("console.log('Hello Basic Editor')");
  const socketRef = useRef<any>(null);
  const lastLocalRef = useRef<number>(0);
  const room = "basic";

  useEffect(() => {
    const s = io(process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:4000");
    socketRef.current = s;

    s.on("connect", () => {
      s.emit("join", { room });
    });

    s.on("patch", (data: any) => {
      // simple echo prevention
      const now = Date.now();
      if (now - lastLocalRef.current < 200) return;
      if (data?.value !== undefined) setValue(data.value);
    });

    return () => {
      s.disconnect();
    };
  }, []);

  const handleEditorChange = (v?: string) => {
    const text = v ?? "";
    setValue(text);
    lastLocalRef.current = Date.now();
    socketRef.current?.emit("patch", { room, value: text });
  };

  return (
    <main className="p-6">
      <h2 className="text-xl mb-4">Basic Live Editor</h2>
      <div style={{ height: 600 }}>
        <Monaco value={value} onChange={handleEditorChange} language="javascript" />
      </div>
    </main>
  );
}
