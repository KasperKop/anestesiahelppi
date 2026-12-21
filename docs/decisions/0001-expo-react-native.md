# 0001 · Miksi valitsin Expon ja React Nativen?

**6.9.2026 · Alkuperäinen teknologiavalinta.** [Nykyinen toteutus ja testit](../development.md)

Halusin kokeilla sovellusta omalla puhelimellani mahdollisimman varhain. Pelkän kuvakaappauksen perusteella on vaikea sanoa, osuuko peukalo painikkeeseen tai miten kirjoittaminen onnistuu pienellä näytöllä. Samalla halusin, että projektia voi esitellä selaimessa.

## Mitä vaihtoehtoja vertasin?

- Selainpohjaisen PWA:n olisi saanut helposti jakoon linkillä. Halusin kuitenkin kokeilla myös puhelimen omia eleitä, paikallista tallennusta ja asennettavaa versiota.
- SwiftUI ja Androidin omat työkalut olisivat antaneet paljon vapautta, mutta ylläpitäisin kahta käyttöliittymää.
- Flutterissa olisin myös voinut jakaa koodia alustojen kesken. React Nativen kanssa pystyin käyttämään TypeScriptiä ja samoja työkaluja myös selaimessa.

## Mitä päätin?

Valitsin Expon, React Nativen, TypeScriptin ja Expo Routerin. Suunnittelin paikalliseen tallennukseen SQLiteä ja käyttöliittymätesteihin Jestiä sekä React Native Testing Librarya. Ensimmäinen tavoite oli saada yksi näkymä toimimaan puhelimessa ja tarkistukset käyntiin GitHubissa.

Yhteinen koodi ei poista laitetestauksen tarvetta. Esimerkiksi selaimen ja puhelimen tallennus on sittemmin toteutettu eri tavoin. Myös [asennuspakettien teko ja allekirjoittaminen](../mobile-preview.md) ovat oma työvaiheensa.

## Taustalukemista

[React Native](https://reactnative.dev/blog/2024/06/25/use-a-framework-to-build-react-native-apps) · [Expo](https://docs.expo.dev/tutorial/introduction/) · [Expo Router](https://docs.expo.dev/router/introduction/) · [Kehitysversiot](https://docs.expo.dev/workflow/overview/) · [SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) · [Testaus](https://docs.expo.dev/develop/unit-testing/)
