# Selaimesta asennettavaan sovellukseen

Halusin kokeilla samaa käyttöliittymää ensin omalla puhelimellani ja vasta sen jälkeen erillisenä sovelluksena. Näin pystyin muuttamaan pyyhkäisyä ja kokeilemaan näppäimistöä jo ennen ensimmäisen asennuspaketin tekemistä.

| Versio  | Mitä olen kokeillut?                                                                                                                         |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Selain  | GitHub Pages julkaisee selaindemon. Puhelimella sitä voi kokeilla ilman asennusta.                                                           |
| iOS     | Olen testannut sovellusta iPhonella Expo Gossa. Oma allekirjoitettu iPhone-versio on vielä tekemättä.                                        |
| Android | Ensimmäinen APK valmistui EAS Buildissa. Tarkistin paketin saatavuuden ja päivityksen yhteensopivuuden. Fyysinen laitetesti on vielä edessä. |

## Miten päivitys kulkee puhelimeen?

[GitHub Actions](../.github/workflows/quality.yml) julkaisee `main`-haaran muutokset EAS Updaten `preview`-kanavalle laatutarkistusten jälkeen. Yhteys käyttää GitHubin `EXPO_TOKEN`-salaisuutta. Jos se puuttuu, mobiilivaihe ohitetaan. Pelkkä vihreä tarkistusmerkki ei siis vielä kerro, että päivitys on julkaistu.

Ensimmäisessä [onnistuneessa testissä](https://github.com/KasperKop/anestesiahelppi/actions/runs/50770404588) tarkistin myös, että palvelin tarjosi Android-paketin tunnisteella oikeaa päivitystä. Samassa ajossa syntyi iOS-päivitys. Expo Go käyttää kehityspalvelinta, joten iOS-päivityksen julkaisu ei vielä osoita, että se olisi asentunut puhelimeen.

Käytän [Expo Fingerprintiä](../app.json) yhteensopivuuden tunnistamiseen. Kun natiiviosat muuttuvat ja tunniste vaihtuu, tarvitsen uuden asennuspaketin. Samalla tunnuksella ja allekirjoituksella tehtyä versiota voin kokeilla vanhan asennuksen päälle. Sovelluksen poistaminen voi hävittää paikalliset kortit.

## Millä tein testiversion?

[Koontiasetuksissa](../eas.json) on sisäiseen testaukseen tarkoitettu `preview`-profiili. Käytin Android-pakettiin seuraavia komentoja projektin juuressa.

```sh
npm ci
npx eas-cli@28.5.0 login
npx eas-cli@28.5.0 project:info
npx eas-cli@28.5.0 build --profile preview --platform android
```

iPhonen erillistä testiversiota varten tarvitsen tässä jakelutavassa Apple Developer Program -jäsenyyden, rekisteröidyn testilaitteen (`device:create`) ja iOS-koonnin (`build --profile preview --platform ios`).

Seuraavassa Android-kokeilussa minua kiinnostaa, säilyvätkö testimuistiinpano, omat lääkkeet ja asetukset uudelleenkäynnistyksen ja päivityksen yli. Kokeilen myös käynnistystä lentotilassa. Tutkimushaku tarvitsee verkkoyhteyden. Selain, Expo Go ja erillinen sovellus eivät jaa paikallisia tietoja.
