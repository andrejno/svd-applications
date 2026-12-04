# Prepoznavanje rukom pisanih znamenki

## Izvor i licencija

Alpaydin, E. i Kaynak, C. (1998). *Optical Recognition of Handwritten Digits*. UCI Machine Learning Repository. DOI: [10.24432/C50P49](https://doi.org/10.24432/C50P49). Licencija: [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/).

Koristi se 1.797 slika iz funkcije [`sklearn.datasets.load_digits`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html). To je dio izvornog skupa UCI. Svaka slika ima 8 × 8 piksela s izvornim intenzitetima 0–16.

## Priprema i model

Intenziteti se dijele sa 16. Područje poteza određuje se pragom 0,08. Slika se centrira i uz očuvanje omjera stranica prilagođava u mrežu 8 × 8, s najviše sedam stupaca širine. Vrednovanje koristi integrale površine piksela. Jednaka je normalizacija implementirana za slike iz skupa i crteže s podloge.

Prije učenja provodi se stratificirana slučajna podjela uz `random_state=42` i `test_size=0.25`. Skup za učenje ima 1.347, a skup za provjeru 450 slika. Podjela se odnosi na pojedinačne slike u dostupnom skupu.

Za svaku znamenku računaju se prosječna slika μ i SVD centriranih slika. Model sadržava 24 ortonormirana obrasca pisanja. Pri odabranom k rekonstruirani je crtež

    x̂_c = μ_c + U_c,k U_c,kᵀ (x − μ_c).

Odluka je znamenka c s najmanjom euklidskom udaljenošću `‖x − x̂_c‖₂`. Stupci u interaktivnom prikazu pokazuju ove udaljenosti. Klasifikacija se izvodi izravno u pregledniku.

## Provjera

Pri zadanoj vrijednosti **k = 12** model ispravno klasificira **440 od 450 izdvojenih slika**, odnosno **97,78 %**. Za svaki k od 1 do 24 zasebno je izračunana uspješnost na istim izdvojenim slikama. Stranica prikazuje rezultat za trenutačno odabrani k. Uspješnost na novim crtežima ovisi o njihovu obliku i debljini poteza.

Tipke 0–9 prikazuju po tri slike iz izdvojenog skupa. Odabrane su prve tri slike svake znamenke koje model točno razvrstava pri k = 12. Cjelokupna provjera obuhvaća svih 450 slika, uključujući pogrešno razvrstane primjere.

## Ponovljivost

Za ponovno stvaranje modela potrebni su Python, NumPy i scikit-learn:

```bash
python tools/train_digits.py
node tests/digits.cjs
```

Skripta zapisuje modele u `data/digits-data.js` i kontrolni skup u `tests/digits-holdout.json`. Web-stranica učitava samo pripremljeni model. Provjere uspoređuju odluke JavaScripta i NumPyja, razdvojenost skupa za učenje i provjeru, ortonormiranost baza te jednakost normalizacije pri različitim rezolucijama.
