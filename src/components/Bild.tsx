import { hart, punkt } from "@/lib/text";
import type { Foto } from "@/lib/typer";

/** Ett foto med bildtext och fotograf. */
export function Bild({ i }: { i: Foto }) {
  return (
    <figure className="bild">
      <img src={i.src} alt={i.alt} width={i.bredd} height={i.hojd} loading="lazy" />
      <figcaption>{hart(punkt(i.text))} Foto: {i.fotograf}</figcaption>
    </figure>
  );
}
