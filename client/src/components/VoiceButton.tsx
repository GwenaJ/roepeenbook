import { Mic, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export type VoiceState = "idle" | "listening" | "processing" | "error";

interface VoiceButtonProps {
  state: VoiceState;
  onToggle: () => void;
}

export default function VoiceButton({ state, onToggle }: VoiceButtonProps) {
  const getButtonStyles = () => {
    switch (state) {
      case "listening":
        return "bg-success text-success-foreground animate-pulse";
      case "processing":
        return "bg-accent text-accent-foreground";
      case "error":
        return "bg-destructive text-destructive-foreground animate-[shake_0.3s_ease-in-out]";
      default:
        return "bg-card text-primary border-2 border-primary";
    }
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
      <Button
        size="icon"
        className={`h-[72px] w-[72px] rounded-full shadow-lg transition-all ${getButtonStyles()}`}
        onClick={onToggle}
        data-testid="button-voice-toggle"
      >
        {state === "processing" ? (
          <Loader2 className="h-8 w-8 animate-spin" />
        ) : (
          <Mic className="h-8 w-8" />
        )}
      </Button>
      {state === "listening" && (
        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-1 bg-success rounded-full animate-pulse"
              style={{
                height: "16px",
                animationDelay: `${i * 0.15}s`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
