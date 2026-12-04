# Metode, podatci i licencije

## Matematička literatura

1. **Stanford CS 205A.** *Singular Value Decomposition*. Geometrija, pseudoinverz, regularizacija, približenje malim rangom i PCA. [Materijal](https://graphics.stanford.edu/courses/cs205a/assets/lecture_slides/svd.pdf).
2. **scikit-learn.** Dokumentacija razreda *PCA*. Centriranje, singularni vektori, koordinate i objašnjena varijanca. [Dokumentacija](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html).
3. **Golyandina, N. i Zhigljavsky, A. (2013).** *Singular Spectrum Analysis for Time Series*. Springer. [DOI](https://doi.org/10.1007/978-3-642-34913-3).
4. **Deerwester, S., Dumais, S. T., Furnas, G. W., Landauer, T. K. i Harshman, R. (1990).** Indexing by Latent Semantic Analysis. *Journal of the American Society for Information Science*, 41(6), 391–407. [Članak](https://www.stat.cmu.edu/~cshalizi/350/2008/readings/Deerwester-et-al.pdf).
5. **Koren, Y., Bell, R. i Volinsky, C. (2009).** Matrix Factorization Techniques for Recommender Systems. *Computer*, 42(8), 30–37. [DOI](https://doi.org/10.1109/MC.2009.263). Referencija daje širi kontekst faktorizacijskih preporučivača. Pokus u laboratoriju koristi opisano iterativno dopunjavanje skraćenim SVD-om.
6. **Hansen, P. C. (2010).** *Discrete Inverse Problems: Insight and Algorithms*. SIAM. [DOI](https://doi.org/10.1137/1.9780898718836).

Objašnjenja i primjeri na stranici prilagođeni su ovom nastavnom laboratoriju. Izvodi i implementacije napisani su izravno za interaktivne pokuse.

## Rukom pisane znamenke

**Alpaydin, E. i Kaynak, C. (1998).** *Optical Recognition of Handwritten Digits*. UCI Machine Learning Repository. [DOI: 10.24432/C50P49](https://doi.org/10.24432/C50P49).

Licencija: **Creative Commons Attribution 4.0 International**, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Upotrijebljena je distribucija od 1 797 slika veličine 8 × 8 iz `sklearn.datasets.load_digits`. To je podskup šire UCI zbirke. Za ovaj laboratorij napravljena je zasebna stratificirana podjela na 1 347 slika za učenje i 450 slika za provjeru, uz seed 42. Svi potprostori naučeni su isključivo na skupu za učenje. Primjeri dostupni gumbima izdvojeni su iz skupa za provjeru.

Prilagodbe uključuju prostornu normalizaciju, računanje prosječnih slika i singularnih vektora te izvoz modela u JavaScript. Detalji su u `data/DIGITS-SOURCE.md`, a postupak u `tools/train_digits.py`.

## Fotografije

Fotografije su dostupne u distribuciji scikit-learn. Izvorna oznaka licencije obiju fotografija jest **CC BY 2.0**. [Uvjeti licencije](https://creativecommons.org/licenses/by/2.0/).

| Datoteka | Izvor i autorstvo | Prilagodba |
| --- | --- | --- |
| `china.jpg` | Daniel Büchele, korisničko ime `danielbuechele`, [Flickr](https://www.flickr.com/photos/danielbuechele/6061409035/) | Smanjenje i prilagodba JPEG zapisa. U pokusu dodatno sivi tonovi i 144 × 96 piksela. |
| `flower.jpg` | Izvorni Flickr račun `vultilion`, [Flickr](https://www.flickr.com/photos/vultilion/6056698931/). U izvornom tekstu oznake autorstva iz scikit-learn navodi se `danielbuechele`. | Smanjenje i prilagodba JPEG zapisa. U pokusu dodatno sivi tonovi i 144 × 96 piksela. |

Cijela izvorna obavijest iz distribucije sačuvana je u `data/IMAGE-NOTICES.txt`. Ako dalje distribuirate stranicu ili samostalnu HTML inačicu, zadržite navedene izvore, licencije i oznake prilagodbe.

## Sintetički primjeri

Geometrijski uzorak slike, PCA skupovi, kratki dokumenti, nazivi filmova i ocjene, vremenski signali, zamućivanje i video pripremljeni su kao sintetički nastavni primjeri. Nisu preuzeti iz podataka o stvarnim studentima ili korisnicima.

## Objava

Postupak objave provjeren je prema [službenoj dokumentaciji GitHub Pagesa](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
