# Mitä Omiin pinoihin tallentuu?

Halusin löytää samasta paikasta sekä itse kirjoittamani tekstit että asiat, joihin haluan palata myöhemmin. Kortin tyyppi kertoo, mistä sen sisältö on peräisin.

| Kortti               | Mitä tallennuksessa säilyy?                       | Mitä voin muuttaa?                                                                                                                    |
| -------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Oma muistiinpano     | Oma teksti ja siitä muodostettu otsikko           | Otsikko ja teksti ovat muokattavissa.                                                                                                 |
| Tutkimushaun vastaus | Kysymys, vastaus ja lähdetiedot tallennushetkellä | Oma muokkaus näkyy erikseen. **Näytä alkuperäinen vastaus** avaa tallennetun vastauksen viitteineen.                                  |
| Laimennus            | Syötteet ja laskentavaiheet                       | **Avaa laskurissa** vie laskelman muokattavaksi. Kortilla näkyy uusin tallennettu laskelma. **Näytä oma teksti** avaa oman merkinnän. |

Kun päivitän laskelman, kortin esikatselu ja kopiointi käyttävät uusinta tallennettua tulosta. Oma tekstini säilyy erikseen. Siihen itse kirjoittamani luvut eivät päivity laskurin mukana. Laskelman näyttö muodostuu tallennetuista syötteistä nykyisellä [laskentakoodilla](../src/dilution/model.ts). Tallennettu tutkimusvastaus puolestaan ei päivity, vaikka verkkolähde muuttuisi.

Jos tallennetun laimennuksen syötteet ovat puutteelliset, kortti kertoo siitä. Silloin en voi avata laskelmaa laskurissa tai kopioida sitä tuloksena. Oma merkintä on yhä luettavissa, ja muut kortit toimivat normaalisti. Viallisen kortin voi poistaa erillisellä vahvistuksella.

## Korttien järjestäminen

Pinoja voi luoda, nimetä uudelleen ja poistaa. Pinon poistossa kortit siirtyvät Järjestämättömiin. Yksittäisen kortin poistolla on oma vahvistuksensa. Avattua korttia voi siirtää pinossa ylös tai alas tai toiseen pinoon. Kortti- ja listanäkymän valinta tallentuu erikseen.

## Mitä tapahtuu, jos tallennus epäonnistuu?

[MemoryProvider](../src/memory/context.tsx) ottaa uuden tilan käyttöön vasta onnistuneen kirjoituksen jälkeen. Esimerkiksi oman tekstin tallennusvirheessä luonnos jää näkyviin ja aiempi kortti säilyy. [Muokkaustestit](../__tests__/saved-editing.test.tsx) kattavat myös peruutuksen ja uudelleenavaamisen.

Käytän selaimessa [localStoragea](../src/memory/storage.web.ts) ja puhelinsovelluksessa [Expo SQLiteä](../src/memory/storage.ts). Kortit eivät synkronoidu laitteesta toiseen. Selaindatan tyhjennys tai sovelluksen poistaminen voi hävittää paikalliset tiedot.
