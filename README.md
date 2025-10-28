# League of Legends Player Statistics

Aplikacja do sprawdzania statystyk graczy League of Legends.

## 🚀 Funkcje

- Sprawdzanie podstawowych informacji o graczu (level, ikona profilu)
- Wyświetlanie rankingu i LP
- Top 5 ulubionych championów z poziomem mistrzostwa
- Responsywny design

## 📋 Wymagania

- API Key od Riot Games
- Przeglądarka z obsługą JavaScript

## 🔑 Jak zdobyć API Key?

1. Przejdź na stronę [Riot Games Developer Portal](https://developer.riotgames.com/)
2. Zaloguj się swoim kontem Riot
3. Utwórz nowy projekt/aplikację
4. Skopiuj wygenerowany API Key
5. **WAŻNE:** Każdy API Key ma limit wywołań:
   - Development Key: 100 requestów / dzień (20 requestów / minutę)
   - Production Key: Wymaga złożenia wniosku

## ⚙️ Instalacja i Użycie

### Opcja 1: Użycie z backendem (ZALECANE) ✅

**Dlaczego to zalecane?** API key pozostaje bezpieczny na serwerze, nie jest widoczny w przeglądarce.

1. Zainstaluj Node.js (jeśli nie masz) - [Pobierz z nodejs.org](https://nodejs.org/)
2. Zainstaluj zależności:
   ```bash
   npm install
   ```
3. Utwórz plik `.env` w głównym katalogu i dodaj swój API key:
   ```
   RIOT_API_KEY=RGAPI-twoj-klucz-api-tutaj
   ```
   > **Jak zdobyć API key?** Zobacz sekcję "Jak zdobyć API Key?" poniżej.
4. Uruchom serwer:
   ```bash
   npm start
   ```
   lub
   ```bash
   node server.js
   ```
5. Otwórz w przeglądarce: **http://localhost:3000**

### Opcja 2: Bezpośrednie użycie (NIEZALECANE) ⚠️

**Dlaczego NIEZALECANE?** API key będzie widoczny w kodzie JavaScript w przeglądarce.

1. Otwórz plik `script.js`
2. Znajdź linię: `API_KEY: 'YOUR_RIOT_API_KEY_HERE',`
3. Zamień na swój API key
4. Otwórz plik `index.html` w przeglądarce

**⚠️ UWAGA: Nigdy nie commituj API key do Git!**

## 📱 Jak używać?

1. Wybierz region gracza (np. EUW, EUNE, NA)
2. Wpisz dokładną nazwę gracza
3. Kliknij "Szukaj"
4. Zobacz statystyki!

## 🌍 Obsługiwane regiony

- EUW (Europe West)
- EUNE (Europe Nordic & East)
- NA (North America)
- KR (Korea)
- BR (Brazil)
- LAN (Latin America North)
- LAS (Latin America South)
- OC (Oceania)
- TR (Turkey)
- RU (Russia)
- JP (Japan)

## ⚠️ Ograniczenia API

- Development API Key: 100 requestów dziennie
- Production API Key: Wymaga zatwierdzenia przez Riot
- Limit na minutę: 20 requestów
- Wszystkie endpointy działają TYLKO przez HTTPS

## 🛠️ Technologie

- HTML5
- CSS3 (z gradientami i animacjami)
- Vanilla JavaScript (ES6+)
- Riot Games API v4

## 📝 Licencja

Projekt edukacyjny. Użycie API Riot Games podlega ich Warunkom Użytkowania.

## 🙏 Podziękowania

- Riot Games za udostępnienie API
- Data Dragon za dane o championach

