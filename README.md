# quizkveld

[Finn pubquiz i Norge](https://verdensherredomme.github.io/quizkveld/) i kveld,
i morgen eller de neste sju dagene. Filtrer på sted og sjanger, søk etter et tema
eller [finn en pub](https://verdensherredomme.github.io/quizkveld/steder/).

Datoene er beregnet ut fra [oversikten til Norges Quizforbund](https://www.norgesquizforbund.no/arrangementer/finn-din-pubquiz/).
Send rettelser og tips om nye quizer til <admin@norgesquizforbund.no>.
[Meld tekniske feil på GitHub](https://github.com/verdensherredomme/quizkveld/issues).

## Kjør lokalt

Bruk Node.js 22.12 eller nyere og pnpm-versjonen i [package.json](package.json).

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Åpne <http://localhost:4321/quizkveld/>. Nettstedet bruker [data/quizzes.json](data/quizzes.json)
fra repoet. Du trenger ikke hente nye quizdata for å utvikle eller teste nettstedet.

### Test og bygg

[CI](.github/workflows/ci.yml) kjører disse kommandoene på hver pull request:

```bash
pnpm test
pnpm typecheck
pnpm build
```

Testene og typesjekken dekker både nettstedet og dataimporten. `pnpm build` lager
statiske sider i `dist/` og [sjekker at interne lenker har riktig prefiks](scripts/check-base.mjs).
Kjør `pnpm preview` for å se siste bygg lokalt.

## Kalender og søk

[Kalenderen](src/components/CalendarPage.astro) bruker datoen i `Europe/Oslo` når
Astro bygger sidene. «Denne uka» viser i dag og de neste seks dagene.
[Quizlisten](src/components/Schedule.astro) teller bare treff i den valgte perioden.
Quizer uten sikker dato står for seg selv. På fylkes-, steds- og pubsidene finner
du også faste quizer utenfor perioden.

[Filtervalgene](src/lib/filters.ts) ligger i URL-en, så du kan dele for eksempel
[musikkquizer i Bergen](https://verdensherredomme.github.io/quizkveld/denne-uka/?sted=Bergen&kategori=musikk).

- Uten `sted` viser kalenderen Oslo. `?sted=` viser hele landet.
- Sted, sjanger og søk følger med når du bytter dato. Ukedag gjelder bare i ukevisningen.
- «Nullstill filtre» beholder stedet.

[Filtreringen](src/scripts/filters.ts) skjer i nettleseren. Uten JavaScript vises
hele listen uten filtre. Under [Steder og puber](src/pages/steder/index.astro) kan
du også søke på tidligere fylkesnavn og skrive `tromso` for å finne Tromsø.

## Data og publisering

[Oppdater quizdata](.github/workflows/update-data.yml) kjører daglig kl. 04:00 UTC.
Se [hvordan du oppdaterer quizdata](DATA.md#oppdater-quizdata) og
[hvilke kilder og lisenser vi bruker](DATA.md#datakilder-og-lisenser).

[Publiseringsjobben](.github/workflows/deploy.yml) bygger nettstedet fra `main`
og publiserer det på GitHub Pages. Den starter ved push til `main`, ved manuell
start og etter en vellykket datajobb. Dermed får kalenderen nye datoer også når
quizlisten er uendret.

Nettstedet ligger under `/quizkveld/`. Bruk `href()` for interne sider og `asset()`
for filer i `public/`. Begge ligger i [src/lib/url.ts](src/lib/url.ts) og bruker
`base` fra [astro.config.mjs](astro.config.mjs).
