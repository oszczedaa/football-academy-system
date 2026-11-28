# Football Academy Management System

## Opis projektu
System do kompleksowego zarządzania szkółką piłkarską, stworzony na potrzeby projektu z architektury rozwiązań chmurowych. Aplikacja umożliwia zarządzanie kontami użytkowników (trenerzy i zawodnicy), tworzenie harmonogramu zajęć treningowych oraz zapisywanie się na wybrane treningi w oparciu o architekturę trójwarstwową (3-tier).

## Skład zespołu
* **Projekt Manager (PM):** Paweł Oszczęda
* **Frontend Developer:** Aleksandra Formantowicz
* **Backend Developer:** Dorian Pas
* **Database Administrator (DBA):** Tomasz Sawicki

## Architektura systemu (3-Tier)
Projekt wykorzystuje odizolowaną architekturę chmurową podzieloną na trzy warstwy:
1. **Warstwa prezentacji (Web/Frontend):** Odpowiada za interfejs użytkownika (panele dla trenerów oraz zawodników). Komunikuje się z klientem za pomocą szyfrowanego protokołu HTTPS.
2. **Warstwa logiki (App/Backend API):** Prywatne API obsługujące biznesową część systemu.
3. **Warstwa danych (Database):** Bezpieczna baza danych Azure SQL odizolowana od bezpośredniego ruchu zewnętrznego.

## Schemat Architektury
Poniższy diagram przedstawia architekturę 3-tier wdrożoną w chmurze AWS:

![Architektura Systemu](docs/architektura2.png)

## API Endpoints
Tabela głównych punktów końcowych (REST API) wykorzystywanych w komunikacji z frontendem:

| Metoda HTTP | Endpoint URL | Opis operacji | Przykładowy Request / Response |
| :---: | :--- | :--- | :--- |
| `GET` | `/api/players` | Pobieranie listy zawodników | **Resp:** `[{"id": 1, "name": "Jan Kowalski"}]` |
| `POST` | `/api/players` | Dodawanie zawodnika | **Req:** `{ "name": "Nowy" }` <br> **Resp:** `{ "status": "success" }` |
| `PUT` | `/api/players/{id}` | Aktualizacja zawodnika | **Req:** `{ "position": "Obrońca" }` <br> **Resp:** `{ "status": "updated" }` |
| `DELETE`| `/api/players/{id}` | Usunięcie zawodnika | **Resp:** `{ "status": "deleted" }` |

## Instrukcja uruchomienia lokalnego (Quick Start)

Instrukcja uruchomienia poszczególnych warstw systemu na środowisku lokalnym:

### 1. Uruchomienie Backendu
```bash
cd backend
npm install
npm start
```

### 2. Uruchomienie Frontendu
```bash
cd frontend
npm install
npm run dev
```
## Bezpieczeństwo i Hardening Chmury (Blok 09)

| Warstwa | Usługa / Grupa Bezpieczeństwa | Protokół / Port | Źródło (Inbound) | Cel / Opis |
| :--- | :--- | :--- | :--- | :--- |
| **Web (Public)** | AWS CloudFront + S3 | TCP 80 / 443 | `0.0.0.0/0` (Internet) | Publiczny dostęp szyfrowany SSL/TLS z wymuszonym przekierowaniem `HTTP -> HTTPS` |
| **App (Private)** | `app-sg` (`sg-011670bca1032a92b`) | TCP 3000 | `10.0.1.0/24` (Public Subnet) | Ruch API wyłącznie z warstwy Web; porty zarządcze (SSH 22 / RDP 3389) zablokowane |
| **Data (Private)** | `db-sg` | TCP 3306 | `app-sg` (`sg-011670bca1032a92b`) | Całkowita izolacja bazy danych od internetu (`0.0.0.0/0` zablokowane) |

## Monitoring, Obserwowalność i FinOps (Blok 10)

W ramach wdrożenia praktyk Cloud Operations oraz FinOps w projekcie **Football Academy System** skonfigurowano następujące mechanizmy nadzoru nad środowiskiem chmurowym AWS:

* **Kontrola kosztów (AWS Budgets / FinOps):** Utworzono alert budżetowy monitorujący prognozowane i rzeczywiste zużycie zasobów na koncie AWS w celu zapobiegania niekontrolowanym kosztom infrastruktury.
* **Health Check API (`/health`):** W warstwie backendu (`backend/server.js`) udostępniono dedykowany endpoint diagnostyczny `GET /health`, który zwraca kod HTTP `200 OK` oraz status działania usługi (`"status": "UP"`, czas pracy `uptime` oraz status połączenia z bazą danych).
* **Centralne logowanie (Amazon CloudWatch Logs):** Utworzono grupę logów `/football-academy/backend-health` (strumień `health-check-stream`) w regionie `eu-central-1` (Frankfurt) rejestrującą zdarzenia diagnostyczne i odpowiedzi endpointu `/health`.
* **Dashboard operacyjny (Amazon CloudWatch Dashboards):** Skonfigurowano dashboard `football-academy-monitoring` wizualizujący metryki wydajnościowe i zużycie zasobów (m.in. `ConsumedReadCapacityUnits` oraz `ConsumedWriteCapacityUnits`).

## Testy Integracyjne i Automatyczne Testy E2E (Blok 11)

Jakość wdrożeń w chmurze AWS jest weryfikowana automatycznie na dwóch poziomach:
- **Testy integracyjne API (Supertest / Jest):** Sprawdzają poprawność kontraktów REST API (`/api/players`), kody odpowiedzi HTTP (`200 OK`, `201 Created`), nagłówki `application/json` oraz komunikację z bazą danych.
- **Testy End-to-End UI (Playwright):** Symulują działania użytkownika w przeglądarce (otwarcie aplikacji, wypełnienie formularza dodawania zawodnika, weryfikacja aktualizacji tabeli).

### Uruchamianie testów lokalnie

1. **Testy integracyjne API:**
   ```bash
   cd backend
   npm install
   npm test
