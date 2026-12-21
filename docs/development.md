# Miten kehitän ja testaan sovellusta?

Aloitan yleensä selaimesta. Puhelimessa huomaan eri asioita, kuten peittääkö näppäimistö tallennuspainikkeen tai vaihtuuko välilehti vahingossa, kun siirrän painovalitsinta. Esimerkiksi pyyhkäisyn [suunta ja tunnistusrajat](../src/ui/tabSwipe.ts) ovat yhteiset, mutta [selain](../src/ui/SwipeScreen.web.tsx) ja [puhelinsovellus](../src/ui/SwipeScreen.tsx) lukevat eleet eri tavoilla.

## Paikallinen kokeilu

Käytän Node.js 24:ää. Käynnistän selaindemon projektin juuresta näillä komennoilla.

```sh
npm ci
npm run web
```

Ilman [tutkimushaun palvelinta](chat-development.md) sovellusta voi kokeilla paikallisesti. Kysymyksen lähetys ilmoittaa silloin puuttuvasta palveluosoitteesta.

Puhelintestissä käytän komentoa `npx expo start --go` ja avaan kehityspalvelimen QR-koodin Expo Golla. Jos lähiverkon kautta ei synny yhteyttä, vaihtoehtona on `npx expo start --go --tunnel`. Pidän tunnelin osoitteen yksityisenä ja suljen palvelimen kokeilun jälkeen.

## Mitä testaan?

- [Painokorttien testit](../__tests__/dose-settings.test.ts) vertaavat oletusasetuksilla näkyviä lääkerivejä kaikkiin 28 painokorttiin. Vertailu löytää ohjelmointivirheitä, mutta se ei vahvista alkuperäisten arvojen oikeellisuutta.
- [Laskurin testi](../__tests__/calculator-flow.test.tsx) kokeilee epäonnistunutta tallennusta, uutta yritystä ja saman kortin päivittämistä.
- [Tutkimushaun palvelintestit](../server/tests/research.test.mjs) käyttävät hallittuja esimerkkivastauksia. [Tallennustestit](../__tests__/research-memory.test.tsx) seuraavat lähdetietojen säilymistä kortilla.
- [Cloudflaren testit](../cloudflare/runtime.test.mjs) ajavat koodia myös Workerin omassa ajoympäristössä.

Alla ovat samat tarkistukset, joita käytän [GitHub Actionsissa](../.github/workflows/quality.yml). Juuren riippuvuuksien lisäksi myös Cloudflarella on omat riippuvuutensa.

```sh
npm ci --prefix cloudflare
npm run format:check
npm run lint
npm run typecheck
npm test
npm run test:server
npm run build:web
npm run check --prefix cloudflare
npm run test:runtime --prefix cloudflare
```

## Mitä GitHubiin viety muutos tekee?

Muutosehdotus käynnistää laatutarkistukset. Kun muutos päätyy `main`-haaraan, [Pages](../.github/workflows/pages.yml) kokoaa selainversion erillisessä työnkulussa. Vain Pages-koonti käyttää polkua `/anestesiahelppi`. Onnistuneiden laatutarkistusten jälkeen [mobiilipäivitys](mobile-preview.md) lähtee yhteensopiville testiversioille. [Hakupalvelin](cloudflare-deployment.md) julkaistaan erikseen.

Alkuperäisiä valintojani kuvaavat [Expo ja React Native](decisions/0001-expo-react-native.md) sekä [tutkimushaku ja paikallinen tallennus](decisions/0002-source-chat-memory.md).
