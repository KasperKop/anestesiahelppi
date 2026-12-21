# Miten painokortin lääkerivi muodostuu?

Halusin nähdä samalla rivillä nimen, annoksen ja mahdollisen vahvuuden sekä tilavuuden riippumatta siitä, onko lääke valmiina sovelluksessa vai olenko lisännyt sen itse. Samannäköisten rivien taustalla on kuitenkin kaksi erilaista laskutapaa.

## Valmiit lääkkeet

[Alkuperäiset painokortit](../src/data/weightCards.ts) muodostuvat taulukkoarvoista ja laskusäännöistä. Ilman omia muutoksia näkymä käyttää näitä arvoja. Painokortin elvytyslääkitys, nestebolus ja kardioversio eivät kuulu muokattaviin asetuksiin.

[Asetusten tietomalli](../src/settings/model.ts) yhdistää lääkkeen pysyvän tunnisteen, nimen, yksikön, oletusannoksen ja näyttötarkkuuden. Lähdetaulukon rivi löytyy nimen perusteella, kun taas oma muutos tallentuu tunnisteella. Vanhan tunnisteen yksikön vaihtaminen edellyttäisi myös vanhojen tallennusten käsittelyä.

Asetuksissa voi muuttaa yksittäistä painokilokohtaista arvoa tai vaihteluvälin molempia rajoja. Yksikkö pysyy samana. Syötteeksi käy positiivinen luku, jossa on enintään kaksi desimaalia. Desimaalierotin voi olla pilkku tai piste. Esikatselussa näkyy etusivulla valittu paino, mutta tallennettu muutos koskee **kaikkia painoja**.

Yli 50 prosentin poikkeama oletuksesta vaatii vahvistuksen. Vertailu kertoo vain eron ohjelman oletukseen. Lääkkeen sopivuutta tai annoksen turvallisuutta sovellus ei arvioi.

### Miksi propofolin kentät ovat aluksi tyhjät?

Propofolin alkuperäiset vaihteluvälit on kirjattu painoittain. En halunnut päätellä niistä yhtä yleistä kerrointa. Ensimmäisellä muokkauskerralla vertailuna näkyy valitun painon alkuperäinen arvo. Poikkeaman tarkistus vertaa uuden vaihteluvälin kumpaakin rajaa kaikkien painojen vastaaviin rajoihin.

### Vahvuus, tilavuus ja oletusten palautus

Valmiille lääkkeelle voidaan tallentaa vahvuus annoksen omassa massayksikössä millilitraa kohti. `presetVolume` käyttää näytettäväksi muotoiltua annosta. Siksi annoksen pyöristys voi vaikuttaa tilavuuteen. Ondansetronin muutettu annos näytetään enintään yhdellä desimaalilla, muiden enintään kahdella. Jos positiivinen annos pyöristyisi näytöllä nollaksi, näytän sen kahdella desimaalilla. Sama poikkeus koskee asetusten esikatselua ja painokorttia.

Kynäkuvake kertoo muutetusta annoksesta. Oletusten palautus poistaa annosmuutokset. Erikseen tallennetut vahvuudet ja omat lääkkeet säilyvät. Vahvuus poistuu tyhjentämällä sen kenttä ja tallentamalla muutos.

## Itse lisäämäni lääkkeet

[Oman lääkkeen laskennassa](../src/settings/personal.ts) annoksen ja vahvuuden massayksiköt voivat olla eri yksiköitä. Ohjelma huomioi yksikköeron ja laskee tilavuuden pyöristämättömästä annoksesta. Esikatselussa näkyvät valitun painon tiedot. Oman lääkkeen poistaminen poistaa sen kaikilta painokorteilta.

## Tallennus ja testit

Asetusten versiossa 1 annosmuutokset ovat kentässä `overrides`, vahvuudet kentässä `strengths` ja omat lääkkeet kentässä `personal`. Painokohtaiset tulokset muodostetaan uudelleen. Selain käyttää avainta `anestesiahelppi.settings.v1` ja puhelinsovellus tietokantaa `anestesiahelppi-settings.db`. Eri laitteet tai selainvälilehdet eivät synkronoi muutoksia reaaliajassa.

Tuntemattomat valmiiden lääkkeiden tunnisteet ohitetaan. Jos [asetusten tallennus](../src/settings/context.tsx) epäonnistuu, sovellus palaa käyttökerran ajaksi oletuksiin ja näyttää ilmoituksen. Aiemmin tallennetut muutokset voivat palata seuraavalla avauskerralla.

[Valmiiden lääkkeiden testit](../__tests__/dose-settings.test.ts) · [Omien lääkkeiden testit](../__tests__/personal-drugs.test.ts) · [Ikätekstin alkuperä](weight-age.md) · [Käytön rajat](clinical-safety.md)
