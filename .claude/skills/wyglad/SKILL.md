---
name: wyglad
description: Ocena, poprawa lub projekt wyglądu aplikacji, z prawdziwymi zrzutami przed i po. Użyj zawsze, gdy użytkownik mówi o wyglądzie, designie, kolorach, układzie, czytelności, animacjach albo że ekran jest brzydki, ciasny lub nieczytelny („popraw wygląd”, „oceń ten ekran”, „zrób ładniej”, „zaprojektuj ekran”).
argument-hint: "[ocena | popraw | nowy] [ekran]"
---

# Wygląd

Trzy tryby. **Ocena**: lista uwag, bez zmian w kodzie. **Popraw**: zmiany w obecnym stylu. **Nowy**: nowy ekran albo nowy styl, czyli inne kolory przewodnie, kształty lub układ całości; czytelność, odstępy i wielkości to jeszcze „popraw”. Bez podanego trybu wybierz z wiadomości; samo „sprawdź” lub „oceń” to ocena.

Ta komenda prowadzi: kolejność, zgody i raport są stąd. Skille niżej wykonują pojedyncze kroki; gdy któregoś nie ma (np. w chmurze), zrób krok sam.

## Który skill do czego

| Skill | Kiedy |
|---|---|
| `impeccable:impeccable` | zawsze, jako główny: `critique` i `audit` w ocenie, `polish` lub węższe polecenie (`layout`, `typeset`, `colorize`, `animate`, `clarify`) w poprawkach, `shape` przy nowym ekranie |
| `ios-review`, `ios-screens` | aplikacja używana na iPhonie: ocena / nowy ekran |
| `swiftui-macos` | kod aplikacji na Maca |
| `design:accessibility-review` | tylko gdy chodzi o czytelność lub dostępność całej aplikacji |
| `taste-skill:design-taste-frontend` | tylko strona firmowa lub reklamowa, nie ekran aplikacji |

Użyj impeccable i najwyżej jednego dodatkowego. Każdy ma własny gust, a kilka naraz daje sprzeczne rady. Przy sprzeczności kolejno rozstrzygają: użytkownik, opis wyglądu projektu, impeccable, reszta. Płatnych połączeń (np. UXKIN) nie podłączaj. Skrypty impeccable uruchamiaj z `DO_NOT_TRACK=1`, żeby nie wysyłały danych o użyciu.

## Kroki

1. **Zasady projektu.** Przeczytaj `DESIGN.md` albo `docs/WYGLAD.md`. To decyzje użytkownika: kolory, kształty i układ stamtąd zostają, nawet gdy skill radzi inaczej. Nie pozwól skillowi nadpisać tego pliku.
2. **Zrzuty przed.** Uruchom aplikację na fikcyjnych danych, bez okna przeglądarki, i zrób zrzuty ekranu: telefon i komputer, jasny i ciemny, jeśli są. Obejrzyj je, zanim cokolwiek ocenisz.
3. **Ocena.** Najwyżej 7 uwag, od tej, która najbardziej przeszkadza. Każda: co widać, czemu przeszkadza, co zmienić. Oddziel błędy (nieczytelne, ucięte, za mały przycisk, słaby kontrast) od gustu. W trybie „ocena” tu kończysz i pytasz z opcjami, co poprawić.
4. **Zmiana.** Na osobnej gałęzi, najmniejsza, która rozwiązuje uwagi. Działanie, teksty i liczby zostają takie same, chyba że zlecenie ich dotyczy. Brakującej funkcji lub podpisu nie dodawaj: zgłoś i zapytaj. Commit na gałęzi rób od razu; zatwierdzenie dotyczy scalenia. Bez nowych bibliotek i czcionek z internetu. Nowy styl albo nowy ekran: najpierw 2–3 naprawdę różne propozycje jako obrazy, wybiera użytkownik, dopiero potem kod.
5. **Sprawdzenie.** Te same zrzuty po zmianie, także z dużym tekstem i długą treścią. Nic nie jest ucięte, przyciski na telefonie mają co najmniej 44 px, kontrast tekstu co najmniej 4,5:1 (policz go, nie oceniaj na oko). Potem szybkie testy projektu. Wzorców zrzutów nie zmieniaj: zatwierdza je tylko użytkownik.
6. **Pokaż.** Jeden obraz „przed i po” obok siebie dla telefonu i jeden dla komputera, prawdziwe widoki bez masek. Dopiero potem zapytaj z opcjami: zatwierdzam / popraw jeszcze / wróć do poprzedniego. Brak odpowiedzi nie jest zgodą.
7. **Po zatwierdzeniu** zaktualizuj opis wyglądu, jeśli zmieniła się zasada. Wysłanie i publikacja przez `/wdroz`.

## Raport

Obrazy, tabela „było / jest / dlaczego”, wynik testów i to, czego nie sprawdzono (np. prawdziwy iPhone). Bez ocen punktowych, nawet jeśli skill je podaje.
