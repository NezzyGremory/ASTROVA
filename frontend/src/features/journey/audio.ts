"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ayahAudioUrl } from "@/lib/journey";

export type AudioStatus = "idle" | "loading" | "playing" | "paused" | "error";

// Pemutar satu ayat atau berurutan ("putar semua"), dengan ulang. Tidak memakai mikrofon.
export function useAyahAudio(surah: number, count: number) {
  const el = useRef<HTMLAudioElement | null>(null);
  const [current, setCurrent] = useState(1);
  const [status, setStatus] = useState<AudioStatus>("idle");
  const [repeat, setRepeatState] = useState(false);
  const [playingAll, setPlayingAll] = useState(false);
  const live = useRef({ current: 1, all: false, repeat: false });

  const start = useCallback((n: number) => {
    const audio = el.current;
    if (!audio || n < 1 || n > count) return;
    live.current.current = n;
    setCurrent(n);
    audio.loop = live.current.repeat;
    audio.src = ayahAudioUrl(surah, n);
    setStatus("loading");
    audio.play().catch(() => setStatus("error"));
  }, [surah, count]);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    el.current = audio;
    audio.onplaying = () => setStatus("playing");
    audio.onpause = () => { if (!audio.ended && audio.src) setStatus((s) => (s === "error" ? s : "paused")); };
    audio.onerror = () => setStatus("error");
    audio.onended = () => {
      const { current: n, all } = live.current;
      if (all && n < count) start(n + 1);
      else { live.current.all = false; setPlayingAll(false); setStatus("idle"); }
    };
    return () => { audio.pause(); audio.removeAttribute("src"); audio.load(); el.current = null; };
  }, [count, start]);

  const playAyah = (n: number) => { live.current.all = false; setPlayingAll(false); start(n); };
  const playAll = () => { live.current.all = true; setPlayingAll(true); start(1); };
  const pause = () => el.current?.pause();
  const resume = () => { setStatus("loading"); el.current?.play().catch(() => setStatus("error")); };
  const replay = () => { live.current.all = false; setPlayingAll(false); start(live.current.current); };
  const setRepeat = (value: boolean) => { live.current.repeat = value; setRepeatState(value); if (el.current) el.current.loop = value; };
  const select = (n: number) => { live.current.current = n; setCurrent(n); };
  const toggle = () => {
    if (status === "playing" || status === "loading") pause();
    else if (status === "paused") resume();
    else playAyah(current);
  };
  return { current, status, repeat, playingAll, playAyah, playAll, pause, toggle, replay, setRepeat, select,
    next: () => playAyah(Math.min(count, current + 1)), prev: () => playAyah(Math.max(1, current - 1)) };
}
