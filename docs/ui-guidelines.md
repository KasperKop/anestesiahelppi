# Miksi käyttöliittymä näyttää tältä?

Suunnittelen näkymät ensisijaisesti puhelimelle. Yritän huomata testatessa, mitä katson ensin, mitä yritän painaa ja missä kohtaa joudun pysähtymään miettimään, onnistuiko toiminto.

## Kolme esimerkkiä

- **Painokortti.** Pitkä lääkelista vierii pystysuunnassa. Valmiiden ja itse lisättyjen lääkkeiden nimet ja annokset asettuvat samoihin sarakkeisiin. Vahvuus ja tilavuus erottuvat päätekstistä. Leijuvasta alapalkista pääsee muihin näkymiin myös kesken listan.
- **Laimennuslaskuri.** Neljä yhtä pitkää painiketta teki tallennuksesta hankalan erottaa. Jätin sille oman painikkeen ja siirsin laskennan ja esikatselun tuloskorttiin. Tallennuksesta kertoo teksti ja valintamerkki myös animaation jälkeen.
- **Tutkimushaku.** Keskustelulla on oma vieritysalueensa. Jos luen aiempaa viestiä, voin siirtyä tuoreimpaan vastaukseen erillisellä painikkeella. Viitteet ja katkelmat avautuvat vastauksen yhteydestä.

## Värit ja saavutettavuus

Vaalea tausta ja valkoiset kortit erottavat sisällöt toisistaan. Sininen toistuu tavallisissa toiminnoissa, punainen elvytyksen ja hätätilanteiden yhteydessä. [Teeman perusvärit](../src/theme/tokens.ts) löytyvät suoraan koodista. Osassa näkymistä on lisäksi omia sävyjä.

Pyyhkäisyä täydentävät painikkeet. Painoa voi muuttaa myös ilman liukusäädintä. Olen kokeillut käyttöliittymää iPhonella, mutta kattava [saavutettavuuden arviointi](https://github.com/KasperKop/anestesiahelppi/issues/5) on kesken.
