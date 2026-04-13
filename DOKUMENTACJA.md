# Dokumentacja projektu — SmartCart

---

## 1. Specyfikacja

### 1.1 Krótki opis projektu

SmartCart to mobilna aplikacja do zarządzania listami zakupów, umożliwiająca tworzenie, edytowanie i archiwizowanie list produktów. Aplikacja składa się z frontendu w React Native (Expo) oraz backendu REST API w Node.js z bazą danych SQLite. Dane przechowywane są trwale po stronie serwera i dostępne natychmiast po uruchomieniu aplikacji. Interfejs jest w pełni w języku polskim i dostosowany do urządzeń mobilnych z systemem Android.

---

### 1.2 Wymagania funkcjonalne

| ID | Wymaganie funkconalne |
|----|-----------------------|
| F1 | Użytkownik może dodać produkt do listy zakupów podając nazwę, ilość i jednostkę miary (szt / kg / g / l / ml / opak.) |
| F2 | Użytkownik może oznaczyć produkt jako kupiony lub cofnąć oznaczenie (toggle) — widoczny pasek postępu zakupów |
| F3 | Użytkownik może zarchiwizować aktualną listę zakupów; archiwum przechowuje datę i godzinę oraz pełną listę produktów |
| F4 | Użytkownik może tworzyć nazwane szablony list zakupów na podstawie aktualnej listy oraz stosować je do nowej listy jednym przyciskiem |
| F5 | Użytkownik może usunąć pojedynczy produkt, pojedyncze archiwum lub szablon (z potwierdzeniem) |
| F6 | Użytkownik może edytować ilość produktu bezpośrednio na liście zakupów bez konieczności usuwania i dodawania go ponownie |

---

### 1.3 Wymagania pozafunkcjonalne

| ID | Wymaganie pozafunkcjonalne |
|----|---------------------------|
| P1 | Dane użytkownika są trwale przechowywane w relacyjnej bazie danych SQLite i nie są tracone po restarcie serwera |
| P2 | Aplikacja działa poprawnie na urządzeniach z systemem Android w orientacji pionowej, niezależnie od rozmiaru ekranu (obsługa SafeAreaProvider i dynamiczna obsługa klawiatury) |
| P3 | Czas odpowiedzi serwera na operacje lokalne (sieć LAN) nie przekracza 1 sekundy |

---

### 1.4 Potencjalni odbiorcy systemu

1. **Konsumenci indywidualni** — osoby robiące codzienne zakupy spożywcze, które chcą mieć zorganizowaną listę produktów w telefonie i śledzić postęp zakupów na bieżąco.

2. **Rodziny i gospodarstwa domowe** — wiele osób współdzielących jedną listę zakupów prowadzoną centralnie przez serwer; każdy członek rodziny może w czasie rzeczywistym widzieć aktualny stan listy.

---

### 1.5 Potencjalne korzyści biznesowe

1. **Oszczędność czasu** — szablony list zakupów eliminują konieczność ręcznego wpisywania tych samych produktów przy każdych zakupach (np. cotygodniowe zakupy spożywcze).

2. **Redukcja błędów zakupowych** — wizualny pasek postępu i oznaczanie produktów jako kupionych minimalizują ryzyko pominięcia pozycji na liście oraz powielania zakupów.

---

## 2. Dokumentacja techniczna

### 2.1 Stos technologiczny

| Element | Technologia | Wersja |
|---------|-------------|--------|
| Framework mobilny | React Native + Expo | RN 0.81.5 / Expo 54 |
| Nawigacja | React Navigation — Bottom Tabs | 7.x |
| Backend | Node.js + Express | Express 5.x |
| Baza danych | SQLite via better-sqlite3 | 11.x |
| Klient HTTP | axios | 1.x |
| System stylów | StyleSheet (React Native) + własny theme.js | — |
| Ikony | lucide-react-native | 1.8.x |
| Konteneryzacja | Docker + Docker Compose | — |

---

### 2.2 Dokumentacja modeli danych (klas)

#### Model: Item (Produkt na liście)

```
Item
├── id       : String   — unikalny identyfikator (timestamp)
├── name     : String   — nazwa produktu
├── amount   : String   — ilość
├── unit     : String   — jednostka miary: 'szt' | 'kg' | 'g' | 'l' | 'ml' | 'opak.'
└── isBought : Boolean  — czy produkt został kupiony
```

Tabela SQLite: `items`

---

#### Model: Archive (Archiwum listy)

```
Archive
├── id    : String        — unikalny identyfikator (timestamp)
├── date  : String        — data archiwizacji (format pl-PL, np. "10.04.2026, 14:30:00")
└── items : ArchiveItem[] — lista produktów w archiwum
      ├── name   : String
      ├── amount : String
      └── unit   : String
```

Tabele SQLite: `archives` + `archive_items` (relacja 1:N, ON DELETE CASCADE)

---

#### Model: Template (Szablon listy)

```
Template
├── id    : String          — unikalny identyfikator (timestamp)
├── name  : String          — nazwa szablonu (np. "Zakupy tygodniowe")
└── items : TemplateItem[]  — produkty w szablonie
      ├── name   : String
      ├── amount : String
      └── unit   : String
```

Tabele SQLite: `templates` + `template_items` (relacja 1:N, ON DELETE CASCADE)

---

### 2.3 Architektura systemu

```
┌─────────────────────────────┐
│     Telefon Android          │
│  (React Native / Expo Go)    │
│                              │
│  ┌──────────────────────┐    │
│  │     ListScreen       │    │
│  │   TemplatesScreen    │    │
│  │   ArchiveScreen      │    │
│  │   SettingsScreen     │    │
│  └────────┬─────────────┘    │
└───────────┼──────────────────┘
            │ HTTP / REST API
            │ (axios, JSON)
            ▼
┌─────────────────────────────┐
│   Node.js + Express :3000   │
│   (REST API — 14 endpoints) │
└────────────┬────────────────┘
             │ SQL (synchroniczny)
             ▼
┌─────────────────────────────┐
│   SQLite — database.db      │
│  items / archives /         │
│  archive_items / templates  │
│  / template_items           │
└─────────────────────────────┘
```

---

## 3. Komunikacja z częścią serwerową (REST API)

Aplikacja mobilna komunikuje się z backendem za pomocą biblioteki **axios** i protokołu HTTP. Backend udostępnia RESTful API na porcie 3000.

### Pełna lista endpointów

| Metoda | Endpoint | Opis |
|--------|----------|------|
| GET | `/items` | Pobiera aktualną listę produktów |
| POST | `/items` | Dodaje nowy produkt do listy |
| PATCH | `/items/:id` | Edytuje ilość lub przełącza status kupiony |
| DELETE | `/items/:id` | Usuwa produkt z listy |
| DELETE | `/items-all` | Czyści całą listę produktów |
| POST | `/archive` | Archiwizuje aktualną listę i czyści ją |
| GET | `/archives` | Pobiera listę wszystkich archiwów |
| DELETE | `/archives/:id` | Usuwa pojedyncze archiwum |
| DELETE | `/archives-all` | Czyści całe archiwum |
| GET | `/templates` | Pobiera wszystkie szablony |
| POST | `/templates` | Tworzy szablon z aktualnej listy |
| POST | `/templates/apply/:id` | Kopiuje produkty szablonu do listy |
| PATCH | `/templates/:id` | Zmienia nazwę szablonu |
| DELETE | `/templates/:id` | Usuwa szablon |

### Przykłady implementacji komunikacji (`screens/ListScreen.js`)

```js
// F1 — Dodanie produktu (POST)
const addItem = async () => {
  const res = await axios.post(API_URL, { name, amount, unit });
  setItems([...items, res.data]);
};

// F2 — Oznaczenie jako kupiony (PATCH)
const toggleStatus = async (id) => {
  const res = await axios.patch(`${API_URL}/${id}`);
  setItems(items.map(i => i.id === id ? res.data : i));
};

// F6 — Edycja ilości (PATCH z body)
const saveEdit = async (id) => {
  const res = await axios.patch(`${API_URL}/${id}`, { amount: editAmount });
  setItems(items.map(i => i.id === id ? res.data : i));
};

// Pobieranie listy przy wejściu na ekran (GET)
useFocusEffect(useCallback(() => {
  axios.get(API_URL).then(res => setItems(res.data));
}, [setItems]));
```

### Konfiguracja URL backendu

Adres serwera konfigurowany jest przez zmienną środowiskową w pliku `.env`:

```
EXPO_PUBLIC_API_URL=http://192.168.x.x:3000
```

---

## 4. Warstwa funkcjonalna

Poniższa tabela pokazuje zgodność implementacji z wymaganiami funkcjonalnymi:

| ID | Wymaganie | Ekran | Funkcja | Endpoint |
|----|-----------|-------|---------|----------|
| F1 | Dodawanie produktu | `ListScreen.js` | `addItem()` | POST /items |
| F2 | Oznaczanie jako kupiony | `ListScreen.js` | `toggleStatus()` | PATCH /items/:id |
| F3 | Archiwizacja listy | `App.js` | `archiveCurrentList()` | POST /archive |
| F4 | Szablony | `TemplatesScreen.js` | `applyTemplate()` | POST /templates/apply/:id |
| F5 | Usuwanie | `ListScreen.js`, `ArchiveScreen.js`, `TemplatesScreen.js` | `deleteItem()`, `deleteArchive()`, `deleteTemplate()` | DELETE /... |
| F6 | Edycja ilości | `ListScreen.js` | `saveEdit()` | PATCH /items/:id |

---

## 5. Warstwa widoku

### Motyw kolorystyczny

Kolory zdefiniowane centralnie w `styles/theme.js`:

| Nazwa | Wartość | Zastosowanie |
|-------|---------|--------------|
| `yellow` | `#FBBF24` | Nagłówek, tab bar, przyciski główne |
| `green` | `#10b981` | Przycisk dodawania (+), zapis szablonu, pasek postępu |
| `red` | `#ef4444` | Ikony usuwania |
| `redLight` | `#fef2f2` | Tło przycisków usuwania |
| `white` | `#ffffff` | Tło ekranów, karty |
| `dark` | `#1e293b` | Tekst główny |

### Ekrany aplikacji

| Ekran | Plik | Opis widoku |
|-------|------|-------------|
| Lista zakupów | `screens/ListScreen.js` | Pasek postępu, lista produktów, pole dodawania |
| Szablony | `screens/TemplatesScreen.js` | Karty szablonów z rozwijaniem |
| Archiwum | `screens/ArchiveScreen.js` | Karty archiwalnych list z datą |
| Opcje | inline w `App.js` | Logo, nazwa, przyciski zarządzania danymi |

### Responsywność

- `SafeAreaProvider` z `react-native-safe-area-context` — poprawne marginesy na każdym urządzeniu Android
- Dynamiczna obsługa klawiatury (`Keyboard.addListener`) — pole dodawania produktu widoczne ponad klawiaturą
- Orientacja: portrait (zablokowana w `app.json`)

---

## 6. Konwencje nazewnicze i formatowanie kodu

- **Komponenty React** — PascalCase: `ListScreen`, `TemplatesScreen`, `ArchiveScreen`
- **Funkcje i zmienne** — camelCase: `addItem`, `toggleStatus`, `archiveCurrentList`
- **Stałe konfiguracyjne** — UPPER_SNAKE_CASE: `API_URL`, `TEMPLATE_API`, `UNITS`
- **Style** — camelCase w obiektach `StyleSheet`: `archiveBtn`, `deleteBtn`, `progressBarFill`
- **Kolory** — centralizacja w `styles/theme.js`, używane jako `colors.yellow`, `colors.green` itd.
- **Pliki** — PascalCase dla komponentów, camelCase dla modułów pomocniczych (`theme.js`, `db.js`)

---

## 7. Struktura projektu

```
Shoping-List-React-Native/
├── App.js                    # Główna nawigacja + SettingsScreen
├── index.js                  # Rejestracja komponentu Expo
├── app.json                  # Konfiguracja Expo (ikony, orientacja, Android)
├── .env                      # Konfiguracja URL backendu (nie w repo)
├── .env.example              # Szablon zmiennych środowiskowych
├── DOKUMENTACJA.md           # Niniejszy dokument
├── assets/
│   ├── shopping-cart.png     # Logo aplikacji
│   └── icon.png / splash-icon.png
├── screens/
│   ├── ListScreen.js         # Ekran głównej listy zakupów
│   ├── TemplatesScreen.js    # Ekran szablonów
│   └── ArchiveScreen.js      # Ekran archiwum
├── styles/
│   └── theme.js              # Globalny system kolorów i stylów
└── backend/
    ├── server.js             # Express REST API (14 endpointów)
    ├── db.js                 # Inicjalizacja SQLite, schema, seeding
    ├── database.db           # Plik bazy danych SQLite (nie w repo)
    ├── package.json
    ├── Dockerfile
    └── docker-compose.yml
```
