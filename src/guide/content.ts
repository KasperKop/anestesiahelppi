export const rules = [
  [
    'graduation-cap',
    'Opiskele ja harjoittele',
    'Käytä vain kuvitteellisia esimerkkejä. Sisältöä ja laskelmia ei ole validoitu potilastyöhön.',
  ],
  [
    'shield-alert',
    'Ei potilastyöhön',
    'Älä käytä sovellusta hoitopäätöksiin, lääkkeiden annosteluun tai todellisessa hätätilanteessa.',
  ],
  [
    'lock-keyhole',
    'Suojaa yksityisyys',
    'Älä syötä potilastietoja, henkilötunnisteita tai muita salassa pidettäviä tietoja.',
  ],
  [
    'sparkles',
    'Tarkista tekoälyn vastaukset',
    'Tutkimushaku voi erehtyä. Tarkista väitteet alkuperäisistä lähteistä.',
  ],
] as const;
export const pages = {
  terms: [
    'Käyttöehdot',
    [
      [
        'Käyttötarkoitus',
        'Anestesiahelppi on oppimis- ja portfolioprojekti. Kokeile toimintoja vain kuvitteellisissa harjoitustilanteissa.',
      ],
      [
        'Käytön rajat',
        'Sisältöä, laskelmia ja tekoälyn vastauksia ei ole validoitu potilastyöhön. Älä käytä sovellusta diagnoosiin, hoitopäätöksiin, lääkkeiden annosteluun tai hätätilanteen hoitamiseen.',
      ],
      [
        'Tietojen suojaaminen',
        'Älä syötä tunnistettavia potilastapauksia edes ilman nimiä. Käytä myös muistiinpanoissa keksittyjä tietoja.',
      ],
      [
        'Sisällön tarkistaminen',
        'Tarkista tiedot alkuperäisistä lähteistä. Tallennetut kortit eivät päivity lähteen muuttuessa. Omien asetusten muutokset voivat muuttaa laskelmia.',
      ],
      [
        'Luonnos 1',
        'Käyttöehdot ovat luonnos. Hyväksyntä koskee tätä versiota ja tallentuu paikallisesti.',
      ],
    ],
  ],
  privacy: [
    'Tietosuoja',
    [
      [
        'Laitteelle tallentuvat tiedot',
        'Omat pinot, muistiinpanot, lääkeasetukset sekä hyväksyttyjen ehtojen versio ja hyväksymisaika tallentuvat sovellus- tai selainkohtaisesti. Sivustotietojen tyhjennys tai sovelluksen poistaminen voi hävittää nämä tiedot.',
      ],
      [
        'Mitä tutkimushaku lähettää?',
        'Kirjoitettu kysymys kulkee Cloudflaren kautta Groqille jo hakusanojen muodostamista varten. Lähdepalveluihin lähetetään hakusanat. Painovalintaa, asetuksia tai tallennettuja kortteja ei liitetä kysymykseen.',
      ],
      [
        'Tietosuojatekstin luonnos',
        'Rekisterinpitäjän tiedot, käsittelyperusteet, palveluntarjoajien säilytysajat, mahdolliset kansainväliset tiedonsiirrot ja yhteydenottotapa ovat vielä vahvistamatta. Käytä vain kuvitteellisia esimerkkejä.',
      ],
    ],
  ],
  sources: [
    'Lähteet',
    [
      [
        'Elvytys',
        'Sovelluksen yhteenvedot perustuvat ERC Guidelines 2025 -taskukortteihin. Ryhmät ovat vastasyntynyt syntymän yhteydessä, lapsi ja aikuinen.',
      ],
      [
        'Hätätilanteet',
        'Pohjana on Toimintakortit hätätilanteissa 2023. Kortit eivät päivity automaattisesti alkuperäisaineiston mukana.',
      ],
      [
        'Painokortit',
        'Arvot perustuvat projektin taulukoihin ja laskusääntöihin. Ikämerkintä on käyttöliittymän esimerkki, ei kasvustandardi.',
      ],
      [
        'Tutkimushaku',
        'PubMed, Europe PMC, DOAJ ja WikiAnesthesia. WikiAnesthesia on yhteisön muokkaama tietolähde. Viitteen löytyminen ei takaa tekoälyn tulkinnan oikeellisuutta.',
      ],
    ],
  ],
  about: [
    'Tietoa sovelluksesta',
    [
      [
        'Anestesiahelppi',
        'Oppimisprojekti, jossa voi tutustua anestesiahoitotyön opiskeluun suunniteltuihin mobiilityökaluihin ja tekoälyavusteiseen tiedonhakuun.',
      ],
      [
        'Harjoituskäyttöön',
        'Sovellusta ei ole validoitu potilastyöhön. Tutkimushaku vaatii verkkoyhteyden.',
      ],
    ],
  ],
} as const;
export const guides = [
  [
    'weight',
    'Painokortti',
    'Valitse harjoituspaino',
    'Siirrä painovalitsinta tai käytä plus- ja miinuspainikkeita. Avaa kortti valitsemalla Näytä painokortti.',
    'Painokortti avautuu',
  ],
  [
    'hand',
    'Liikkuminen',
    'Vaihda näkymää',
    'Liu’uta valintaa alapalkissa tai napauta kuvaketta. Alavalikosta pääset takaisin pyyhkäisemällä oikealle.',
    '',
  ],
  [
    'sliders-horizontal',
    'Lääkeasetukset',
    'Muokkaa harjoitusarvoja',
    'Valitse asetuksista Omat lääkkeet tai Valmiit lääkkeet. Napauta nimeä ja tarkista esikatselu ennen tallennusta.',
    'Muokkaa lääkettä',
  ],
  [
    'calculator',
    'Laimennuslaskuri',
    'Tallenna laskelma',
    'Valitse Kuiva-aine tai Neste ja täytä harjoitusarvot. Tarkista laskenta ja tallenna valmis esimerkki muistiinpanoksi.',
    'Muistiinpano tallennettu',
  ],
  [
    'heart',
    'Omat pinot',
    'Löydä tallennettu kortti',
    'Tallenna tutkimushaun vastaus sydämestä. Etusivun omat tekstit tallennat muistiinpanon tallennuspainikkeella.',
    'Tallennettu pinoon',
  ],
  [
    'search',
    'Tutkimushaku',
    'Avaa lähteet',
    'Esitä yleinen opiskelukysymys ilman potilastietoja. Avaa viitteet ja vertaa vastausta alkuperäisiin lähteisiin.',
    'Lähteet ja katkelmat',
  ],
  [
    'activity',
    'Elvytys ja hätätilanteet',
    'Selaa harjoituskortteja',
    'Valitse elvytysnäkymässä ikäryhmä erikseen. Hätätilanteissa voit vaihtaa korttia pyyhkäisemällä tai avata koko luettelon.',
    'Kaikki 12 korttia',
  ],
] as const;
