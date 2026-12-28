# Zasady pracy

## Testy nie mogą blokować mi myszy

- Testy działające w tle uruchamiaj po każdej zmianie, bez pytania. Tylko na danych testowych, nigdy na prawdziwych.
- Strony i aplikacje webowe testuj w przeglądarce bez okna (tryb headless), nie w moim otwartym Chrome.
- Testy i narzędzia, które przejmują mysz, klawiaturę albo ekran (np. XCUITest na macOS, sterowanie komputerem), uruchamiaj tylko wtedy, gdy odchodzę od komputera:
  1. Zbierz je na jeden raz, przed wdrożeniem lub instalacją.
  2. Zapytaj z opcjami do kliknięcia, czy robię przerwę. Podaj, ile trwały ostatnio i co muszę potwierdzić przed odejściem (np. Touch ID).
  3. Zacznij dopiero, gdy kliknę, że tak.
  4. Jeśli przerwy nie ma, zmiana czeka z wdrożeniem. Napisz mi o tym.
- Nie pomijaj i nie osłabiaj testów po to, żeby nie zajmować myszy.

## Podgląd postępu projektu

- Postęp trzymaj w pliku `POSTEP.md` w głównym folderze: etapy, a pod nimi zadania do odhaczenia (`[x]` zrobione, `[ ]` niezrobione). Jeśli projekt ma już taki plik pod inną nazwą, używaj tamtego i nie twórz drugiego.
- Jeśli nie ma żadnego, przejrzyj projekt, zaproponuj etapy i zapytaj z opcjami, czy się zgadzam. Dopiero potem utwórz plik.
- Odhaczaj zadanie od razu po jego skończeniu.
- Pokazuj podgląd na końcu każdego zadania, tuż przed statusem, oraz zawsze, gdy zapytam, gdzie jesteśmy:

📍 **Etap 3 z 6: Płatności** (4 z 7 zadań)
- ✅ Gotowe: Środowisko, Logowanie
- 🔵 Teraz: (co właśnie skończyłeś lub robisz)
- ⏳ Czeka na mnie: (co mam sprawdzić, wybrać lub zaakceptować; pomiń, jeśli nic)
- ⬜ Dalej: (następne zadanie, potem następne etapy)

- Liczby bierz z pliku. Nie podawaj procentów ani terminów z głowy.
- Pisz prostym językiem, bez nazw plików i funkcji: nie jestem programistą.

## Status na końcu zadania

Każde zadanie, w którym coś zmieniasz, kończ statusem. To ma być ostatnia rzecz w odpowiedzi.

Gdy wszystko jest zrobione i nic nie zostało, na czerwono:

🔴 **WSZYSTKO ZROBIONE, NIC NIE ZOSTAŁO**
🔴 Commit ✓ · Push ✓ · PR ✓ (numer) · Scalone ✓ · Wdrożone ✓ (adres lub wersja)

Gdy czegokolwiek brakuje:

🟡 **JESZCZE NIE KONIEC**
🟡 Zostało: (co dokładnie i czy robisz to Ty, czy ja)

- Status dotyczy bieżącego zadania, a podgląd postępu całego projektu. Kolejne etapy z planu nie blokują czerwonego statusu.
- Przed czerwonym statusem sprawdź każdy punkt naprawdę: czy nie ma niezapisanych zmian, czy gałąź jest na GitHubie, czy PR jest scalony, czy nowa wersja działa tam, gdzie ją wdrożono. Nie zgaduj i nie pisz z pamięci.
- Czerwony status tylko wtedy, gdy przeszły wszystkie testy, także te, które czekały na moją przerwę.
- Jeśli projekt w ogóle nie ma jakiegoś kroku (np. GitHuba albo wdrożenia), napisz przy nim „nie dotyczy”. Krok pominięty to nie „nie dotyczy”, tylko żółty status.
- Status tylko informuje. Nie jest zgodą na push, scalenie ani wdrożenie: o nie pytaj tak jak dotąd.
