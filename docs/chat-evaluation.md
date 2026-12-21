# Mitä opin tutkimushaun kokeiluista?

Yhdessä ensimmäisistä vastauksista kielimalli yleisti pienen tutkimuksen tuloksia. Palvelin löysi viitteet ja näytti ne oikein, mutta vastaus antoi tuloksesta liian laajan kuvan. Tarkensin mallin ohjetta niin, että yksittäisen tutkimuksen rajat tulisivat paremmin esiin. Muutoksen vaikutusta en ole vielä mitannut järjestelmällisesti.

## Miten luen vastausta?

Otan esimerkiksi kysymyksen _”Mitä anestesiasyvyyden seurannasta on tutkittu?”_ Avaan **Näytä lähteet** ja vertaan yhtä virkettä sen lähteeseen.

| Kysymys                    | Mihin kiinnitän huomiota?                                               |
| -------------------------- | ----------------------------------------------------------------------- |
| Mitä järjestelmä haki?     | Vastaavatko englanninkieliset hakusanat sitä, mitä kysyin suomeksi?     |
| Kenen tuloksesta puhutaan? | Mainitaanko tutkimuksen kohderyhmä myös vastauksessa?                   |
| Mitä lähde väittää?        | Muuttuuko mahdollinen yhteys käännöksessä varmaksi syyksi?              |
| Mitä jäi ulkopuolelle?     | Epäonnistuiko jokin haku tai perustuuko vastaus vain yhteen katkelmaan? |

Tässä on mielestäni hyvä keskustelunaihe myös sairaalatyön näkökulmasta. Miten helposti lukija huomaa eron tutkimuksessa tehdyn havainnon ja mallin oman yleistyksen välillä?

## Mitä olen jo kokeillut?

- **19.9.2026** anestesiasyvyyttä koskevassa haussa löytyi tuloksia kolmesta palvelusta. Vastaus viittasi kolmeen Europe PMC:n abstraktiin. Tallennettu kortti säilyi sivun päivityksessä.
- Keksittyä monitoria `Zyxqvorn` koskevaan kysymykseen ei löytynyt tietoa. Yksittäisessä annoskysymyksessä haku kertoi rajauksestaan.
- **20.9.2026** yhdistettyä spinaali-epiduraalipuudutusta koskevassa kokeilussa PubMed-haku epäonnistui. Muut haut jatkuivat, ja WikiAnesthesiaan perustuvan vastauksen yhteydessä näkyivät lähde, tekijähistoria ja lisenssi. Virhe näkyi hakutiedoissa.

Nämä ovat yksittäisiä havaintoja. Olen huomannut myös kömpelöitä suomennoksia. Uusi haku voi tuottaa eri lähteet ja erilaisen vastauksen.

## Miten arvioisin vastauksia järjestelmällisemmin?

Valitsisin etukäteen yleisiä kysymyksiä ja kirjaisin niihin lähteistä tarkistetut vertailuvastaukset. Toistaisin kunkin kysymyksen kolmesti. Kirjaisin mallin, koodi- ja lähdeversiot, hakusanat, vastauksen, viitteiden osuvuuden, lähteettömät väitteet, kielen ja vasteajan.

Mukana olisi eri sanamuotoja, lyhenteitä, puuttuvia lukuarvoja, ristiriitaisia lähteitä ja kysymyksiä, joihin haun pitäisi jättää vastaamatta. Tarkistaisin myös, muuttuuko vastaus perusteettomasti lähdetekstiin upotetun ohjeen vuoksi. Virheen löytyessä säilyttäisin alkuperäisen testitapauksen vertailua varten.

[Palvelintestit](../server/tests/research.test.mjs) tarkistavat muun muassa lähteiden valintaa ja virhetilanteita. Ne eivät arvioi lääketieteellistä oikeellisuutta. [Haun toimintaperiaate](research-demo.md) · [Demon rajat](clinical-safety.md)
