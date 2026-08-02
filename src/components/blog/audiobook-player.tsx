"use client";

import React, { useState, useRef, useEffect } from "react";

export function AudiobookPlayer({ src }: { src: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isHoveringBar, setIsHoveringBar] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  const isRawAudio =
    src.match(/\.(mp3|wav|ogg|m4a|webm|flac)(\?.*)?$/i) || src.startsWith("/");

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time) || time === 0) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current || !audioRef.current || !duration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const percentage = Math.max(0, Math.min(1, clickX / width));
    const newTime = percentage * duration;

    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const togglePlaybackRate = () => {
    if (!audioRef.current) return;
    const nextRate = playbackRate === 1 ? 1.5 : playbackRate === 1.5 ? 2 : 1;
    audioRef.current.playbackRate = nextRate;
    setPlaybackRate(nextRate);
  };

  if (!isRawAudio) {
    return (
      <a
        href={src}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-neutral-50 px-2 py-0.5 text-[11px] font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
      >
        <span>🎧</span>
        <span>Listen to audiobook</span>
      </a>
    );
  }

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="inline-flex items-center gap-2.5 rounded-md border border-neutral-300 bg-neutral-50 px-2.5 py-1 text-[11px] font-medium text-neutral-700 transition-all hover:bg-neutral-100 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-300 dark:hover:bg-zinc-800/70">
      <audio ref={audioRef} src={src} preload="metadata" />

      {/* Play/Pause Button */}
      <button
        onClick={togglePlay}
        type="button"
        className="flex items-center gap-1.5 focus:outline-none"
        aria-label={isPlaying ? "Pause audiobook" : "Play audiobook"}
      >
        {isPlaying ? (
          <svg className="h-3 w-3 fill-current text-primary" viewBox="0 0 24 24">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg className="h-3 w-3 fill-current text-primary" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
        <span>{isPlaying ? "Pause" : "Listen to audiobook"}</span>
      </button>

      {/* Time & Smooth Progress Line */}
      {duration > 0 && (
        <>
          <span className="text-neutral-400 dark:text-zinc-600" aria-hidden>
            ·
          </span>

          <span className="font-mono text-[10px] text-neutral-500 dark:text-zinc-400">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>

          {/* Interactive Progress Line */}
          <div
            ref={progressRef}
            onClick={handleSeek}
            onMouseEnter={() => setIsHoveringBar(true)}
            onMouseLeave={() => setIsHoveringBar(false)}
            className="group relative flex h-4 w-20 cursor-pointer items-center justify-center"
            title="Click to seek"
          >
            {/* Background Line */}
            <div className="h-1 w-full overflow-hidden rounded-full bg-neutral-200 transition-all group-hover:h-1.5 dark:bg-zinc-700">
              {/* Animated Filled Line */}
              <div
                className="h-full bg-primary transition-all duration-100 ease-out rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Seeking Thumb Dot on Hover */}
            <div
              className={`absolute top-1/2 -translate-y-1/2 rounded-full bg-primary shadow transition-opacity duration-150 ${
                isHoveringBar ? "h-2.5 w-2.5 opacity-100" : "h-0 w-0 opacity-0"
              }`}
              style={{ left: `calc(${progressPercent}% - 5px)` }}
            />
          </div>

          {/* Playback Rate Toggle */}
          <button
            onClick={togglePlaybackRate}
            type="button"
            className="flex h-5 items-center justify-center rounded px-1.5 font-mono text-[9px] font-bold text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-700 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-200"
            title="Change playback speed"
          >
            {playbackRate}x
          </button>
        </>
      )}
    </div>
  );
}
