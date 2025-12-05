import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

interface VoiceInputProps {
  onResult: (text: string) => void;
  onAppend?: boolean;
  currentValue?: string;
  language?: "en" | "ur";
  className?: string;
  size?: "sm" | "default" | "lg" | "icon";
  variant?: "default" | "outline" | "ghost" | "secondary";
  disabled?: boolean;
}

export function VoiceInput({
  onResult,
  onAppend = false,
  currentValue = "",
  language = "en",
  className,
  size = "icon",
  variant = "outline",
  disabled = false,
}: VoiceInputProps) {
  const { t, i18n } = useTranslation();
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognitionAPI) {
      setIsSupported(false);
      return;
    }

    const recognitionInstance = new SpeechRecognitionAPI();
    recognitionInstance.continuous = false;
    recognitionInstance.interimResults = false;
    
    setRecognition(recognitionInstance);

    return () => {
      if (recognitionInstance) {
        recognitionInstance.abort();
      }
    };
  }, []);

  useEffect(() => {
    if (recognition) {
      const currentLang = i18n.language || language;
      recognition.lang = currentLang === "ur" ? "ur-PK" : "en-US";
    }
  }, [recognition, language, i18n.language]);

  const startListening = useCallback(() => {
    if (!recognition || isListening || disabled) return;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      if (onAppend && currentValue) {
        onResult(currentValue + " " + transcript);
      } else {
        onResult(transcript);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch (error) {
      console.error("Failed to start recognition:", error);
      setIsListening(false);
    }
  }, [recognition, isListening, disabled, onResult, onAppend, currentValue]);

  const stopListening = useCallback(() => {
    if (recognition && isListening) {
      recognition.stop();
      setIsListening(false);
    }
  }, [recognition, isListening]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  if (!isSupported) {
    return null;
  }

  return (
    <Button
      type="button"
      variant={isListening ? "default" : variant}
      size={size}
      onClick={toggleListening}
      disabled={disabled}
      className={cn(
        isListening && "bg-red-500 hover:bg-red-600 text-white animate-pulse",
        className
      )}
      title={isListening ? t("voice.stopListening") : t("voice.startListening")}
      data-testid="button-voice-input"
    >
      {isListening ? (
        <MicOff className="h-4 w-4" />
      ) : (
        <Mic className="h-4 w-4" />
      )}
    </Button>
  );
}

interface VoiceInputFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
  type?: "text" | "number";
  id?: string;
}

export function VoiceInputField({
  value,
  onChange,
  placeholder,
  className,
  inputClassName,
  disabled = false,
  type = "text",
  id,
}: VoiceInputFieldProps) {
  const { i18n } = useTranslation();

  const handleVoiceResult = (text: string) => {
    if (type === "number") {
      const numberMatch = text.match(/[\d,]+(\.\d+)?/);
      if (numberMatch) {
        const numValue = numberMatch[0].replace(/,/g, "");
        onChange(numValue);
      }
    } else {
      onChange(text);
    }
  };

  return (
    <div className={cn("relative flex items-center gap-2", className)}>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        id={id}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          inputClassName
        )}
        data-testid={id ? `input-${id}` : undefined}
      />
      <VoiceInput
        onResult={handleVoiceResult}
        currentValue={value}
        onAppend={type === "text"}
        language={i18n.language as "en" | "ur"}
        disabled={disabled}
      />
    </div>
  );
}
