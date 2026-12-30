import type { Metadata } from "next";
import { Dagssida } from "@/components/Dagssida";
import { dagar } from "@/lib/innehall";
import { datum as skriv } from "@/lib/text";

export const dynamicParams = false;
export const generateStaticParams = () => dagar.map(d => ({ datum: d.datum }));
type P = { params: Promise<{ datum: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: `Förstasidan ${skriv((await params).datum)}` }; }
export default async function Page({ params }: P) { const { datum } = await params; return <Dagssida dag={dagar.find(d => d.datum === datum)!} />; }
