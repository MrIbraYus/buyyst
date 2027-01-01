"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

const EVERY = 30_000;
const MUTED = "buyyst.muted";

let audio: AudioContext | undefined;
/** Browsers only allow sound once the person has touched the page. */
const unlock = () => {
  audio ??= new AudioContext();
  void audio.resume();
};

const muted = () => {
  try { return localStorage.getItem(MUTED) === "1"; } catch { return false; }
};

/** Two short notes, made in the browser so there is no sound file to load. */
function chime() {
  if (!audio || audio.state !== "running" || muted()) return;
  [880, 1174.7].forEach((pitch, i) => {
    const at = audio!.currentTime + i * 0.14;
    const note = audio!.createOscillator(), volume = audio!.createGain();
    note.frequency.value = pitch;
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(0.2, at + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.35);
    note.connect(volume).connect(audio!.destination);
    note.start(at);
    note.stop(at + 0.4);
  });
}

/** Rings and shows a message when something new arrives for this account. */
export function NotificationAlerts({ userId }: { userId: string }) {
  const router = useRouter();
  const [title, setTitle] = useState("");

  useEffect(() => {
    const key = `buyyst.seen.${userId}`;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      const response = await fetch("/api/notifications", { cache: "no-store" }).catch(() => null);
      if (!response?.ok) return;
      const newest = (await response.json()) as { title: string; created_at: string } | null;
      let seen: string | null;
      try {
        seen = localStorage.getItem(key);
        if (seen === null || (newest && newest.created_at > seen)) localStorage.setItem(key, newest?.created_at ?? "");
      } catch { return; }
      // The first look only notes where things stand: old messages do not ring.
      if (seen === null || !newest || newest.created_at <= seen) return;
      setTitle(newest.title);
      chime();
      router.refresh();
    };
    void check();
    const timer = setInterval(check, EVERY);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [userId, router]);

  return (
    // Always present, so that screen readers announce a message when it appears.
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex justify-center md:bottom-6">
      {title && (
        <p className="pointer-events-auto flex max-w-full items-center gap-3 rounded-card bg-forest py-2 pr-2 pl-5 text-lace shadow-lg">
          <Link href="/account/notifications" onClick={() => setTitle("")} className="min-w-0 py-2 font-semibold underline-offset-4 hover:underline">{title}</Link>
          <button type="button" onClick={() => setTitle("")} aria-label="Dismiss" className="grid size-11 shrink-0 place-items-center rounded-full">✕</button>
        </p>
      )}
    </div>
  );
}

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export function SoundToggle() {
  const off = useSyncExternalStore(subscribe, muted, () => false);
  return (
    <label className="mb-3 flex min-h-11 items-center gap-3 text-sm font-semibold">
      <input type="checkbox" className="size-5 accent-primary" checked={!off} onChange={(e) => {
        try { localStorage.setItem(MUTED, e.target.checked ? "0" : "1"); } catch { return; }
        listeners.forEach((l) => l());
        if (e.target.checked) { unlock(); setTimeout(chime, 100); }
      }} />
      Play a sound for new notifications
    </label>
  );
}
