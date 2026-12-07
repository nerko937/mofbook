import { useState } from "react";

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function useTimeInput() {
  const [time, setTime] = useState("");
  const isTimeValid = TIME_PATTERN.test(time.trim());

  const onChangeText = (input: string) => {
    let formatted = input;
    const isDeleting = input.length < time.length;
    if (input.length === 2 && !isDeleting) {
      formatted += ":";
    }
    if (input.length > 2 && input[2] !== ":") {
      formatted = `${input.slice(0, 2)}:${input.slice(2)}`;
    }
    setTime(formatted);
  };

  const reset = () => setTime("");

  return { time, isTimeValid, onChangeText, reset };
}
