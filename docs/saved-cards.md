# Mitä Omiin pinoihin tallentuu?

Halusin löytää samasta paikasta sekä itse kirjoittamani tekstit että asiat, joihin haluan palata myöhemmin. Kortin tyyppi kertoo, mistä sen sisältö on peräisin.

| Kortti               | Mitä tallennuksessa säilyy?                       | Mitä voin muuttaa?                                                                                                           |
| -------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Oma muistiinpano     | Oma teksti ja siitä muodostettu otsikko           | Otsikko ja teksti ovat muokattavissa.                                                                                        |
| Tutkimushaun vastaus | Kysymys, vastaus ja lähdetiedot tallennushetkellä | Oma muokkaus näkyy erikseen. **Näytä alkuperäinen vastaus** avaa tallennetun vastauksen viitteineen.                         |
| Laimennus            | Syötteet ja laskentavaiheet                       | **Avaa laskurissa** vie laskelman muokattavaksi. Kortin oma teksti on erillinen, ja **Näytä laskurin tulos** avaa laskelman. |

Omassa muokkauksessa oleva teksti säilyy, vaikka lasken laimennuksen uudelleen. Siihen itse kirjoittamani luvut eivät päivity laskurin mukana. Laskelman näyttö muodostuu tallennetuista syötteistä nykyisellä [laskentakoodilla](../src/dilution/model.ts). Tallennettu tutkimusvastaus puolestaan ei päivity, vaikka verkkolähde muuttuisi.

## Korttien järjestäminen

Pinoja voi luoda, nimetä uudelleen ja poistaa. Pinon poistossa kortit siirtyvät Järjestämättömiin. Yksittäisen kortin poistolla on oma vahvistuksensa. Avattua korttia voi siirtää pinossa ylös tai alas tai toiseen pinoon. Kortti- ja listanäkymän valinta tallentuu erikseen.

## Mitä tapahtuu, jos tallennus epäonnistuu?

[MemoryProvider](../src/memory/context.tsx) ottaa uuden tilan käyttöön vasta onnistuneen kirjoituksen jälkeen. Esimerkiksi oman tekstin tallennusvirheessä luonnos jää näkyviin ja aiempi kortti säilyy. [Muokkaustestit](../__tests__/saved-editing.test.tsx) kattavat myös peruutuksen ja uudelleenavaamisen.

Käytän selaimessa [localStoragea](../src/memory/storage.web.ts) ja puhelinsovelluksessa [Expo SQLiteä](../src/memory/storage.ts). Kortit eivät synkronoidu laitteesta toiseen. Selaindatan tyhjennys tai sovelluksen poistaminen voi hävittää paikalliset tiedot.
