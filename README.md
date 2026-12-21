# Anestesiahelppi

Ensimmäinen harrastus- ja portfolioprojektini: anestesiahoitotyön aiheista syntynyt mobiilikäyttöön suunniteltu sovellus. Olen anestesiahoitaja, ja halusin kokeilla, miten työstä tuttuja tiedonhakuun ja käyttöliittymiin liittyviä ideoita voisi toteuttaa itse suunnitellussa sovelluksessa.

**[Kokeile selaindemoa](https://kasperkop.github.io/anestesiahelppi/)** · [Kehityksen tilanne](docs/roadmap.md) · [Paikallinen käynnistys](docs/development.md)

<img src="docs/images/etusivu.jpeg" width="300" alt="Anestesiahelpin etusivu puhelimella: painovalitsin, tutkimushaku ja neljän kohdan alapalkki." />

> Sovellus on oppimisprojekti, ei potilastyöhön tarkoitettu työkalu. Painokorttien sisältöä ja tekoälyn vastauksia ei ole validoitu kliiniseen käyttöön. Älä syötä potilastietoja.

## Mitä sovelluksella voi tehdä?

- **Painokortti:** valitse paino (3–30 kg) ja avaa kortti. Lääkeryhmiin pääsee suoraan sivun yläosan linkeistä. Asetuksissa voit muuttaa anestesialääkkeiden painokohtaisia annoksia ja palauttaa oletukset.
- **Laimennuslaskuri:** syötä kuiva-aineen tai liuoksen tiedot, lisää tarvittaessa laimennusvaihe ja tallenna laskelma Laimennukset-pinoon.
- **Tutkimushaku ja omat pinot:** kysy lähteistä, tarkista viitteet ja tallenna vastaus. Voit myös kirjoittaa oman muistiinpanon ja järjestää kortit pinoihin.
- **Elvytys ja hätätilanteet:** selaa kolmen ikäryhmän elvytystiivistelmiä ja 12 hätätilannekorttia.

## Mobiiliversion kehitys on alkanut

Selainversion rinnalla olen aloittanut iOS- ja Android-sovelluksen kehittämisen. Käytän kaikilla kolmella alustalla samaa Expo- ja React Native -projektia. Ensimmäisissä iPhone-testeissä kokeilin Expo Golla erityisesti tekstin luettavuutta, näppäimistön toimintaa ja pyyhkäisyä näkymästä toiseen.

Voit kokeilla samaa navigointia puhelimen selaimessa. Pyyhkäise etusivulta vasemmalle avataksesi laskurin tai oikealle päästäksesi omiin pinoihin. Laskurista pääset takaisin etusivulle pyyhkäisemällä oikealle. Alapalkin painikkeet toimivat edelleen.

Siirryin Expo Go -testauksen jälkeen [asennettavien testiversioiden valmisteluun](docs/mobile-preview.md). Androidille teen APK-paketin ja iPhonella jatkan toistaiseksi Expo Golla. Androidin laitetestaus on vielä edessä. Sovellusta ei ole julkaistu App Storessa tai Google Playssa. Selaimen ja puhelinsovelluksen paikalliset tallennukset ovat erillisiä.

## Kokeile näin

1. Valitse etusivulla paino ja paina **Näytä painokortti**.
2. Avaa alapalkista **Laskuri** ja kokeile laimennuksen laskemista omilla esimerkkiarvoilla.
3. Palaa etusivulle, valitse **Luo muistiinpano** ja tallenna teksti. Avaa kortti suoraan tallennuskuittauksesta tai etsi se kohdasta **Omat pinot**.
4. Avaa pino ja kokeile kortti- ja listanäkymää. Sovellus muistaa valinnan tällä laitteella.

Demon yhteinen käyttöraja on 50 pyyntöä vuorokaudessa ja vähintään minuutti pyyntöjen välillä. Tutkimushaku tarvitsee toimivan yhteyden chat-palveluun. Kortit tallentuvat paikallisesti: selaintietojen poistaminen poistaa myös kortit.

## Miksi tein tämän?

Halusin kokeilla, miten anestesiahoitajan työstä lähtenyt idea muuttuu toimivaksi sovellukseksi. Suunnittelin käyttötapaukset ja ulkoasun, kokeilin eri ratkaisuja ja muokkasin kokonaisuutta sen perusteella, mikä tuntui käytössä selkeältä. Toteutuksessa olen käyttänyt apuna ChatGPT:tä ja Codexia.

Tämä on ensimmäinen tällainen projektini, joten opettelen samalla GitHubin käyttöä ja sovelluskehityksen eri vaiheita. Olen pitänyt kehitysvaiheet ja korjaukset näkyvillä issueissa ja pull requesteissa, jotta projektin etenemistä voi seurata.

## Tekniikka

| Osa            | Toteutus                                                                |
| -------------- | ----------------------------------------------------------------------- |
| Käyttöliittymä | Expo, React Native, TypeScript ja Expo Router                           |
| Selaindemo     | GitHub Pages                                                            |
| Chat-palvelin  | Cloudflare Workers; paikalliseen kehitykseen myös Node.js-palvelin      |
| Kielimalli     | Groq, `openai/gpt-oss-120b`                                             |
| Tallennus      | Selaimessa localStorage, natiivisovelluksen toteutuksessa Expo SQLite   |
| Tarkistukset   | TypeScript, ESLint, Prettier, Jest ja palvelintestit GitHub Actionsissa |

Toteutus suosii ilmaisia palvelutasoja. API-avain on palvelimella, eikä sitä sisällytetä sovellukseen tai repoon.

## Käynnistys omalla koneella

Node.js 24:

```sh
npm ci
npm run web
```

Sovelluksen voi käynnistää ilman chat-palvelua. Tutkimushaku tarvitsee `EXPO_PUBLIC_CHAT_API_URL`-asetuksen. Lähdehaun asetukset löytyvät [chatin kehitysohjeesta](docs/chat-development.md).

## Lisätietoa

| Aihe                 | Ohjeet                                                                                                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Projektin eteneminen | [Tehdyt ominaisuudet ja jatkoideat](docs/roadmap.md)                                                                                                              |
| Sovelluksen käyttö   | [Käyttöpolut](docs/user-journeys.md) · [Ulkoasun periaatteet](docs/ui-guidelines.md)                                                                              |
| Kortit ja asetukset  | [Elvytys](docs/resuscitation.md) · [Hätätilanteet](docs/emergency-cards.md) · [Annosasetukset](docs/dose-settings.md) · [Tallennetut kortit](docs/saved-cards.md) |
| Kehittäminen         | [Käynnistys ja tarkistukset](docs/development.md) · [Chatin asetukset](docs/chat-development.md) · [Cloudflare](docs/cloudflare-deployment.md)                    |
| Lähteet ja rajat     | [Chatin toiminta](docs/research-demo.md) · [Vastausten arviointi](docs/chat-evaluation.md) · [Sisällön rajat](docs/clinical-safety.md)                            |

## Lisenssit

Projektin omalle koodille ei ole vielä valittu avointa lisenssiä. Ulkopuolisilla lähdeteksteillä on omat käyttöehtonsa. WikiAnesthesiaan perustuvien tekstien CC BY-SA 4.0 -merkinnät ja tekijätiedot ovat vastauksen lähdetiedoissa. Tämä lisenssi ei koske koko sovelluksen koodia.
