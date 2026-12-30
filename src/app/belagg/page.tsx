import type { Metadata } from "next";
import { Ram } from "@/components/Ram";
import { belagg } from "@/lib/innehall";
import { hart, kalldatum } from "@/lib/text";

export const metadata: Metadata = { title: "Alla belägg", description: "Varje påstående med avsändare, ordagrant utdrag och länk till originalet." };
export default function Page() {
  return <Ram><div className="headl"><h1>Alla belägg</h1></div>
    <div className="lead"><p className="when">{Object.keys(belagg).length} påståenden</p><div className="stand"><p>Varje påstående har en avsändare, ett ordagrant utdrag och en länk till originalet.</p></div></div>
    <ol className="belagg">{Object.values(belagg).map(b => <li key={b.id} id={b.id}><p className="belagg__vem">{b.vem}</p><div><p className="belagg__text">{hart(b.text)}</p><blockquote lang="en">{b.original}</blockquote>
      <p><a href={b.k.url} rel="noopener">{b.k.utgivare}, {kalldatum(b.k.datum)}</a></p></div></li>)}</ol></Ram>;
}
