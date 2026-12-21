# Tutkimushaun palvelin

Selaindemo ja puhelinsovellus lähettävät kysymykset samaan Cloudflare Workeriin. Valitsin erillisen palvelimen, jotta Groq-avain pysyy palvelimella ja jotta voin rajata koko demon yhteistä käyttöä.

- [worker.mjs](worker.mjs) yhdistää pyynnön käsittelyn ja käyttörajan tallennuksen.
- [handler.mjs](handler.mjs) tarkistaa pyynnön, varaa paikan kiintiöstä ja valitsee hakutavan.
- [wrangler.jsonc](wrangler.jsonc) sisältää julkaisuasetukset. Tässä versiossa sekä chat että julkisten lähteiden haku ovat käytössä.
- [server/research.mjs](../server/research.mjs) ja [server/chat.mjs](../server/chat.mjs) ovat yhteisiä paikallisen Node.js-palvelimen kanssa.

[Julkaisu, käyttörajat ja tietojen käsittely](../docs/cloudflare-deployment.md) · [Mistä vastaus syntyy?](../docs/research-demo.md)
