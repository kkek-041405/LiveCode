"use client";
import React, { useEffect, useRef } from "react";
import * as monaco from "monaco-editor";

type Props = {
  value?: string;
  language?: string;
  onChange?: (v: string) => void;
};

export default function MonacoEditor({ value = "", language = "typescript", onChange }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const suppressChangeRef = useRef(false);

  useEffect(() => {
    if (!ref.current) return;
    editorRef.current = monaco.editor.create(ref.current, {
      value,
      language,
      automaticLayout: true,
      minimap: { enabled: false },
    });

    const model = editorRef.current.getModel();
    const disposable = editorRef.current.onDidChangeModelContent(() => {
      if (suppressChangeRef.current) return; // ignore programmatic updates
      const v = model?.getValue() ?? "";
      onChange?.(v);
    });

    return () => {
      disposable.dispose();
      editorRef.current?.dispose();
    };
  }, []);

  useEffect(() => {
    if (!editorRef.current) return;
    const model = editorRef.current.getModel();
    if (model && model.getValue() !== value) {
      // Apply remote/programmatic update without triggering onChange
      suppressChangeRef.current = true;
      try {
        // try to preserve selection where sensible
        const editor = editorRef.current!;
        const selection = editor.getSelection();

        // Replace full model value using edit operations to better preserve editor state
        const fullRange = model.getFullModelRange();
        model.pushEditOperations([], [
          {
            range: fullRange,
            text: value,
          },
        ], () => {
          return selection ? [selection] : null;
        });

        // restore selection if available
        if (selection) editor.setSelection(selection);
      } finally {
        // small timeout to allow Monaco to settle before re-enabling change events
        setTimeout(() => {
          suppressChangeRef.current = false;
        }, 0);
      }
    }
  }, [value]);

  return <div ref={ref} style={{ width: "100%", height: "600px" }} />;
}
