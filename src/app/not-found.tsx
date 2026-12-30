import Link from "next/link";
import { Ram } from "@/components/Ram";

export default function Hittades() {
  return <Ram><div className="headl"><h1>Sidan finns inte</h1></div><div className="lead"><p className="when">404</p><div className="stand"><p>Adressen är fel eller sidan är flyttad. <Link href="/">Gå till dagens förstasida</Link></p></div></div></Ram>;
}
