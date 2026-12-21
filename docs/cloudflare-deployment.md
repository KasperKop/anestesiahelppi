# Tutkimushaku Cloudflaressa

Julkaisen selainversion GitHub Pagesissa. Tutkimushakua varten käytän erillistä Cloudflare Workeria. Se kutsuu samoja hakutoimintoja kuin [paikallinen Node.js-palvelin](chat-development.md). Tämä jako pitää Groq-avaimen palvelimella.

## Mitä yhdestä kysymyksestä tallentuu?

[Workerin käyttörajalaskuri](../cloudflare/handler.mjs) tallentaa UTC-päivän, hyväksyttyjen pyyntöjen määrän ja seuraavan sallitun ajan. Kaikki jakavat saman kiintiön. Vuorokaudessa on 50 pyyntöä ja kahden pyynnön välillä vähintään 60 sekuntia. Varattu pyyntö kuluttaa kiintiötä myös silloin, kun myöhempi haku epäonnistuu. Tiedot säilyvät Durable Objectissa (`global-demo-v1`) prosessin uudelleenkäynnistyksen yli.

Kysymys välitetään Groqille. [Lähdepalvelut](research-demo.md) saavat mallin muodostamat hakusanat. Kysymystä ja vastausta ei tallenneta kiintiölaskuriin. Sovelluksen palvelinkoodi ei kirjaa niitä lokiin, ja Workerin `observability` on asetuksissa pois päältä. Palveluntarjoajien oma käsittely on tästä erillistä. En ole vahvistanut Groq-tilin säilytysasetuksia.

Rajapinta on julkinen. Selainpyynnöissä tarkistetaan alkuperä. Puhelinsovelluksen pyyntö voi tulla ilman `Origin`-otsaketta. Tämä rajaus ei tunnista käyttäjiä.

## Asetukset ja julkaisu

Palvelimen osoite on `https://anestesiahelppi-chat.koponenkasperi8.workers.dev`. Tilatiedot saa pyynnöllä `GET /health` ja kysymys lähetetään pyynnöllä `POST /chat`. Tilatiedoista näkyvät ominaisuuksien kytkimet. Niistä ei vielä selviä, vastaavatko lähdepalvelut.

[Projektin asetuksissa](../cloudflare/wrangler.jsonc) sekä `CHAT_ENABLED` että `RESEARCH_ENABLED` ovat käytössä. Cloudflare Buildsille kirjasin alun perin haaran `feat/cloudflare-chat`, juurihakemiston `cloudflare` ja komennot `npm ci` sekä `npm run deploy`. Seurattava haara määritellään Cloudflaren puolella. GitHubin laatutarkistus tekee pelkän koejulkaisun paikallisesti.

Käytän palvelimen tarkistukseen projektin juuresta seuraavia komentoja.

```sh
npm ci --prefix cloudflare
npm run check --prefix cloudflare
npm run test:runtime --prefix cloudflare
```

Varsinainen julkaisu on erillinen komento `npm run deploy --prefix cloudflare`. Se edellyttää kirjautumista (`npx wrangler login` Cloudflare-hakemistossa). `GROQ_API_KEY` on Workerin salaisuus, jonka voi asettaa komennolla `npm run secret:groq` samassa hakemistossa. Paikallinen Wrangler käyttää tiedostoa `cloudflare/.dev.vars`.

## Jos poistan haun käytöstä

Asetus `CHAT_ENABLED=false` ja uusi Worker-julkaisu sulkevat haun. Pelkkä `RESEARCH_ENABLED=false` vaihtaa haun omaan, tällä hetkellä tyhjään aineistoon.

Selaimen osoite tulee [Pages-työnkulusta](../.github/workflows/pages.yml). Siinä on myös oletusarvo, joten GitHub-muuttujan tyhjentäminen yksin ei poista yhteyttä. Mobiiliversiossa osoite määritellään erikseen [koonnissa](../eas.json) ja [päivityksissä](../.github/workflows/quality.yml).

[Workersin hinnoittelu](https://developers.cloudflare.com/workers/platform/pricing/) · [Durable Objects](https://developers.cloudflare.com/durable-objects/get-started/) · [Workerin salaisuudet](https://developers.cloudflare.com/workers/configuration/secrets/)
