import { useState, useEffect, useCallback, useRef } from "react";

interface VoiceRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

interface UseVoiceRecognitionReturn {
  isListening: boolean;
  transcript: string;
  startListening: () => void;
  stopListening: () => void;
  isSupported: boolean;
  error: string | null;
  errorCode: string | null;
}

export function useVoiceRecognition(
  onResult?: (result: VoiceRecognitionResult) => void,
  language: string = "nl-NL"
): UseVoiceRecognitionReturn {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const onResultRef = useRef(onResult);
  
  // Keep the callback ref up to date (no need for useEffect)
  onResultRef.current = onResult;

  const isSupported = typeof window !== "undefined" && 
    ("webkitSpeechRecognition" in window || "SpeechRecognition" in window);

  useEffect(() => {
    if (!isSupported) return;

    const SpeechRecognition = 
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let gotResults = false;

    recognition.onresult = (event: any) => {
      gotResults = true;
      const result = event.results[event.results.length - 1];
      const transcriptText = result[0].transcript;
      const confidence = result[0].confidence;
      const isFinal = result.isFinal;

      console.log("Voice recognition result:", { transcriptText, confidence, isFinal });
      setTranscript(transcriptText);

      if (onResultRef.current) {
        onResultRef.current({
          transcript: transcriptText,
          confidence,
          isFinal,
        });
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      
      setErrorCode(event.error);
      
      // Provide user-friendly error messages
      let errorMessage = event.error;
      if (event.error === 'not-allowed' || event.error === 'permission-denied') {
        errorMessage = 'Microfoon toegang geweigerd. Sta toegang toe in je browser instellingen.';
      } else if (event.error === 'no-speech') {
        errorMessage = 'Geen spraak gedetecteerd. Probeer het opnieuw.';
      } else if (event.error === 'network') {
        errorMessage = 'Netwerkfout. Controleer je internetverbinding.';
      } else if (event.error === 'aborted') {
        errorMessage = 'Spraakherkenning gestopt.';
      }
      
      setError(errorMessage);
      setIsListening(false);
    };

    recognition.onend = () => {
      console.log("Voice recognition ended, got results:", gotResults);
      setIsListening(false);
      
      // If no results were received, trigger callback with empty transcript
      if (!gotResults && onResultRef.current) {
        console.log("No results received, triggering callback with empty transcript");
        onResultRef.current({
          transcript: "",
          confidence: 0,
          isFinal: true,
        });
      }
      
      // Reset for next session
      gotResults = false;
    };

    recognition.onstart = () => {
      console.log("Voice recognition started");
      gotResults = false;
      setIsListening(true);
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [isSupported, language]);

  const startListening = useCallback(() => {
    if (!isSupported) {
      setError("Speech recognition not supported");
      setErrorCode("not-supported");
      return;
    }

    setError(null);
    setErrorCode(null);
    setTranscript("");
    setIsListening(true);

    try {
      recognitionRef.current?.start();
    } catch (err) {
      console.error("Error starting recognition:", err);
      setError("Failed to start recognition");
      setErrorCode("start-failed");
      setIsListening(false);
    }
  }, [isSupported]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  }, []);

  return {
    isListening,
    transcript,
    startListening,
    stopListening,
    isSupported,
    error,
    errorCode,
  };
}
