# Design

Wzór wskazany przez użytkownika: cztery nagrania ekranu z 27.12.2026 (szklane panele na zdjęciu, słupki, duże zdjęcia). Z pięciu prób wybrał „ciemne szkło” (28.12.2026). Tryb: narzędzie (Operate).

## Direction contract
- **Teza:** szklane kafle na zdjęciu z implantami, które czyta się jednym spojrzeniem. Odrzucamy długą stronę katalogu z tabelami.
- **Scena:** telefon w jednej ręce, rękawiczka, bardzo jasna lampa. Wersja jasna albo ciemna idzie za ustawieniem telefonu.
- **Pierwszy widok wyniku:** pigułka w kolorze platformy, tytuł, karta momentów w kolorze platformy, skok do działu z paska pod kciukiem.
- **Podpis:** kolor platformy (szary Narrow, żółty Regular) jest jedynym kolorem w aplikacji i zawsze trzyma się góry ekranu. Średnice to słupki: im grubszy implant, tym wyższy.
- **Ruch:** wejście kafli i odpowiedź na dotyk, 150–220 ms. Liczby momentów się nie animują. Wyłączany przez „ogranicz ruch”.

## Zasady
- **Tło:** ciemne to przezroczysty model z implantami, jasne to dłonie z modelem szczęki. Na telefonie zdjęcie jest ostre u góry, a niżej rozmyte już w pliku, żeby przewijanie nie szarpało. Kolor `--veil` je uspokaja: tekst wprost na zdjęciu musi mieć kontrast co najmniej 4,5:1.
- **Szkło:** kafle `--card` z obrysem `--edge`, promień 24 px, odstęp 10 px. Prawdziwe rozmycie na telefonie mają tylko paski, na komputerze także kafle.
- **Momenty i ostrzeżenia zawsze na pełnym kolorze** (`--pf`, `--solid`, `--warn-bg`), nigdy na szkle.
- Przyciski i filtry: pigułki. Wybrane = atrament na odwrót. Cel dotyku co najmniej 44 px.
- Krój systemowy (SF Pro na iPhonie): rozmiar tekstu z telefonu, zero pobierania. Nagłówki 650, odstęp liter −0,035em.
- Zdjęcia części na jasnej tacy także w ciemnej wersji, bo metal na czarnym ginie. Nie powiększamy ich przez AI, bo domyśla się gwintu i napisów.
- Karta części: zdjęcie, nazwa, moment, śrubokręt od razu; kody, uwagi i źródło po rozwinięciu.
- Komputer (od 1024 px): pasek systemów z lewej, wybór średnicy albo momenty w lewej kolumnie, reszta w prawej.
