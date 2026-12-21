# Anestesiahelppi

Olen anestesiahoitaja, ja tämä on ensimmäinen oma sovellusprojektini. Aloitin ajatuksesta tehdä puhelimeen muistilista. Matkan varrella minua alkoi kiinnostaa erityisesti se, miten samassa näkymässä voisi erottaa toisistaan oman muistiinpanon, laskelman ja tekoälyn kirjoittaman vastauksen.

**[Avaa selaindemo](https://kasperkop.github.io/anestesiahelppi/)** · [Miten tutkimushaku toimii?](docs/research-demo.md) · [Mitä olen kokeillut?](docs/roadmap.md)

> Anestesiahelppi on oppimis- ja portfolioprojekti. Sisältöä ja laskentaa ei ole validoitu potilastyöhön. Demossa käytetään vain keksittyjä esimerkkejä. **Älä syötä potilastietoja.**

## Missä tekoäly on mukana?

Käytän tekoälyä kahdella tavalla. **Projektia tehdessäni** olen käyttänyt ChatGPT:tä ja Codexia ideoiden vertailuun, ohjelmointiin ja testaamiseen. Olen itse valinnut, millaisia tilanteita haluan kokeilla, testannut sovellusta puhelimella ja päättänyt, mitkä muutokset otan mukaan.

**Sovelluksessa** kielimallia käyttää tutkimushaku. Se muodostaa kysymyksestä englanninkieliset hakusanat ja kirjoittaa haetuista katkelmista suomenkielisen tiivistelmän. Palvelin kokoaa viitteet hakutuloksista. **Näytä lähteet** avaa myös hakusanat ja tiedot siitä, mitkä haut onnistuivat.

Yhdessä kokeilussa malli yleisti pienen tutkimuksen tuloksia liian pitkälle. Viite oli olemassa, mutta johtopäätös oli lähdettä laajempi. Siksi minusta kiinnostavin kohta demossa on verrata vastausta siihen katkelmaan, johon se perustuu. [Lisää kokeiluista ja niiden rajoista](docs/chat-evaluation.md)

## Miltä sovellus näyttää?

<img src="docs/images/etusivu.jpeg" width="285" alt="Anestesiahelpin etusivu puhelimen kokoisessa selainikkunassa. Painovalitsimen alta voi avata tutkimushaun tai kirjoittaa oman muistiinpanon." />

| Näkymä                                                                       | Mistä tieto tulee?                                                                  |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| [Painokortti](docs/dose-settings.md)                                         | Valittu paino (3–30 kg), sovelluksen taulukot ja laskusäännöt sekä omat asetukset.  |
| [Laimennuslaskuri](docs/user-journeys.md)                                    | Syötetyt arvot ja laskentakoodi. Laskennan vaiheet saa näkyviin tuloksen alta.      |
| [Omat pinot](docs/saved-cards.md)                                            | Omat tekstit, tallennetut laskelmat ja kopiot tutkimushaun vastauksista lähteineen. |
| [Elvytys](docs/resuscitation.md) ja [hätätilanteet](docs/emergency-cards.md) | Sovellukseen kootut tiivistelmät kolmelle ikäryhmälle ja 12 hätätilanteeseen.       |

Painovalinta, laskelmat ja omat muistiinpanot eivät siirry automaattisesti tutkimushakuun. Haku lähettää kirjoitetun kysymyksen palvelimelle ja edelleen Groqille. Hakusanat välitetään lähdepalveluihin. [Tietojen käsittely ja sisällön rajat](docs/clinical-safety.md)

## Esimerkki tutkimushausta

Yksi esimerkkikysymys on _”Mitä anestesiasyvyyden seurannasta on tutkittu?”_ Vastauksesta voi valita yhden väitteen ja verrata sen sanamuotoa alkuperäiseen tutkimustiivistelmään. Keitä tutkimuksessa oli mukana? Käykö sama rajaus ilmi suomenkielisestä vastauksesta?

Demon tutkimushaulla on **kaikille yhteinen käyttöraja**. Pyyntöjen väli on vähintään minuutti ja vuorokauteen mahtuu 50 pyyntöä. Ryhmässä yhden yhteisen haun voi näyttää kaikille samalta näytöltä. Muita näkymiä voi kokeilla kiintiöstä riippumatta.

## Miten olen rakentanut tämän?

Selain, iOS ja Android käyttävät samaa Expo- ja React Native -projektia. Kirjoitan käyttöliittymää TypeScriptillä. Olen testannut iPhonella Expo Gossa esimerkiksi pyyhkäisyä ja näppäimistön toimintaa. Androidille olen tehnyt erillisen asennuspaketin. Sovellusta ei ole julkaistu sovelluskaupoissa.

| Jos kiinnostaa…                               | Koodissa lähtisin tästä                                                                                                                                   |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mitä tutkimushaku lähettää?                   | [Kysymyksen lähetys](src/chat/client.ts) → [haku ja lähteiden valinta](server/research.mjs) → [tiivistys ja viitetunnisteiden tarkistus](server/chat.mjs) |
| Miten painokortti muodostuu?                  | [Painokohtaiset tiedot](src/data/weightCards.ts) ja [omat asetukset](src/settings/model.ts)                                                               |
| Miten laskenta ja näyttö liittyvät toisiinsa? | [Laskenta](src/dilution/math.js), [tulosten muotoilu](src/dilution/model.ts) ja [laskurin näkymä](<app/(tabs)/calculator.tsx>)                            |
| Mitä sydämen painaminen tallentaa?            | [Korttien ja pinojen tietomalli](src/memory/model.ts) ja [tallennuksen testit](__tests__/memory.test.ts)                                                  |

Käynnistän selainversion paikallisesti Node.js 24:llä projektin juuresta.

```sh
npm ci
npm run web
```

Tutkimushaku tarvitsee erikseen [palvelimen osoitteen](docs/chat-development.md). Muut näkymät toimivat ilman chat-palvelua. Tallennukset ovat selain- tai sovelluskohtaisia. Selaindatan tyhjennys voi poistaa omat kortit.

[Kehitys ja testit](docs/development.md) · [Mobiiliversiot](docs/mobile-preview.md) · [Ulkoasu](docs/ui-guidelines.md) · [Cloudflare](docs/cloudflare-deployment.md)

## Lähteet ja käyttöoikeudet

En ole vielä valinnut omalle koodilleni avoimen lähdekoodin lisenssiä. Ulkopuolisten aineistojen käyttöehdot ovat erillisiä. WikiAnesthesiaan perustuvien tekstien yhteydessä näkyvät tekijätiedot ja CC BY-SA 4.0 -merkintä. [Lähdekohtaiset tiedot](docs/research-demo.md)
