"use client";

import React, { useState } from "react";

type Props = {
  onJoin: (roomId: string) => void;
};

export default function JoinSession({ onJoin }: Props) {
  const [open, setOpen] = useState(false);
  const [room, setRoom] = useState("");

  const handleCreate = () => {
    const id = room.trim() || Math.random().toString(36).slice(2, 9);
    onJoin(id);
    setOpen(false);
  };

  return (
    <div>
      <button
        className="px-3 py-1 bg-blue-600 text-white rounded"
        onClick={() => setOpen((s) => !s)}
      >
        Join / Create Session
      </button>

      {open && (
        <div className="fixed right-6 top-16 bg-white border rounded shadow-lg p-4 w-80 z-50">
          <h3 className="font-semibold mb-2">Join or create a session</h3>
          <p className="text-sm text-gray-600 mb-3">Enter a session id or leave blank to create one.</p>
          <input
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            placeholder="session-id"
            className="w-full border px-2 py-1 rounded mb-3"
          />
          <div className="flex justify-end gap-2">
            <button className="px-3 py-1" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={handleCreate}>
              Join
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
