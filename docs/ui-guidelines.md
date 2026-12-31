# Miksi käyttöliittymä näyttää tältä?

Suunnittelen näkymät ensisijaisesti puhelimelle. Yritän huomata testatessa, mitä katson ensin, mitä yritän painaa ja missä kohtaa joudun pysähtymään miettimään, onnistuiko toiminto.

## Kolme esimerkkiä

- **Painokortti.** Pitkä lääkelista vierii pystysuunnassa. Valmiiden ja itse lisättyjen lääkkeiden nimet ja annokset asettuvat samoihin sarakkeisiin. Vahvuus ja tilavuus erottuvat päätekstistä. Leijuvasta alapalkista pääsee muihin näkymiin myös kesken listan.
- **Laimennuslaskuri.** Neljä yhtä pitkää painiketta teki tallennuksesta hankalan erottaa. Jätin sille oman painikkeen ja siirsin laskennan ja esikatselun tuloskorttiin. Tallennuksesta kertoo teksti ja valintamerkki myös animaation jälkeen.
- **Tutkimushaku.** Keskustelulla on oma vieritysalueensa. Jos luen aiempaa viestiä, voin siirtyä tuoreimpaan vastaukseen erillisellä painikkeella. Viitteet ja katkelmat avautuvat vastauksen yhteydestä.

## Leijuva alapalkki

Vertailin valkoista palkkia ja vaaleaa lasipintaa vierittämällä värillisiä pinoja niiden alta. Valitsin valkoiselle sävylle 35 prosentin peittävyyden. Selaimessa sumennan taustan ja yhteensopivissa iPhoneissa käytän järjestelmän lasitehostetta. Muilla laitteilla vaaleampi pohja auttaa erottamaan kuvakkeet tekstin päällä.

Palkki pienenee listaa selatessa ja palaa täyteen kokoonsa, kun vieritän takaisin. Välilehteä voi vaihtaa napauttamalla tai vetämällä valinnan kuvakkeesta toiseen. Erotin [palkin koon ja valinnan animaatiot](../src/ui/FloatingDock.tsx), jotta vieritys ei käynnistä valinnan liikettä uudelleen.

## Värit ja saavutettavuus

Vaalea tausta ja valkoiset kortit erottavat sisällöt toisistaan. Sininen toistuu tavallisissa toiminnoissa, punainen elvytyksen ja hätätilanteiden yhteydessä. [Teeman perusvärit](../src/theme/tokens.ts) löytyvät suoraan koodista. Osassa näkymistä on lisäksi omia sävyjä.

Pyyhkäisyä täydentävät painikkeet. Painoa voi muuttaa myös ilman liukusäädintä. Olen kokeillut käyttöliittymää iPhonella, mutta kattava [saavutettavuuden arviointi](https://github.com/KasperKop/anestesiahelppi/issues/5) on kesken.

## Ensimmäinen avaus

Halusin kertoa heti, mihin Anestesiahelppiä voi käyttää ja miksi harjoituksissa käytetään vain kuvitteellisia tietoja. Erotin ehtojen hyväksymisen vapaaehtoisesta esittelystä. Oppaaseen voi palata etusivun infokuvakkeesta tai asetuksista. Tutkimushaun tietosuojamuistutuksen sijoitin kysymyskentän yhteyteen.

Tallennan hyväksytyn version ja hyväksymisajan paikallisesti. Jos tallennus epäonnistuu, hyväksyntä jää voimaan istunnon ajaksi. Käyttöehdot ja tietosuojateksti ovat luonnoksia.
