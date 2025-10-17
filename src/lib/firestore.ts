import { doc, getDoc as fbGetDoc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

export async function getDocContent(id: string) {
  const ref = doc(db, "documents", id);
  const snap = await fbGetDoc(ref);
  if (!snap.exists()) return "";
  const data = snap.data();
  return (data?.content as string) ?? "";
}

export function subscribeToDoc(id: string, cb: (content: string, meta: any) => void) {
  const ref = doc(db, "documents", id);
  return onSnapshot(ref, (snap) => {
    if (!snap.exists()) {
      cb("", null);
      return;
    }
    const data = snap.data();
    cb((data?.content as string) ?? "", {
      updatedAt: data?.updatedAt ?? null,
      updatedBy: data?.updatedBy ?? null,
    });
  });
}

export async function saveDocContent(id: string, content: string, user?: { uid?: string; email?: string } | null) {
  const ref = doc(db, "documents", id);
  await setDoc(
    ref,
    {
      content,
      updatedAt: serverTimestamp(),
      updatedBy: user ? { uid: user.uid ?? null, email: user.email ?? null } : null,
    },
    { merge: true }
  );
}
