import { Fragment } from "react";
import { hart } from "@/lib/text";

/** Text med belägg: [[det som står i texten|beläggets id]]. Utan skript leder länken till beläggssidan. */
export function Rik({ text }: { text: string }) {
  return text.split(/(\[\[[^\]]+\]\])/).map((del, i) => {
    const m = /^\[\[([^|]+)\|([^\]]+)\]\]$/.exec(del);
    return m ? <a key={i} className="ev" href={`/belagg#${m[2]}`} data-belagg={m[2]}>{hart(m[1])}</a> : <Fragment key={i}>{hart(del)}</Fragment>;
  });
}
