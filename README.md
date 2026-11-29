# Monitor użycia ChatGPT

Prywatny dodatek do ChatGPT Desktop z panelem w obrębie rozmowy. Pokazuje jawnie, które informacje są dostępne. Wtyczki ChatGPT nie otrzymują oficjalnie danych bieżącej rozmowy o limitach, tokenach, kontekście, planie zadania ani stanie generowania, więc panel oznacza je jako **Niedostępne**. Nie odpytuje prywatnych ani nieudokumentowanych endpointów.

## Co pokazuje

| Dane | Status | Powód |
| --- | --- | --- |
| Procent wykonania zadania | Niedostępne | ChatGPT nie przekazuje wtyczce planu zadania ani wyniku procentowego. |
| Limity konta | Niedostępne | Brak oficjalnego dostępu wtyczki do danych planu/konta. Jeśli opcja jest dostępna, sprawdź Ustawienia → Użycie. |
| Tokeny i zajętość kontekstu | Niedostępne | ChatGPT nie przekazuje tych wartości wtyczce. |
| Stan bieżącej rozmowy | Niedostępne | Wtyczka nie otrzymuje zdarzeń ani treści rozmowy. |
| Czas sprawdzenia | Zmierzony | Lokalny zegar w chwili wywołania narzędzia; nie jest czasem rozmowy. |

Panel odświeża status po otwarciu i na żądanie. W aktualnej wersji nie prowadzi pomiaru rozmowy, bo host nie udostępnia do tego danych.

## Uruchomienie lokalne

Wymagany Node.js 20+. Serwer MCP korzysta wyłącznie z modułów wbudowanych w Node.js i nie ma dostępu do sieci, plików użytkownika ani konta. Konfiguracja `mcp.json` uruchamia go w ChatGPT Desktop jako lokalny proces.

Pakiet lokalny wymaga obsługi dodatków z lokalnym wykonaniem. Dostępność instalacji takiego dodatku zależy od uprawnień do lokalnych serwerów MCP w ChatGPT. Utworzenie prywatnego wpisu w katalogu wtyczek samo w sobie nie gwarantuje, że lokalny proces zostanie uruchomiony.

## Testy i wersje

Uruchom `npm test`. Wersję zapisano w `package.json` i `plugin.json`; zmiany dokumentuje `CHANGELOG.md`. Projekt jest niezależny od rozszerzenia przeglądarki [`zuzycie-zasobow-chatgpt`](https://github.com/webpodatki/zuzycie-zasobow-chatgpt).

## Licencja

MIT; zob. [LICENSE](LICENSE). Projekt jest nową implementacją panelu MCP, nie kopiuje kodu rozszerzenia przeglądarki ani źródłowego projektu Claude Code.
