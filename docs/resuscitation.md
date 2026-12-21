# Elvytystiivistelmät

Kokosin kolme suomenkielistä näkymää, jotta voisin vertailla saman aiheen jäsentämistä eri ikäryhmille. Valittavana ovat vastasyntynyt syntymän yhteydessä, lapset ja aikuiset. Jokaisella ryhmällä on oma sisältönsä. Ryhmän vaihtuessa näkymä palaa alkuun ja lähdealue sulkeutuu.

[Tekstit](../src/resuscitation/guides.json) sisältyvät sovellukseen. Etusivun paino ei muuta niitä, eikä näkymän avaaminen käynnistä kielimallia. Ulkoiset lähdelinkit tarvitsevat verkkoyhteyden.

## Mihin teksti perustuu?

Pohjana olivat ERC Guidelines 2025 -taskukortit (Paediatric Advanced Life Support, Adult Advanced Life Support ja Neonatal Life Support). Projektin muistiinpanojen mukaan sisältöä verrattiin 10.10.2026 myös seuraaviin alkuperäisaineistoihin.

- [Lasten hoitoelvytys](https://www.erc.edu/media/03xnpjmj/gl2025-09-pls-e.pdf)
- [Vastasyntyneen elvytys](https://www.erc.edu/media/rgrn0faa/gl2025-08-nls-e.pdf)
- [Aikuisen hoitoelvytys](https://www.erc.edu/umbraco/api/download-page/download/d01b6e5a-0de7-4b07-913a-58445e8630fc)
- [Alkuperäiset taskukaaviot ja käyttöehdot](https://www.erc.edu/download-centre)

Muokkasin näkymää marraskuussa 2026 puhelimella vieritettäväksi. Lyhensin tekstiä ja jätin osan alkuperäisten kaavioiden yksityiskohdista pois. Tiivistelmät eivät kata kaikkia erityistilanteita tai poikkeuksia. Alkuperäisohjeen päivitys ei muuta sovellusta automaattisesti.

Alkuperäisaineisto © European Resuscitation Council. Suomenkielinen tiivistelmä on oma jäsentelyni, eikä ERC ole hyväksynyt käännöstä. Projektissa ei jaeta alkuperäisiä PDF-tiedostoja tai ERC:n logoja. Mahdollisessa jatkokäytössä sisältö ja käyttöoikeudet on arvioitava erikseen.

## Mitä testit kertovat?

[Käyttöliittymätestit](../__tests__/resuscitation.test.tsx) tarkistavat muun muassa ikäryhmän vaihtumisen, lähteiden sulkeutumisen ja linkkien avaamisen. Niiden perusteella ei voi arvioida hoito-ohjeiden oikeellisuutta. [Demon rajat](clinical-safety.md)
