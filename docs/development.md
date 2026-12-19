# Kehittäminen

Olen rakentanut sovellusta vaihe kerrallaan: ensin käyttöliittymä ja painokortit, sitten chat ja tallennetut vastaukset. Kokeilen muutoksia selaindemossa ja tarkennan toteutusta havaintojen perusteella. ChatGPT ja Codex ovat olleet apuna kehityksessä. Tähän olen koonnut käynnistysohjeet ja projektissa käytetyt tarkistukset.

## Paikallinen käynnistys

Käytä Node.js 24:ää. Riippuvuuksien versiot ovat `package.json`- ja lukitustiedostoissa.

```sh
npm ci
npm run web
```

Ilman chatin osoitetta tutkimushaku näyttää palvelun puuttumisesta kertovan virheen. Muistiinpanoja voi silti käyttää. [Chatin kehitysohje](chat-development.md) kertoo palvelimen asetukset.

## Mobiilitestaus

Käytän samaa lähdekoodia selaimessa, iOS:llä ja Androidilla. Asenna riippuvuudet yllä kuvatulla tavalla ja käynnistä kehityspalvelin komennolla `npx expo start --go`. Käytä SDK 58:aa tukevaa Expo Go -versiota. Kirjaudu iPhonella ja komentorivillä (`npx expo login`) samalle Expo-tilille ja avaa QR-koodi puhelimella.

Jos lähiverkko estää yhteyden, käytä komentoa `npx expo start --go --tunnel`. Pidä tunnelin osoite yksityisenä ja sulje palvelin testin jälkeen painamalla Ctrl+C.

Välilehtien järjestys ja pyyhkäisyn tunnistusrajat ovat tiedostossa `src/ui/tabSwipe.ts`. Selain käyttää osoitintapahtumia ja mobiilisovellus natiiveja eleitä. Testaa molemmissa myös pystyselaus, painon säätäminen ja tekstikentät. Hätätilannekorttien selaus toimii erikseen.

GitHub Pages julkaisee päähaaran selainversion. Expo Go lataa kehityspalvelimen version. Sovelluskauppajulkaisut eivät kuulu tähän työnkulkuun.

## Tarkistukset

Aja repon juuresta:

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

Cloudflaren riippuvuudet tarvitaan myös sen ajonaikaisten testien ja lint-tarkistuksen käyttöön. GitHub Actions suorittaa nämä tarkistukset PR:issä ja päähaaran muutoksissa. Automaattiset testit eivät arvioi lääketieteellistä oikeellisuutta tai korvaa laitetestausta.

## Muutosten tekeminen

Pyrin pitämään yhden PR:n yhdessä aiheessa ja kuvaamaan lyhyesti, mitä muuttui, miksi ja miten muutos tarkistettiin. Kirjoitan projektin kuvaukset suomeksi. Työkalujen nimet, koodin tunnisteet ja tekniset virheilmoitukset ovat tarvittaessa englanniksi. Aiemmat englanninkieliset PR:t ovat osa kehityshistoriaa.

Nykyinen Cloudflare Builds seuraa `feat/cloudflare-chat`-haaraa. Siihen viety muutos voi julkaista palvelimen jo ennen PR:n yhdistämistä. GitHub Pages julkaisee selainversion `main`-haarasta. Älä poista tai nimeä palvelinhaaraa uudelleen päivittämättä ensin Cloudflaren asetusta.

## Julkaisu ja tallennus

Selaindemo julkaistaan `.github/workflows/pages.yml`-työnkululla. `GITHUB_PAGES=true` lisää `/anestesiahelppi`-polun vain Pages-koontiin. Paikallinen ja natiivikehitys käyttävät tavallisia polkuja.

Selain tallentaa kortit localStorageen ja mobiilisovellus käyttää Expo SQLiteä. Olen kokeillut käyttöliittymää iPhonella Expo Gossa. Tallennusten säilyminen uudelleenkäynnistyksessä ja Androidin toiminta odottavat vielä laitetestausta. Sovelluskauppajulkaisua tai pilvisynkronointia ei ole.

Tekniset päätökset löytyvät [Expo-päätöksestä](decisions/0001-expo-react-native.md) ja [chatin päätöksestä](decisions/0002-source-chat-memory.md). Ne on säilytetty alkuperäisinä päivättyinä muistiinpanoina.
