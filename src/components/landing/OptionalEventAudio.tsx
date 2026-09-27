import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRELAUNCH_CONFIG } from "@/config/prelaunch";

export function OptionalEventAudio() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = 0.15;
  }, []);

  if (!PRELAUNCH_CONFIG.audio.enabled || !PRELAUNCH_CONFIG.audio.src) return null;

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      await audio.play();
      setPlaying(true);
    } else {
      audio.pause();
      setPlaying(false);
    }
  };

  return (
    <div className="fixed bottom-24 right-4 z-40 flex items-center gap-2 rounded-md border bg-background p-2 shadow-lg md:bottom-6">
      <audio ref={audioRef} src={PRELAUNCH_CONFIG.audio.src} preload="none" onEnded={() => setPlaying(false)} />
      <Button type="button" variant="outline" size="sm" onClick={toggle} aria-label={playing ? "Pausar piano" : "Ouvir piano"}>
        {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        {playing ? "Pausar piano" : "Ouvir piano"}
      </Button>
      <Volume2 className="size-4 text-muted-foreground" aria-hidden="true" />
      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        defaultValue="0.15"
        aria-label="Volume do piano"
        className="w-20 accent-primary"
        onChange={(event) => {
          if (audioRef.current) audioRef.current.volume = Number(event.target.value);
        }}
      />
    </div>
  );
}