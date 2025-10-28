# 🚀 Szybki Start

## Krok po kroku - jak uruchomić aplikację:

### 1️⃣ Zdobądź API Key (5 minut)

1. Idź na: https://developer.riotgames.com/
2. Kliknij "Sign Up" lub "Log In"
3. Kliknij "Register a Product"
4. Wybierz typ produktu (np. "Personal App")
5. Wypełnij formularz
6. **Skopiuj swój API Key** (będzie wyglądać tak: `RGAPI-12345678-9abc-def0-1234-567890abcdef`)

⚠️ **Development key**: 100 requestów dziennie (idealny do testów)
⚠️ **Production key**: Wymaga zatwierdzenia przez Riot (dla produkcji)

---

### 2️⃣ Zainstaluj Node.js (jeśli nie masz)

- **Pobierz:** https://nodejs.org/
- **Zainstaluj** na swoim komputerze
- **Sprawdź instalację:**
  ```bash
  node --version
  npm --version
  ```

---

### 3️⃣ Zainstaluj zależności

Otwórz terminal w folderze projektu i wykonaj:

```bash
npm install
```

To zainstaluje potrzebne pakiety (express, axios, dotenv).

---

### 4️⃣ Skonfiguruj API Key

Stwórz plik `.env` w głównym folderze projektu:

```
RIOT_API_KEY=RGAPI-twoj-klucz-tutaj
```

Zamień `RGAPI-twoj-klucz-tutaj` na swój rzeczywisty API key z kroku 1.

**WAŻNE:** Ten plik jest w `.gitignore`, więc nie zostanie przypadkowo wysłany do Git!

---

### 5️⃣ Uruchom aplikację

```bash
npm start
```

Powinieneś zobaczyć:
```
🚀 Server running at http://localhost:3000
⚠️  Make sure to set RIOT_API_KEY in .env file!
```

---

### 6️⃣ Otwórz w przeglądarce

Idź na: **http://localhost:3000**

---

### 7️⃣ Sprawdź statystyki gracza!

1. Wybierz region (np. **EUW** dla Europy Zachodniej)
2. Wpisz nazwę gracza (np. **Faker** dla Korei)
3. Kliknij **"Szukaj"**
4. Zobacz statystyki! 🎉

---

## 🆘 Problemy?

### "API key nie jest skonfigurowany"
- Upewnij się, że plik `.env` istnieje
- Sprawdź, że `RIOT_API_KEY=...` jest w pierwszej linii
- Uruchom `npm start` ponownie

### "Nie znaleziono gracza"
- Sprawdź czy region jest poprawny
- Sprawdź czy nazwa gracza jest dokładna (miejsca są ważne!)
- Niektóre regiony (np. KR) wymagają koreańskiego konta Riot

### "API key jest nieważny"
- Development key może wygasać po 24h
- Zaloguj się ponownie na riotgames.com i pobierz nowy key
- Upewnij się, że skopiowałeś cały klucz (składa się z 100+ znaków)

### Serwer nie startuje
- Sprawdź czy Node.js jest zainstalowany: `node --version`
- Spróbuj: `npm install` ponownie
- Sprawdź czy port 3000 nie jest zajęty:
  - Windows: `netstat -ano | findstr :3000`
  - Jeśli zajęty, zmień PORT w `server.js`

---

## 📁 Co robi aplikacja?

- **index-backend.html** - główny interfejs (używany z serwerem)
- **index.html** - wersja standalone (bez serwera, wymaga API key w kodzie)
- **script-backend.js** - logika dla wersji z backendem
- **script.js** - logika dla wersji standalone
- **server.js** - serwer Express
- **style.css** - style

---

## ✅ Gotowe!

Teraz możesz sprawdzać statystyki graczy League of Legends! 🎮




