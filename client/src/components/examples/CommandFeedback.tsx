import { useState, useEffect } from "react";
import CommandFeedback from "../CommandFeedback";

export default function CommandFeedbackExample() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShow(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative h-32 bg-background">
      <CommandFeedback
        recognizedText="Zoek Harry Potter van J.K. Rowling op"
        intent="Boek zoeken: Harry Potter"
        show={show}
      />
    </div>
  );
}
