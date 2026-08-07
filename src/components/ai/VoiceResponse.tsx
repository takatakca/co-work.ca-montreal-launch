import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/LanguageProvider";
import { aiCopy } from "@/i18n/ai";
import { trackEvent } from "@/lib/analytics";

/** Reads a recommendation aloud with the browser speech synthesizer. */
export function VoiceResponse({ text, className = "" }: { text: string; className?: string }) {
  const { lang } = useT();
  const copy = aiCopy[lang].voice;
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  useEffect(() => () => stop(), [stop]);
  useEffect(() => { stop(); }, [text, stop]);

  const speak = useCallback(() => {
    if (!supported || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "fr" ? "fr-CA" : "en-CA";
    utterance.rate = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
    trackEvent("voice_response_played", { lang });
  }, [lang, supported, text]);

  if (!supported) return null;

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={`gap-2 rounded-full ${className}`}
      onClick={() => (speaking ? stop() : speak())}
    >
      {speaking ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
      {speaking ? copy.stopSpeaking : copy.speak}
    </Button>
  );
}
