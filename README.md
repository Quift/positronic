# Positronic

En daglig svensk tidning om tekniken bakom AI, från elnät till svar. Tidningen är ren kod: inget CMS och ingen databas när den läses.

## Innehållet

Allt som läsaren ser ligger i `content/`:

| Fil | Vad |
|---|---|
| `dagar/<datum>.json` | Dagens förstasida: huvudnyhet, nytt, uppdaterat och signaler |
| `artiklar/<slug>.json` | En artikel i block, med instrument, förlopp och öppna frågor |
| `profiler/<id>.json` | Det som växer: läget, vad som väntar och vad som ändrats |
| `belagg.json` | Varje påstående: vem som säger det, ordagrant utdrag och källa |
| `kallor.json`, `kedjan.json`, `rattelser.json`, `sajt.json` | Källor, leden, rättelser och sajtens läge |

I löptext skrivs ett belagt påstående `[[det som står i texten|beläggets id]]`.

### Instrument

En artikel kan ha ett `instrument`. `panel` är förstasidans apparat: 2–4 rutor, var och en med `namn`, `varde`, `belagg`, valfritt `under` och en `matare`:

| `slag` | Fält | Används när |
|---|---|---|
| `kalender` | `dagar` (4–8), `markerade` | frågan är när |
| `lampa` | `pa` | något är bekräftat eller inte |
| `visare` | `lage` (0–1 eller `null` för okänt), `min`, `max` | något ligger mellan två ytterlägen |

`trappa`, `serie`, `matris` och `flode` finns för tal och förlopp.

## Kommandon

- `npm run check` prövar att allt hänger ihop. Den stoppar bygget om ett belägg saknar källa eller utdrag, eller om delarna i ett diagram inte ger summan.
- `npm run build` kör kontrollen och bygger färdiga filer i `out/`.
- `npm run dev` visar sajten lokalt.

## Läge

`content/sajt.json` har `status: "utkast"`. Då visas en förhandsrad och sökmotorer hålls ute. När tidningen blir publik ändras den till `publik`, och raden `X-Robots-Tag` tas bort ur `netlify.toml`.

Typsnitten Archivo, Hanken Grotesk och IBM Plex Mono har licensen SIL OFL (`public/typsnitt/`). Övrigt: alla rättigheter förbehållna.
