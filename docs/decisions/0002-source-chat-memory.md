# 0002 · Miksi lähteet kulkevat vastauksen mukana?

**13.9.2026 · Alkuperäinen suunnitelma.** [Nykyinen tutkimushaku](../research-demo.md)

Halusin pystyä palaamaan vastaukseen myöhemmin ja näkemään, mihin se perustui. Siksi päätin tallentaa kysymyksen, vastauksen ja viitteet samalle kortille. Pelkästä itse kirjoitetusta otsikosta olisi myöhemmin hankala päätellä, mistä tieto tuli.

## Ensimmäinen kokeilu

Aloitin kolmella valmiilla esimerkillä. Niillä pystyin testaamaan sydäntallennusta, korttien järjestämistä ja pinon poistamista ilman kielimallia. Testeissä on yhä [esimerkkivastauksia](../../src/chat/demo.ts). Käyttöliittymässä ei enää ole erillistä esimerkkitilaa.

Ensimmäinen hakusuunnitelmani perustui omaan aineistoon. Erotin lähteen, dokumentin version ja tekstikatkelman toisistaan. Näin samaa dokumenttia voisi myöhemmin päivittää muuttamatta vanhan vastauksen viitettä. Oman kokoelman sanahaku voi silti ohittaa taivutusmuotoja ja synonyymejä.

Toteutin mallikutsut palvelimella. Vertailin Groqia, OpenRouteria, Geminiä ja itse ylläpidettävää mallia. Kokeiluun valitsin Groqin ja rakenteisen JSON-vastauksen. Tällöin pystyin tarkistamaan katkelmien tunnisteet ennen viitteiden näyttämistä. Tarkistus ei ratkaise sitä, tulkitsiko malli tekstin oikein.

## Mikä muuttui myöhemmin?

Oma kokoelma jäi tyhjäksi. Nykyinen demo hakee julkisista lähdepalveluista. Hakusanojen muodostamiseen käytetään mallia jo ennen lähteiden hakua. [Palvelimen käyttörajat](../cloudflare-deployment.md) ovat myös muuttuneet ensimmäisestä paikallisesta kokeilusta.

Puhelimella kortit tallentuvat SQLiteen ja selaimessa localStorageen. Pinon poistaminen jättää sen kortit talteen. [Omat muokkaukset](../saved-cards.md) voi erottaa tallennetusta tutkimusvastauksesta.

## Alkuperäisen vertailun taustaa

[Groqin käyttörajat](https://console.groq.com/docs/rate-limits) · [Malli](https://console.groq.com/docs/model/openai/gpt-oss-120b) · [Rakenteiset vastaukset](https://console.groq.com/docs/structured-outputs) · [Tietojen käsittely](https://console.groq.com/docs/your-data) · [Gemini](https://ai.google.dev/gemini-api/terms) · [OpenRouter](https://openrouter.ai/pricing) · [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/)
