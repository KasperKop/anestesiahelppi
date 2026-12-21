# Miten tutkimushaku muodostaa vastauksen?

Halusin tehdä näkyväksi sen, mitä tapahtuu suomenkielisen kysymyksen ja lyhyen vastauksen välissä. Siksi vastauksesta voi avata hakusanat, hakujen onnistumisen ja viitteisiin liittyvät tekstikatkelmat.

## Yhden kysymyksen matka

1. [Sovellus](../src/chat/client.ts) lähettää kirjoitetun kysymyksen palvelimelle. Mukaan ei liitetä painoa, aikaisempia viestejä tai tallennettuja kortteja.
2. [Hakusanojen muodostus](../server/research.mjs) lähettää kysymyksen Groqille. Mallina on `openai/gpt-oss-120b`. Sitä pyydetään rajaamaan haku yleisiin oppimiskysymyksiin ja tuottamaan lyhyt englanninkielinen haku. Rajaus voi epäonnistua. Demoon ei kuulu potilastietoja.
3. Palvelin tekee haut neljästä ennalta valitusta palvelusta. Se yhdistää päällekkäiset löydökset ja valitsee käyttöön sopivia tekstejä. Pelkkä otsikko ei riitä.
4. Jos katkelmia löytyi, [tiivistystoiminto](../server/chat.mjs) antaa mallille kysymyksen ja valitut katkelmat. Malli palauttaa otsikon, suomenkielisen vastauksen ja käyttämiensä katkelmien tunnisteet.
5. Palvelin tarkistaa, että tunnisteet löytyvät hausta, ja muodostaa viitteet itse. [Vastauskortti](../src/chat/AnswerCard.tsx) näyttää lähdetiedot **Näytä lähteet** -painikkeesta.

Tarkistus vastaa kysymykseen _”Oliko viitattu katkelma mukana haussa?”_ Vielä jää lukijan arvioitavaksi, tukeeko katkelma mallin väitettä. [Yhdessä kokeilussani](chat-evaluation.md) tämä ero tuli erityisen hyvin esiin.

## Mitä eri palveluista haetaan?

| Palvelu        | Miten käsittelen tuloksia?                                                                                                        |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| PubMed         | Enintään neljän julkaisun otsikko ja tunnistetiedot. PubMedin abstraktitekstiä ei kopioida mallille.                              |
| Europe PMC     | Enintään kuusi avointa tulosta. Tiivistykseen valitaan vain abstrakteja, joille tunnistetaan CC BY tai CC0.                       |
| DOAJ           | Enintään kuusi tulosta. Käytän CC0-metatietoihin sisältyviä abstrakteja. Kustantajan kokotekstiä ei haeta.                        |
| WikiAnesthesia | Enintään kolmen sivun teksti. Mukaan voi päästä kaksi enintään 5 500 merkin alkuosaa. Tyhjät sivut ja lähdeluettelot jäävät pois. |

Yhdistän samoja julkaisuja PMID- ja DOI-tunnisteilla. Tiivistykseen voi päästä wikiotteiden lisäksi enintään kolme 120–6 000 merkin tutkimustiivistelmää. Koodi suodattaa tunnistamiaan peruutus-, huolenilmaisu- ja ennakkojulkaisumerkintöjä. Kaikki merkinnät eivät välttämättä näy hakutiedoissa.

Valikoima riippuu hakusanoista, tulosjärjestyksestä, saatavilla olevista teksteistä ja niiden käyttöehdoista. Haku ei käy läpi kaikkea tutkimuskirjallisuutta eikä aseta hoitosuosituksia automaattisesti etusijalle. Wikiartikkelin ja tutkimustiivistelmän erotan lähdetiedoissa.

## Milloin vastausta ei synny?

- Jos malli rajaa kysymyksen haun ulkopuolelle, lähdepalveluihin ei lähetetä hakua. Annoskysymykset ja potilaskohtaiset ohjeet on rajattu pois mallille annetussa ohjeessa.
- Jos hausta puuttuu sopiva tekstikatkelma, palvelin voi kertoa tuen puuttumisesta ilman toista mallikutsua. Se ei tarkoita, ettei aiheesta olisi tutkimusta.
- Jos yksi lähdepalvelu ei vastaa, muiden tuloksia voi silti käyttää. Kaikkien hakujen epäonnistuminen näkyy palveluvirheenä.
- Jos mallin vastauksessa on tuntematon katkelmatunniste, palvelin hylkää vastauksen.

## Miten olen rajannut vastausta?

Mallin ohjeessa tavoittelen lyhyttä suomenkielistä tiivistelmää. **Lyhyesti** kertoo ydinasian. **Käytännössä** ja **Huomioi** täydentävät sitä vain silloin, kun katkelmista löytyy niille tukea. Tavallinen tavoite on 60–150 sanaa. Mallin noudattama rakenne ja vastauksen oikeellisuus ovat eri asioita.

Yhdestä kysymyksestä syntyy enintään kaksi mallikutsua. Hakusanoille varataan 10 sekuntia, yksittäiselle lähdepyynnölle 12 sekuntia ja tiivistykselle 20 sekuntia. Asiakas odottaa yhteensä enintään 65 sekuntia. Lähdepalvelun vastauksen kokoraja on 600 000 tavua. Palvelin ei seuraa uudelleenohjauksia. [Yhteinen käyttöraja ja tietojen käsittely](cloudflare-deployment.md)

## Lähdemerkinnät ja tallennus

WikiAnesthesiaan perustuvan tekstin yhteydessä näytän versiolinkin, tekijähistorian, hakuajan sekä tiedon tekoälyllä tehdystä lyhentämisestä ja kääntämisestä. Merkintä perustuu [WikiAnesthesian CC BY-SA 4.0 -lisenssitietoon](https://wikianesthesia.org/wiki/WikiAnesthesia:General_disclaimer). Samalla sivulla mainitaan myös henkilökohtainen käyttö. Käyttöehtojen soveltuvuus laajempaan käyttöön vaatii erillisen tarkistuksen.

[Omiin pinoihin](saved-cards.md) tallennettu vastaus säilyttää senhetkiset viitteet. Uusi tutkimus tai muutos wikiartikkelissa ei päivitä vanhaa korttia.

[PubMed E-utilities](https://www.ncbi.nlm.nih.gov/books/NBK25497/) · [PubMedin käyttöehdot](https://www.ncbi.nlm.nih.gov/About/disclaimer.html) · [Europe PMC](https://europepmc.org/RestfulWebService) · [DOAJ](https://doaj.org/docs/faq/) · [Groqin rakenteiset vastaukset](https://console.groq.com/docs/structured-outputs)
