import { useState } from "react";
import VoiceButton, { VoiceState } from "../VoiceButton";

export default function VoiceButtonExample() {
  const [state, setState] = useState<VoiceState>("idle");

  const handleToggle = () => {
    console.log("Voice button toggled");
    if (state === "idle") {
      setState("listening");
      setTimeout(() => setState("processing"), 2000);
      setTimeout(() => setState("idle"), 3500);
    } else {
      setState("idle");
    }
  };

  return (
    <div className="relative h-40 bg-background">
      <VoiceButton state={state} onToggle={handleToggle} />
    </div>
  );
}
