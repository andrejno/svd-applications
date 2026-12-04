# SVD, na djelu.

Interaktivni laboratorij singularne dekompozicije na hrvatskom jeziku. Namijenjen je studentima koji poznaju zapis **A = UΣVᵀ** i tek upoznaju njegove primjene.

## Pokretanje

Otvorite `index.html` u suvremenom pregledniku. Datoteke i mape iz paketa trebaju ostati zajedno. Svi pokusi, fotografije i model za znamenke uključeni su u paket.

Stranica radi bez instalacije, poslužitelja, računa i internetske veze. Za interaktivnost je potreban uključen JavaScript. Poveznice na literaturu otvaraju vanjske stranice. Učitane slike i nacrtane znamenke obrađuju se u pregledniku.

Za najjednostavnije lokalno otvaranje dostupna je i samostalna datoteka **SVD-laboratorij.html**, koja sadrži cijelu stranicu.

## Objava na GitHub Pagesu

1. Na GitHubu napravite repozitorij, primjerice `svd-laboratorij`.
2. Raspakirajte ZIP i učitajte njegov **sadržaj** u korijensku mapu repozitorija. `index.html` treba biti odmah u korijenu, uz mape `assets`, `js` i `data`.
3. Otvorite **Settings → Pages**.
4. Pod **Build and deployment** odaberite **Deploy from a branch**.
5. Odaberite granu **main**, mapu **/ (root)** i pritisnite **Save**.
6. Otvorite adresu koju GitHub prikaže nakon objave.

Sve poveznice na vlastite datoteke relativne su, pa stranica radi i unutar podmape projektnog repozitorija. U paketu je datoteka `.nojekyll`.

Druga mogućnost: samostalnu datoteku `SVD-laboratorij.html` preimenujte u `index.html` i objavite samo nju. Sav je sadržaj ugrađen u tu datoteku.

[Službene upute za GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Deset interaktivnih pokusa

| Pokus | Što studenti mijenjaju | Što promatraju |
| --- | --- | --- |
| Geometrija SVD-a | Zakrete, singularne vrijednosti i ulazni vektor | Kružnicu, elipsu i sažimanje na jedan smjer |
| Kompresija slika | Sliku, vlastitu učitanu sliku i broj komponenti | Rekonstrukciju, preostale detalje, energiju i broj koeficijenata |
| Uklanjanje šuma | Jačinu šuma, njegovu realizaciju i rang | Odnos između gubitka detalja i zadržavanja šuma |
| Pozadina videa | Kadar, reprodukciju i rang | Pozadinu i gibanje u ostatku rekonstrukcije |
| Filtriranje signala | Šum i rang Hankelove matrice | Obnovu periodičnog signala i pogrešku |
| PCA | Položaje točaka, skup podataka, standardizaciju i smjer projekcije | Glavne komponente, koordinate i zadržanu varijancu |
| Prepoznavanje znamenki | Crtež, debljinu poteza, oglednu sliku i dimenziju potprostora | Odabranu znamenku, udaljenosti, projekcije i SVD obrasce |
| Preporuke filmova | Vlastite ocjene i broj obrazaca | Dopunjene ocjene i promjenu poretka preporuka |
| Pretraživanje teksta | Upit, rang i prikaz matrice | Izravno podudaranje riječi i sličnost u latentnom prostoru |
| Inverzni problemi | Šum, broj komponenti ili parametar regularizacije | Rekonstrukciju, pristajanje mjerenjima i pojačavanje šuma |

Svaki pokus uključuje sažete korake metode. Kratka pitanja i istraživački zadatci potiču studente da prvo predvide ishod, a zatim ga provjere.

## Matematičke odluke

- SVD se računa jednosmjernim Jacobijevim postupkom, izravno nad matricom. Fotografije su u sivim tonovima, dimenzija 144 × 96. Učitane slike prilagođavaju se na najviše 144 piksela po dimenziji.
- Kompresija uspoređuje **broj skalarnih vrijednosti pri jednakoj preciznosti**. Prikazuje se omjer `k(m+n+1)/(mn)`, a energija je zbroj kvadrata vrijednosti piksela. Pogreške se računaju prije ograničavanja raspona prikaza.
- PCA centrira varijable prije SVD-a. Standardizacija dodatno dijeli stupce njihovim standardnim devijacijama.
- Model za znamenke uči poseban afini SVD potprostor za svaku klasu. Isti postupak normalizacije primjenjuje se na slike za učenje i na crtež. Pri početnom `k = 12` točno prepoznaje **440 od 450 izdvojenih testnih slika (97,78 %)**. Učenje koristi 1 347 slika. Točnost uz klizač odnosi se na izdvojeni skup i izračunana je za svaki ponuđeni k.
- Preporuke koriste iterativno dopunjavanje matrice uz vraćanje poznatih ocjena nakon svakog skraćenog SVD-a. Procjene se na kraju ograničavaju na raspon 1–5.
- Vremenski niz pretvara se u Hankelovu matricu i nakon skraćenog SVD-a vraća prosječivanjem po antidijagonalama.
- Pretraživanje koristi devet kratkih sintetičkih dokumenata, TF–IDF i kosinusnu sličnost u latentnom prostoru. Upiti se obrađuju ugrađenim malim rječnikom.
- Inverzni problem uspoređuje skraćeni pseudoinverz i Tihonovljevu regularizaciju za zamućivanje signala.

Izvori i licencije fotografija i skupa znamenki navedeni su u `SOURCES.md` te u dijalogu **Metode i izvori** na stranici.

## Sadržaj paketa

- `index.html` — početna stranica
- `assets/` — stilovi, ikona i fotografije
- `js/` — numerički postupci i interaktivni pokusi
- `data/` — slike u matričnom obliku, naučeni model i podatkovne napomene
- `NASTAVNI_VODIC.md` — kratki prijedlog rada na nastavi
- `SOURCES.md` — literatura, izvori i licencije
- `tools/` — priprema modela i samostalne HTML inačice
- `tests/` — numeričke provjere

## Provjere i ponovljivost

Za uporabu stranice nisu potrebni Node.js ni Python. Razvojne provjere mogu se pokrenuti ovako:

```sh
node tests/numerics.cjs
node tests/digits.cjs
node tests/applications.cjs
```

Numeričke provjere obuhvaćaju rekonstrukciju i ortogonalnost SVD-a, pravokutne i singularne matrice, odvojenost skupa za učenje i provjeru znamenki, projekcijske pogreške, latentno pretraživanje, dopunjavanje ocjena i regularizaciju.

`tools/train_digits.py` ponovno priprema model za znamenke uz instalirane NumPy i scikit-learn. `tools/build_standalone.py` stvara samostalnu HTML datoteku iz trenutačnih datoteka stranice uz standardni Python.

Preglednik pamti samo popis istraženih poglavlja u lokalnoj pohrani. Sve funkcije rade i kada lokalna pohrana nije dostupna.
