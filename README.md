# Budżet domowy

Aplikacja webowa do prowadzenia domowego budżetu. Pozwala zapisywać wydatki, grupować je w kategorie, ustawiać miesięczne limity i sprawdzać na wykresach, na co idą pieniądze.

Projekt składa się z dwóch części:

- **client**: frontend w Angularze 20,
- **server**: REST API w Node.js (Express 5) z bazą MongoDB.

## Funkcje

- **Transakcje**: dodawanie, edycja i usuwanie wydatków (nazwa, kwota, data, kategoria, opcjonalny opis).
- **Kategorie**: własne kategorie wydatków z kolorem do wyboru.
- **Limity budżetowe**: miesięczny limit dla kategorii wraz z kwotą, która została już wydana.
- **Statystyki**: wydatki według kategorii na wykresie słupkowym (PLN) i kołowym (%).
- **Nawigacja po miesiącach**: przełączanie miesiąca i roku; wybrany okres jest zapisany w adresie URL.
- **Potwierdzenie usunięcia**: przed usunięciem transakcji, kategorii lub limitu aplikacja prosi o potwierdzenie.

## Technologie

| Część       | Technologie                                                         |
| ----------- | ------------------------------------------------------------------- |
| Frontend    | Angular 20, TypeScript, Chart.js + ng2-charts                       |
| Backend     | Node.js, Express 5, Mongoose, Zod (walidacja), Morgan, CORS, dotenv |
| Baza danych | MongoDB                                                             |

## Uruchomienie

### Wymagania

- Node.js 20.19+ (wymagany przez Angulara 20)
- MongoDB uruchomione lokalnie lub dostępne pod własnym adresem

### 1. Serwer

```bash
cd server
cp .env.example .env     # należy ustawić własne wartości
npm install
npm run dev
```

Zmienne w `server/.env`:

| Zmienna       | Opis                       | Domyślnie w `.env.example`             |
| ------------- | -------------------------- | -------------------------------------- |
| `PORT`        | port serwera API           | `5000`                                 |
| `MONGODB_URI` | adres bazy MongoDB         | `mongodb://localhost:27017/homeBudget` |
| `CLIENT_URL`  | adres frontendu (dla CORS) | `http://localhost:4200`                |

### 2. Klient

```bash
cd client
cp .env.example .env     # SERVER_URL = adres serwera API
npm install
npm start
```

Aplikacja będzie dostępna pod adresem http://localhost:4200.

Przed `npm start`, `npm run build` i `npm test` skrypt `scripts/set-env.mjs` sam tworzy plik `src/environments/environment.ts` na podstawie `SERVER_URL` z `client/.env`. Nie należy edytować tego pliku ręcznie.

## API

Serwer udostępnia REST API pod adresem `http://localhost:5000/api` (port ustawiasz zmienną `PORT`).

### Zasady ogólne

**Format odpowiedzi.** Każda odpowiedź JSON ma ten sam kształt:

```json
{ "success": true, "data": ... }
```

```json
{ "success": false, "error": ... }
```

Przy błędzie walidacji (`400`) pole `error` wskazuje, które pola są nieprawidłowe:

```json
{
  "success": false,
  "error": {
    "formErrors": [],
    "fieldErrors": {
      "name": ["Too small: expected string to have >=1 characters"]
    }
  }
}
```

**Miesiąc i rok.** Endpointy, które zwracają dane z jednego miesiąca, przyjmują w adresie zapytania parametry:

| Parametr | Zakres                                    | Domyślnie       |
| -------- | ----------------------------------------- | --------------- |
| `month`  | `0`–`11` (`0` = styczeń, `11` = grudzień) | bieżący miesiąc |
| `year`   | `1900`–`2050`                             | bieżący rok     |

Przykład: `GET /api/transactions?month=11&year=2026`.

### Kategorie: `/api/categories`

| Metoda   | Ścieżka               | Opis                                                       | Odpowiedź                     |
| -------- | --------------------- | ---------------------------------------------------------- | ----------------------------- |
| `GET`    | `/api/categories`     | Lista wszystkich kategorii, posortowana po nazwie malejąco | `200`: tablica kategorii      |
| `GET`    | `/api/categories/:id` | Jedna kategoria                                            | `200`: kategoria, `404`       |
| `POST`   | `/api/categories`     | Tworzy kategorię                                           | `201`: nowa kategoria z `_id` |
| `PUT`    | `/api/categories/:id` | Zmienia nazwę i kolor kategorii                            | `200`: zapisane dane          |
| `DELETE` | `/api/categories/:id` | Usuwa kategorię                                            | `200`: `data: {}`             |

Body dla `POST` i `PUT`:

```json
{ "name": "Jedzenie", "color": "#4adb42" }
```

| Pole    | Typ   | Zasady                                                                                                                                                          |
| ------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`  | tekst | wymagane, 1–50 znaków; serwer usuwa spacje z początku i końca, a wielkość liter ustawia tak, że tylko pierwsza litera jest wielka (`"jEDZENIE"` → `"Jedzenie"`) |
| `color` | tekst | jeden z kolorów: `#fe6f6f` (czerwony), `#6fd0fe` (niebieski), `#736ffe` (fioletowy), `#fe6fc2` (różowy), `#4adb42` (zielony), `#feaa6f` (pomarańczowy)          |

Przykładowa kategoria w odpowiedzi:

```json
{
  "_id": "6754f1c2a1b2c3d4e5f60718",
  "name": "Jedzenie",
  "color": "#4adb42",
  "__v": 0
}
```

### Transakcje: `/api/transactions`

| Metoda   | Ścieżka                          | Opis                                | Odpowiedź                      |
| -------- | -------------------------------- | ----------------------------------- | ------------------------------ |
| `GET`    | `/api/transactions?month=&year=` | Transakcje z wybranego miesiąca     | `200`: tablica transakcji      |
| `GET`    | `/api/transactions/:id`          | Jedna transakcja                    | `200`: transakcja, `404`       |
| `POST`   | `/api/transactions`              | Tworzy transakcję                   | `201`: nowa transakcja z `_id` |
| `PUT`    | `/api/transactions/:id`          | Zastępuje wszystkie pola transakcji | `200`: zapisane dane           |
| `DELETE` | `/api/transactions/:id`          | Usuwa transakcję                    | `200`: `data: {}`              |

Body dla `POST` i `PUT`:

```json
{
  "name": "Zakupy spożywcze",
  "value": 123.45,
  "date": "2026-12-07",
  "category_id": "6754f1c2a1b2c3d4e5f60718",
  "description": "Zakupy na cały tydzień"
}
```

| Pole          | Typ              | Zasady                                                                                   |
| ------------- | ---------------- | ---------------------------------------------------------------------------------------- |
| `name`        | tekst            | wymagane, 1–50 znaków                                                                    |
| `value`       | liczba           | większa od 0, najwyżej 1 000 000; może mieć część dziesiętną                             |
| `date`        | data             | dowolny format czytelny dla `new Date()`, np. `"2026-12-07"`; nie może być z przyszłości |
| `category_id` | tekst            | id istniejącej kategorii; jeśli kategoria nie istnieje, serwer zwraca `404`              |
| `description` | tekst lub `null` | pole wymagane w body, ale może mieć wartość `null`; najwyżej 300 znaków                  |

### Limity: `/api/limits`

Limit to maksymalna kwota, jaką chcesz wydać na jedną kategorię w danym miesiącu.

| Metoda   | Ścieżka                    | Opis                                               | Odpowiedź                 |
| -------- | -------------------------- | -------------------------------------------------- | ------------------------- |
| `GET`    | `/api/limits?month=&year=` | Limity z wybranego miesiąca, każdy z polem `spent` | `200`: tablica limitów    |
| `GET`    | `/api/limits/:id`          | Jeden limit (bez pola `spent`)                     | `200`: limit, `404`       |
| `POST`   | `/api/limits`              | Tworzy limit                                       | `201`: nowy limit z `_id` |
| `PUT`    | `/api/limits/:id`          | Zastępuje wszystkie pola limitu                    | `200`: zapisane dane      |
| `DELETE` | `/api/limits/:id`          | Usuwa limit                                        | `200`: `data: {}`         |

Body dla `POST` i `PUT`:

```json
{
  "value": 800,
  "category_id": "6754f1c2a1b2c3d4e5f60718",
  "month": 11,
  "year": 2026
}
```

| Pole          | Typ              | Zasady                                                                      |
| ------------- | ---------------- | --------------------------------------------------------------------------- |
| `value`       | liczba całkowita | od 1 do 1 000 000; część dziesiętna jest odcinana                           |
| `category_id` | tekst            | id istniejącej kategorii; jeśli kategoria nie istnieje, serwer zwraca `404` |
| `month`       | liczba           | `0`–`11`                                                                    |
| `year`        | liczba           | `1900`–`2050`                                                               |

Przykładowy limit z listy miesięcznej:

```json
{
  "_id": "6754f3a9a1b2c3d4e5f60720",
  "value": 800,
  "category_id": "6754f1c2a1b2c3d4e5f60718",
  "month": 11,
  "year": 2026,
  "spent": 512.3
}
```

`spent` to suma transakcji z tej kategorii w danym miesiącu. Serwer liczy ją przy każdym zapytaniu i nie zapisuje jej w bazie.

### Statystyki: `/api/stats`

| Metoda | Ścieżka                   | Opis                                                 | Odpowiedź                 |
| ------ | ------------------------- | ---------------------------------------------------- | ------------------------- |
| `GET`  | `/api/stats?month=&year=` | Suma wydatków w każdej kategorii w wybranym miesiącu | `200`: tablica podsumowań |

Przykładowa odpowiedź:

```json
{
  "success": true,
  "data": [
    {
      "_id": "6754f1c2a1b2c3d4e5f60718",
      "name": "Jedzenie",
      "color": "#4adb42",
      "total": 950,
      "percentage": 63.33
    },
    {
      "_id": "6754f1c2a1b2c3d4e5f60719",
      "name": "Transport",
      "color": "#6fd0fe",
      "total": 400,
      "percentage": 26.67
    },
    {
      "name": "Bez kategorii",
      "color": "#cccccc",
      "total": 150,
      "percentage": 10
    }
  ]
}
```

| Pole                   | Opis                                                                                                  |
| ---------------------- | ----------------------------------------------------------------------------------------------------- |
| `_id`, `name`, `color` | dane kategorii                                                                                        |
| `total`                | suma transakcji z kategorii w danym miesiącu                                                          |
| `percentage`           | udział kategorii w wydatkach z całego miesiąca, w procentach, z dokładnością do 2 miejsc po przecinku |

- Lista obejmuje wszystkie kategorie, także te bez wydatków (`total: 0`).
- Wyniki są posortowane od największej kwoty.
- Wpis „Bez kategorii” pojawia się tylko wtedy, gdy w miesiącu są transakcje, których kategoria została usunięta.

### Pozostałe ścieżki

- `GET /` i `GET /home` zwracają prostą stronę HTML „Strona główna”.
- Każda inna ścieżka nieopisana w dokumencie zwraca stronę HTML z błędem 404.
