# Implanty

Aplikacja webowa przy fotelu: system → średnica → odbudowa → komponenty, kody i momenty dokręcania; osobno sekwencja wierteł. Działa bez internetu.

- `src/data/*.ts`: jedyne miejsce z liczbami. Każdy wpis ma dokument i stronę PDF producenta.
- `npm test`: spójność danych i logika. `npm run test:e2e`: Chrome i WebKit, układ na telefonie, tablecie i komputerze, dostępność, praca bez internetu. Raporty: `docs/raporty-testow/`.
- Wygląd (`e2e/wyglad.spec.ts`, tylko lokalnie na Macu): 24 zrzuty porównywane co do piksela z `e2e/wzorce/`. Brak wzorca = zrzut trafia do `wzorce-oczekujace/`, a test ma adnotację BLOCKED. Wzorce zatwierdza tylko właściciel: `npm run wzorce:zatwierdz`. Po zamierzonej zmianie wyglądu usuń stary wzorzec i uruchom test ponownie.
- `npm run check:codes -- "<folder z PDF-ami>"`: czy każdy kod i każda liczba Ncm istnieje w dokumencie producenta (tylko lokalnie).
- `npm run photos`: szyfruje `.photos/*.webp` do `public/photos.bin`; hasło z Pęku kluczy macOS (`implanty-zdjecia`).

Zdjęcia i katalogi należą do producentów. Katalogów nie ma w repozytorium, a zdjęcia są zaszyfrowane. Aplikacja nie zastępuje instrukcji producenta (IFU).
