# SmartCart 🛒

SmartCart to nowoczesna i intuicyjna aplikacja mobilna do zarządzania codziennymi zakupami. Pozwala na szybkie tworzenie list, śledzenie postępów, archiwizację starych zakupów oraz korzystanie z gotowych szablonów. Została zaprojektowana z myślą o prostocie i szybkości działania.

## 🚀 Główne funkcjonalności

* **Aktywna Lista:** Dodawanie produktów z określeniem ilości i jednostki, szybkie oznaczanie jako "kupione".
* **Zarządzanie Szablonami:** Możliwość zapisu obecnej listy jako szablonu oraz szybkie dodawanie gotowych zestawów produktów (np. "Siłownia", "Weekend") do aktualnych zakupów.
* **Archiwum:** Przenoszenie zakończonych list do historii, aby mieć podgląd na dawne zakupy.
* **Statystyki:** Śledzenie procentowego postępu realizacji bieżącej listy zakupów w czasie rzeczywistym.
* **Zarządzanie Danymi:** Możliwość globalnego czyszczenia aktywnej listy oraz historii archiwum z poziomu ustawień.

## 🛠 Stos technologiczny

* **Frontend:** React Native (Expo), React Navigation, Axios, Lucide Icons
* **Backend:** Node.js, Express.js (lekkie REST API przechowujące dane w pamięci)
* **Infrastruktura:** Docker & Docker Compose (dla backendu)

## 📦 Wymagania wstępne

* Node.js (zalecane użycie narzędzia nvm)
* Zainstalowane środowisko emulatora (np. Android Studio dla systemu Android)
* Opcjonalnie: Docker Desktop

## ⚙️ Konfiguracja i uruchomienie

Aplikacja składa się z dwóch modułów pracujących w jednym repozytorium.

### 1. Uruchomienie Backendu
Przejdź do folderu backendu. Możesz go uruchomić standardowo przez Node.js lub użyć Dockera.

**Metoda A: Node.js**
```bash
cd backend
npm install
node server.js
```

**Metoda B: Docker Compose**
```bash
cd backend
docker-compose up -d
```

### 2. Konfiguracja i uruchomienie Frontendu
Aby aplikacja mobilna mogła połączyć się z backendem, musisz wskazać jej adres IP swojego komputera w sieci lokalnej.

1. W głównym katalogu projektu (`SmartCart/`) utwórz plik `.env`.
2. Wstaw do niego swój adres IP (upewnij się, że port to 3000):
```env
EXPO_PUBLIC_API_URL=http://<TWOJE_IP>:3000
```

# 3. Zainstaluj zależności i uruchom projekt z czyszczeniem pamięci podręcznej:
```
npm install
npx expo start -c
```

# 4. Aby uruchomić aplikację bezpośrednio na uruchomionym emulatorze Androida:
```
npx expo run:android
```

## 📝 Uwagi do rozwoju

* **Zmienne środowiskowe:** Upewnij się, że adres IP w pliku `.env` jest poprawny dla Twojej sieci lokalnej (użyj `ifconfig` na macOS, aby sprawdzić adres interfejsu en0).
* **Resetowanie danych:** Serwer backendowy przechowuje dane w pamięci operacyjnej (RAM). Po zatrzymaniu procesu `server.js` lub kontenera Docker, listy zostaną zresetowane do stanów początkowych (chyba że zaimplementujesz bazę danych SQLite/PostgreSQL).
* **Nawigacja:** Aplikacja korzysta z `useFocusEffect`, co gwarantuje natychmiastowe odświeżanie danych przy przełączaniu zakładek (np. po dodaniu szablonu lub zarchiwizowaniu listy).