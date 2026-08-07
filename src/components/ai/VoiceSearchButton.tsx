import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/LanguageProvider";
import { aiCopy } from "@/i18n/ai";
import { trackEvent } from "@/lib/analytics";

type SpeechResultAlternative = { transcript: string };
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<SpeechResultAlternative> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type RecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

type Props = {
  onTranscript: (text: string) => void;
  onFinalTranscript?: (text: string) => void;
  className?: string;
};

/** Browser-native speech-to-text. Degrades to a disabled state with a clear message. */
export function VoiceSearchButton({ onTranscript, onFinalTranscript, className = "" }: Props) {
  const { lang } = useT();
  const copy = aiCopy[lang].voice;
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => { setSupported(getRecognitionCtor() !== null); }, []);

  useEffect(() => () => { recognitionRef.current?.abort(); }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) { setError(copy.unsupported); return; }
    setError(null);
    const recognition = new Ctor();
    recognition.lang = lang === "fr" ? "fr-CA" : "en-CA";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const text = result?.[0]?.transcript ?? "";
        if (result?.isFinal) final += text;
        else interim += text;
      }
      const text = (final || interim).trim();
      if (text) onTranscript(text);
      if (final.trim()) {
        onFinalTranscript?.(final.trim());
        trackEvent("voice_search_transcript", { lang, length: final.trim().length });
      }
    };
    recognition.onerror = (event) => {
      setError(event.error === "not-allowed" || event.error === "service-not-allowed" ? copy.denied : copy.unsupported);
      setListening(false);
    };
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
      trackEvent("voice_search_started", { lang });
    } catch {
      setError(copy.unsupported);
      setListening(false);
    }
  }, [copy.denied, copy.unsupported, lang, onFinalTranscript, onTranscript]);

  return (
    <div className={className}>
      <Button
        type="button"
        variant={listening ? "default" : "outline"}
        size="icon"
        aria-label={listening ? copy.stop : copy.start}
        aria-pressed={listening}
        title={supported ? (listening ? copy.stop : copy.start) : copy.unsupported}
        disabled={!supported}
        onClick={() => (listening ? stop() : start())}
        className={`rounded-full h-11 w-11 shrink-0 ${listening ? "animate-pulse" : ""}`}
      >
        {listening ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          : supported ? <Mic className="h-4 w-4" aria-hidden="true" />
          : <MicOff className="h-4 w-4" aria-hidden="true" />}
      </Button>
      <span aria-live="polite" className="sr-only">{listening ? copy.listening : ""}</span>
      {(error || listening) && (
        <p className={`mt-2 text-xs ${error ? "text-destructive" : "text-muted-foreground"}`}>
          {error ?? copy.listening}
        </p>
      )}
    </div>
  );
}
