"use client";
import React, { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import io from "socket.io-client";
import AuthButton from "../../components/AuthButton";
import { auth } from "../../lib/firebase";
import { getDocContent, subscribeToDoc, saveDocContent } from "../../lib/firestore";
import { onAuthStateChanged } from "firebase/auth";

const MonacoEditor = dynamic(() => import("../../components/MonacoEditor"), {
  ssr: false,
});

export default function EditorPage() {
  const [socket, setSocket] = useState<any>(null);
  const [value, setValue] = useState<string>("console.log('Hello LiveCode')");
  const [user, setUser] = useState<any>(null);
  const docId = "default";
  const lastLocalUpdateRef = useRef<number>(0);
  const saveTimer = useRef<any>(null);

  useEffect(() => {
    // auth state
    const unsubAuth = onAuthStateChanged(auth, (u) => setUser(u));

    const s = io(process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:4000");
    setSocket(s);

    s.on("connect", () => {
      console.log("connected", s.id);
      s.emit("join", { room: "default" });
    });

    s.on("patch", (data: any) => {
      // ignore patches that we just emitted locally
      const now = Date.now();
      if (now - lastLocalUpdateRef.current < 300) return;
      if (data.value !== undefined) setValue(data.value);
    });

    return () => {
      s.disconnect();
      unsubAuth();
    };
  }, []);

  const handleChange = (v: string) => {
    setValue(v);
    // mark time to ignore incoming patches caused by this client
    lastLocalUpdateRef.current = Date.now();
    socket?.emit("patch", { room: docId, value: v });

    // debounce save to firestore
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveDocContent(docId, v, user ? { uid: user.uid, email: user.email } : null).catch((e) =>
        console.error("save failed", e)
      );
    }, 800);
  };

  // load initial content and subscribe to firestore updates
  useEffect(() => {
    let unsub: any;
    (async () => {
      try {
        const initial = await getDocContent(docId);
        if (initial) setValue(initial);
      } catch (e) {
        console.error("failed to load doc", e);
      }

      unsub = subscribeToDoc(docId, (content) => {
        // if content came from firestore and differs, update editor
        const now = Date.now();
        if (now - lastLocalUpdateRef.current < 300) return; // likely our own save
        setValue(content);
      });
    })();

    return () => unsub && unsub();
  }, []);

  return (
    <main className="p-8">
      <h1 className="text-2xl mb-4">LiveCode — Editor</h1>
      <MonacoEditor value={value} onChange={handleChange} language="typescript" />
    </main>
  );
}
