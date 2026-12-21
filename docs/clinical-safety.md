# Mitä demosta voi päätellä?

Olen tehnyt Anestesiahelpin oppiakseni sovelluskehitystä ja kokeillakseni sairaalatyöstä tuttuja käyttöliittymätilanteita. Sovelluksen sisältöä, laskentaa ja vastauksia ei ole validoitu potilastyöhön. **Demoon ei kuulu potilastietoja**, myöskään omiin muistiinpanoihin tai paikallisiin asetuksiin.

## Tiedon alkuperä vaihtelee

- [Painokortit](dose-settings.md) yhdistelevät taulukkoarvoja, laskusääntöjä ja omia asetuksia. Poikkeamavaroitus vertaa syötettä oletukseen. Sen perusteella ei voi arvioida annoksen sopivuutta.
- [Laimennuslaskuri](../src/dilution/math.js) käsittelee syötettyjä lukuja ja yksiköitä. Se ei tarkista valmisteen soveltuvuutta. Kuiva-aineen viemää tilavuutta ei huomioida.
- [Elvytystiivistelmät](resuscitation.md) ja [hätätilannekortit](emergency-cards.md) ovat valikoituja otteita. Mukana on myös annostietoja. Niiden ajantasaisuus ei päivity automaattisesti.
- [Tutkimushaussa](research-demo.md) mallia ohjataan rajaamaan pois annoskysymykset ja potilaskohtaiset ohjeet. Rajaus voi epäonnistua. Viitteen tunnisteen tarkistaminen ei kerro, tukeeko lähde jokaista väitettä.
- [Tallennettu vastaus](saved-cards.md) on kopio yhdestä hausta. Oma muokkaus ja alkuperäinen vastaus voivat poiketa toisistaan.

## Mitä lähtee laitteelta?

Tutkimushaun kysymys kulkee palvelimen kautta Groqille jo hakusanojen muodostamista varten. Rajauspäätös voi siis syntyä vasta kysymyksen lähettämisen jälkeen. Lähdepalvelut saavat hakusanat. Painovalitsimen lukemaa, omia asetuksia ja kortteja ei liitetä kysymykseen. [Palvelimen tietojen käsittely](cloudflare-deployment.md)

Oma [lähdekokoelma](../server/data/corpus.json) on tyhjä. Jos joskus lisään siihen aineistoa, haluan pystyä osoittamaan käyttöoikeuden, version, tarkistajan ja tarkistusajankohdan. [Tarkistuskäytäntö on vielä avoin](https://github.com/KasperKop/anestesiahelppi/issues/8). Potilastyöhön tähtäävä käyttö vaatisi erillisen arvioinnin.
