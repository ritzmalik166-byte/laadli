import type { CSSProperties } from "react";

/** A heading whose words rise one after another when its section arrives. */
export default function Words({ children }: { children: string }) {
  return <span className="words">{children.split(" ").map((w, i) => <span key={i}>{i > 0 && " "}<span className="word" style={{ "--i": i } as CSSProperties}>{w}</span></span>)}</span>;
}
