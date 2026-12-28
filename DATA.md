# Quizdata og lisenser

[Norges Quizforbund](https://www.norgesquizforbund.no/arrangementer/finn-din-pubquiz/)
vedlikeholder quizoversikten. Vi lagrer kildesiden i [raw/latest.html](raw/latest.html)
og bygger [data/quizzes.json](data/quizzes.json) fra den. Begge filene ligger i Git,
så du kan sammenligne endringer i kilden med det vi viser.

Skal du bare [kjøre nettstedet](README.md#kjør-lokalt), trenger du ikke kjøre importen.

## Oppdater quizdata

Bruk `pnpm run pipeline parse` for å se radene fordelt på fylke og
`pnpm run pipeline normalize` for å se fordelingen av sjangre og gjentakelser.
Begge leser den lokale HTML-filen uten å endre data.

Slik henter du ferske data og tar med nye koordinater:

```bash
pnpm run pipeline scrape
pnpm run pipeline kommuner           # ved nye stedsnavn
pnpm run pipeline build
pnpm run pipeline geocode --only-new
pnpm run pipeline build              # ta med koordinatene fra geocache.json
```

Har du bare endret parseren eller lokale overstyringer, holder det å kjøre
`pnpm run pipeline build`. Den kommandoen bygger quizfilen fra lokale data.
`pnpm build` bygger nettstedet.

`pnpm run pipeline all` kjører `scrape`, `build` og `geocode` i den rekkefølgen.
Det oppdaterer ikke kommunetabellen og bygger ikke quizfilen på nytt etter geokoding.
`--skip-scrape` bruker lagret HTML, men geokodingen kan fortsatt gjøre nettverkskall.
Se `pnpm run pipeline --help` for alle valg.

### Når importen stopper

[Importen](pipeline/build.ts) stopper med feilkode 2 hvis den finner færre enn
250 quizer (`--min-rows=250`) eller mer enn 10 % av quiz-ID-ene endres
(`--max-id-churn=0.1`). Dette er standardgrensene.

Se etter endringer i HTML-strukturen med `git diff -- raw/latest.html`.
Bruk `--force` bare hvis endringen i antall quizer eller ID-er er reell.
Flagget overstyrer begge grensene, men ikke [skjemavalideringen](pipeline/schema.ts).

[Den daglige jobben](.github/workflows/update-data.yml) lagrer vanlige endringer
direkte på `main`. Hvis en grense slår ut, prøver jobben på nytt med `--force`
og sender endringene til gjennomgang i en pull request. Den geokoder bare når
kildesiden har endret seg. Feil i geokodingen stopper ikke resten av importen.

## Fra kilderad til quiz

[Parseren](pipeline/parse.ts) deler en rad i flere quizer når den kan koble
klokkeslett og sjangre entydig. Bare lenken i pubfeltet blir `venue.url`.
Kildens `broken_link` blir `urlBroken`, unntatt for Facebook-lenker som
lenkesjekkeren ikke kan vurdere pålitelig.

[ID-ene](pipeline/slug.ts) bygger på stedsnavn og pubnavn. Quiz-ID-en inkluderer
også normalisert ukedag og klokkeslett. Ved kollisjon prøver vi først å skille
quizene på gjentakelsestype. Endrer du ID-reglene, må du også sjekke nøklene i
[data/geocache.json](data/geocache.json) og [data/overrides.json](data/overrides.json).

Overstyringer brukes etter kommuneoppslag og geokoding. Bruk dem til å rette
avledede data, for eksempel et feilplassert punkt. Meld feil i selve quizplanen
til <admin@norgesquizforbund.no> slik at neste import får med rettelsen.

Når en pub eller quiz forsvinner fra kilden, får den `stale: true`. Quizen
beholder `lastSeen` og vises under «Ikke lenger oppført» på pub- og stedssidene.
Da virker delte lenker fortsatt uten at quizen dukker opp i kalenderen.

### Datoer og sjangre

[Importen](pipeline/recurrence.ts) beholder kildeteksten i `recurrence.raw`.
[Kalenderen](src/lib/occurrence.ts) bruker regelen til å beregne datoer.
Selv en entydig regel (`certain`) er ingen bekreftelse fra arrangøren.

| `recurrence.kind` | Visning |
| --- | --- |
| `weekly` | Hver uke på angitt ukedag. |
| `monthly-nth`, `last-of-month` | På angitt ukedag og plass i måneden, for eksempel siste fredag. |
| `biweekly` | I oddetalls- eller partallsuker når `weekParity` er kjent. Ellers på riktig ukedag med «Sjekk selv». |
| `irregular` | Under «Uten sikker dato» med kildens ord, utenfor trefftallet. |

Forbehold i ukedags- eller sjangerfeltet kan gi «Sjekk selv» (`likely`). For eksempel
kan sjangeren «Musikkquiz (én gang i måneden)» stå på en rad som bare sier «Lørdag».
Hvis [testen av datasettet](src/lib/__tests__/dataset.test.ts) finner en ukjent formulering,
sjekk om parseren eller reglene for forbehold bør endres. Legg bare vurderte unntak
med begrunnelse i `REVIEWED`.

`category` beholder originalteksten. `categoryNorm` kan inneholde flere sjangre,
så «Allmenn/film/musikk» gir treff på alle tre, men teller som én quiz.
Ukjent klokkeslett (`time: null`) vises som «Tidspunkt ikke oppgitt».

## Steder og koordinater

`kommune` inneholder kildens stedsnavn, for eksempel Greåker i Sarpsborg.
`pnpm run pipeline kommuner` kobler nye navn til [kommuneregisteret](data/kommuner.json)
og lagrer resultatet i [data/kommune-alias.json](data/kommune-alias.json).
Kjente navn beholdes. Bruk `--refresh-register` for å hente registeret på nytt.

Importen legger til `kommuneNr`, `kommuneName` og `fylkeNow` når de er kjent.
[Fylkesinndelingen](src/lib/place.ts) bruker `fylkeNow` hvis det finnes, ellers
kildens `fylke`. Oppslaget skjer per sted fordi ett tidligere fylke kan være delt
mellom flere av dagens fylker.

[Geokodingen](pipeline/geocode.ts) prøver kildene i denne rekkefølgen:

1. Kartverkets adressesøk hvis navnet inneholder en adresse (`addressHint`).
2. OpenStreetMap via Overpass, med [navnesøk](pipeline/venuematch.ts) per kommune.
3. Kartverkets stedsnavnsøk.
4. Et felles punkt hvis utvalget har høyst tre puber i samme kommune.
   `geoConfidence: low` angir bare kommunen, ikke hvor puben ligger.

`--only-new` velger puber som mangler i `data/geocache.json`. `--limit=N` stopper
etter N nye treff. Overpass-svar i `raw/osm/` lagres bare lokalt.

## Datakilder og lisenser

Bunnteksten viser alltid Norges Quizforbund og kildens oppdateringsdato
(`sourceUpdatedAt`) når den er kjent. `generatedAt` er tidspunktet for vår import.
Quizoversikten har ingen uttrykt lisens.

[dataCredits()](src/lib/attribution.ts) velger kreditering ut fra `geoSource` for
puber med både bredde- og lengdegrad. [Bunnteksten](src/layouts/Base.astro) lenker
til kildene og lisensene og opplyser: «Koordinatene er bearbeidet av oss.»

| `geoSource` | Kreditering |
| --- | --- |
| `osm` | OpenStreetMap og Kartverket |
| `address`, `kartverket`, `centroid` | Kartverket |
| `manual` | Ingen ekstern kilde for egne koordinater |

### OpenStreetMap (ODbL 1.0)

Vi bruker den norske oversettelsen av «© OpenStreetMap contributors»:
[© OpenStreetMap-bidragsytere](https://www.openstreetmap.org/copyright).
Vi velger ett treff per pub og lagrer koordinatene i `data/geocache.json`.
Den avledede databasen omfattes av [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

### Kartverket / Geonorge (NLOD 2.0)

NLOD 2.0 punkt 5 «Navngivelse» sier at når lisensgiver ikke har spesifisert noe annet,
skal man normalt oppgi:

> «Inneholder data under Norsk lisens for offentlige data (NLOD) tilgjengeliggjort av
> [navnet på lisensgiver]»

Lisensgiver er [Kartverket](https://www.geonorge.no/). [NLOD 2.0](https://data.norge.no/nlod/no/2.0)
krever at vi opplyser om endringer og lenker til kilden og lisensen når det er praktisk mulig.
Vi krediterer også Kartverket for `osm` fordi vi bruker kommunegrenser fra Geonorge
til å avgrense Overpass-søk og kontrollerer treff mot Kartverkets kommuneoppslag.

### Legg til en ny koordinatkilde

Dokumenter lisensen og den nødvendige ordlyden her først. Legg deretter til
`geoSource` i [skjemaet](pipeline/schema.ts) og i `GEO_CREDITS` i
[attribution.ts](src/lib/attribution.ts). Oppdater [testene for kreditering](src/lib/__tests__/attribution.test.ts).
En ukjent kilde gir en advarsel uten å stoppe bygget, så sjekk bunnteksten før publisering.
