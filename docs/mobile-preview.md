# Mobiilisovelluksen testiversiot

Käytän samaa lähdekoodia selaimessa, iOS:llä ja Androidilla. Expo Go sopii kehityksen aikaiseen testaukseen. Erikseen asennettu testiversio käynnistyy ilman kehityspalvelinta. Tutkimushaku tarvitsee verkkoyhteyden.

## Android

1. Asenna riippuvuudet komennolla `npm ci` ja kirjaudu oikealle Expo-tilille komennolla `npx eas-cli@28.5.0 login`.
2. Tarkista projekti komennolla `npx eas-cli@28.5.0 project:info`. Sen pitää olla `@koponnes-team/anestesiahelppi`.
3. Luo asennettava APK komennolla `npx eas-cli@28.5.0 build --profile preview --platform android`. Jaa asennuslinkki vain testaajille.
4. Avaa linkki Android-puhelimella ja asenna sovellus. Tarkista, että sovellus käynnistyy myös lentotilassa ja että testimuistiinpano, omat lääkkeet ja asetukset säilyvät uudelleenkäynnistyksessä.

## iPhone

Jatkan Expo Golla, kunnes käytössä on Apple Developer Program -jäsenyys. Sen jälkeen rekisteröin testipuhelimen komennolla `npx eas-cli@28.5.0 device:create` ja teen sille allekirjoitetun version komennolla `npx eas-cli@28.5.0 build --profile preview --platform ios`. Uusi testilaite pitää sisällyttää allekirjoitusprofiiliin.

## Päivitykset

GitHub Pages julkaisee edelleen selainversion. Kun GitHubin Actions-salaisuus `EXPO_TOKEN` on määritetty, main-haaran onnistuneet laatutarkistukset käynnistävät EAS Update -päivityksen kanavalle `preview`. Ilman salaisuutta mobiilipäivitys ohitetaan ja syy näkyy työn yhteenvedossa. Tunnusta ei tallenneta lähdekoodiin.

Sovellus tarkistaa päivityksiä käynnistyessään. Anna latauksen valmistua ja käynnistä sovellus uudelleen. Tarkista, että muutokset näkyvät ja paikalliset tiedot säilyvät. Expo Go ei seuraa tätä kanavaa.

Käytän yhteensopivuuden tarkistamiseen Expo Fingerprintiä. Jos natiiviriippuvuudet tai alustan asetukset muuttuvat ja tunniste vaihtuu, tee uusi asennuspaketti. Käytä samaa sovellustunnusta ja allekirjoitusta kuin edellisessä asennuksessa. Vältä sovelluksen poistamista, koska siinä voi menettää paikalliset muistiinpanot.

Selain, Expo Go ja erillinen sovellus eivät jaa paikallisia tietoja. Käytä testitietoja. Portfolio-prototyyppi ei ole kliiniseen käyttöön.
