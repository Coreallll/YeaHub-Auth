import { useEffect, useRef, useState } from "react";
import arrowDown from "@/shared/assets/icons/arrowDown.svg";
import styles from "./ExpandableText.module.css";

interface ExpandableTextProps {
  text: string;
  buttonClassName?: string | undefined;
}

export default function ExpandableText({ text, buttonClassName = "" }: ExpandableTextProps) {
  const paragraph = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const element = paragraph.current;
    if (!element || expanded) return;
    const observer = new ResizeObserver(() =>
      setOverflows(element.scrollHeight > element.clientHeight + 1),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [expanded, text]);
  return (
    <>
      <p
        ref={paragraph}
        className={styles.text}
        data-preview={!expanded}
        data-overflow={overflows}
      >
        {text}
      </p>
      {overflows && (
        <button
          type="button"
          className={`${styles.toggle} ${buttonClassName}`}
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "Свернуть" : "Развернуть"}
          <img src={arrowDown} alt="" width="20" height="20" />
        </button>
      )}
    </>
  );
}
