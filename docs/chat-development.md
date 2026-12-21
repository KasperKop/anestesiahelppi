# Tutkimushaun paikallinen toteutus

Selaindemo ja mobiiliversio käyttävät [Cloudflare Workeria](cloudflare-deployment.md). Paikalliseen kokeiluun tein [Node.js-palvelimen](../server/index.mjs), joka käyttää samoja hakutoimintoja. Molemmissa mallikutsut tapahtuvat palvelimella.

## Kaksi eri asetusta

| Tiedosto                                                        | Mitä olen määrittänyt siellä?                                                                                           |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [`.env.example`](../.env.example) → `.env`                      | Sovelluksen julkinen palvelinosoite `EXPO_PUBLIC_CHAT_API_URL=http://localhost:8787/chat` paikalliseen selainkokeiluun. |
| [`server/.env.example`](../server/.env.example) → `server/.env` | Palvelimen oma `GROQ_API_KEY` ja valinta `RESEARCH_ENABLED=true` julkisten lähteiden hakua varten.                      |

Oikeat asetustiedostot jäävät Gitin ulkopuolelle. Avainta ei tule sovelluksen julkisiin muuttujiin. Jos palvelimen osoite puuttuu, tutkimushaku ilmoittaa siitä. Muistiinpanot ja tallennetut kortit toimivat silti.

Asennan juurihakemiston riippuvuudet komennolla `npm ci`. Käynnistän sitten palvelimen ja selainversion eri päätteissä.

```sh
npm run server
```

```sh
npm run web
```

Palvelimen oletusosoite on `127.0.0.1:8787`. Puhelimessa `localhost` viittaa puhelimeen itseensä. Laitetestissä tarvitaan puhelimesta saavutettava osoite ja sitä vastaavat `HOST`- ja `ALLOWED_ORIGINS`-asetukset. Julkisten muuttujien vaihdon jälkeen käynnistän Expon uudelleen.

## Mitä pyyntö sisältää?

[Asiakas](../src/chat/client.ts) lähettää osoitteeseen `POST /chat` yhden JSON-kentän. Kysymys saa olla 1–1 000 merkkiä pitkä. Aiemmat viestit, painovalinta ja muistiinpanot eivät kulje mukana.

```json
{ "question": "Mitä anestesiasyvyyden seurannasta on tutkittu?" }
```

## Oma lähdekokoelma on erillinen kokeilu

Paikallisen esimerkkitiedoston oletus `RESEARCH_ENABLED=false` valitsee [oman lähdekokoelman](../server/data/corpus.json). Se on tyhjä, joten haku päättyy ilman mallikutsua. [Julkisten lähteiden haussa](research-demo.md) ensimmäinen mallikutsu tehdään jo hakusanoja varten.

Oman kokoelman [hakukoodi](../server/chat.mjs) yhdistää kolme tietuetta.

| Tietue      | Mihin sitä tarvitaan?                                                                                                |
| ----------- | -------------------------------------------------------------------------------------------------------------------- |
| `sources`   | Lähteen tunniste, nimi, aktiivisuus ja käyttöoikeus (`usageRights`).                                                 |
| `documents` | Lähteeseen sidottu versio, otsikko, HTTPS-osoite, tarkistuksen tila, tarkistaja sekä `reviewedAt` ja `nextReviewAt`. |
| `chunks`    | Dokumenttiversioon sidottu yksilöllinen katkelma, sijainti, enintään 4 000 merkin teksti ja hakusanat.               |

Ajatuksena on, että uuden version voi erottaa vanhasta ja vanhentunut tarkistus sulkee tekstin hausta. Koodiin kirjattu tarkistajan nimi ei yksin osoita, että sisältö olisi arvioitu. Kokoelman muutos edellyttää paikallisen palvelimen uudelleenkäynnistystä tai Workerin uutta julkaisua.

[Alkuperäinen suunnitelma](decisions/0002-source-chat-memory.md) · [Testit](development.md) · [Vastausten arviointi](chat-evaluation.md)
