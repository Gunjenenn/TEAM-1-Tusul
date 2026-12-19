import { ElementType } from "react";

/** Heading with the last word highlighted in the accent colour. */
export function AccentTitle({ text, as: Tag = "h1", className }: { text: string; as?: ElementType; className?: string }) {
  const words = text.trim().split(/\s+/);
  const last = words.pop();
  return (
    <Tag className={className}>
      {words.length > 0 && `${words.join(" ")} `}
      <em className="accent">{last}</em>
    </Tag>
  );
}

export function Eyebrow({ children, center = false }: { children: React.ReactNode; center?: boolean }) {
  return <p className={center ? "eyebrow center" : "eyebrow"}>{children}</p>;
}
