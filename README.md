# Football Academy Management System

![CI/CD Pipeline](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2088FF?logo=github-actions&logoColor=white)
![Cloud](https://img.shields.io/badge/Cloud-AWS-FF9900?logo=amazon-aws&logoColor=white)
![Release](https://img.shields.io/badge/Version-v1.0.0--rc1-brightgreen)

## Opis projektu
System do kompleksowego zarządzania szkółką piłkarską, stworzony na potrzeby projektu z architektury rozwiązań chmurowych. Aplikacja umożliwia zarządzanie kadrą zawodników i trenerów, tworzenie harmonogramu zajęć treningowych oraz zapisywanie się na wybrane treningi w oparciu o odizolowaną architekturę trójwarstwową (3-tier).

- **Środowisko produkcyjne (Live URL):** `https://TWOJ-ADRES.cloudfront.net`

## Skład zespołu
- **Project Manager (PM):** Paweł Oszczęda
- **Frontend Developer:** Aleksandra Formantowicz
- **Backend Developer:** Dorian Pas
- **Database Administrator (DBA):** Tomasz Sawicki

## Stos technologiczny
- **Frontend (Warstwa Prezentacji):** React, Vite, JavaScript (ES6+), HTML5 / CSS3
- **Backend (Warstwa Logiki):** Node.js, Express.js (REST API)
- **Baza danych (Warstwa Danych):** Relacyjna baza danych SQL (Private Subnet)
- **Chmura i Infrastruktura (AWS):** Amazon S3, Amazon CloudFront (HTTPS/SSL), Amazon EC2, VPC (`lab-vpc`), Security Groups, Amazon CloudWatch, AWS Budgets
- **CI/CD i Testy Automatyczne:** GitHub Actions, Jest, Supertest, Playwright

## Architektura systemu (3-Tier)
Projekt wykorzystuje odizolowaną architekturę chmurową podzieloną na trzy warstwy:
1. **Warstwa prezentacji (Web/Frontend):** Odpowiada za interfejs użytkownika (panele dla trenerów oraz zawodników) hostowany na AWS S3 i udostępniany przez CloudFront z wymuszonym szyfrowaniem HTTPS.
2. **Warstwa logiki (App/Backend API):** Prywatne API Node.js uruchomione na instancji EC2 w podsieci prywatnej, obsługujące logikę biznesową systemu.
3. **Warstwa danych (Database):** Bezpieczna baza danych SQL w podsieci prywatnej AWS, całkowicie odizolowana od bezpośredniego ruchu z internetu.

## Schemat Architektury
Poniższy diagram przedstawia docelową architekturę 3-tier wraz z grupami bezpieczeństwa wdrożoną w chmurze AWS:

```mermaid
graph TD
    Client[Przeglądarka / Klient] -->|HTTPS / 443| Web[Frontend - AWS S3 + CloudFront]
    subgraph AWS Cloud - lab-vpc
        Web -->|REST API / 3000| App[Backend API - EC2 Private Subnet]
        App -->|SQL / 3306| DB[(Baza Danych SQL - Private Subnet)]
        App -->|Logs & Metrics| CW[Amazon CloudWatch]
    end
    subgraph Security Groups
        App --- SG1[app-sg]
        DB --- SG2[db-sg]
    end
```

## API Endpoints
Wszystkie żądania `POST` oraz `PUT` wymagają nagłówka `Content-Type: application/json`. W obecnej wersji systemu (MVP) endpointy są udostępnione dla warstwy frontendowej bez wymaganego tokenu autoryzacyjnego.

| Metoda HTTP | Endpoint URL | Opis operacji | Status HTTP | Autoryzacja | Parametry / Przykładowy Request & Response |
| :---: | :--- | :--- | :---: | :---: | :--- |
| `GET` | `/health` | Sprawdzenie stanu serwera i połączenia z bazą | `200 OK` | Brak | **Resp:** `{"status": "UP", "database": "CONNECTED"}` |
| `GET` | `/api/players` | Pobieranie listy zawodników | `200 OK` | Brak | **Resp:** `[{"id": 1, "name": "Jan Kowalski"}]` |
| `POST` | `/api/players` | Dodawanie nowego zawodnika | `201 Created` | Brak | **Req (body):** `{"name": "Nowy", "position": "Napastnik"}` <br> **Resp:** `{"status": "success"}` |
| `PUT` | `/api/players/{id}` | Aktualizacja danych zawodnika | `200 OK` | Brak | **Param (path):** `id` <br> **Req (body):** `{"position": "Obrońca"}` <br> **Resp:** `{"status": "updated"}` |
| `DELETE` | `/api/players/{id}` | Usunięcie zawodnika | `200 OK` | Brak | **Param (path):** `id` <br> **Resp:** `{"status": "deleted"}` |

## Instrukcja uruchomienia lokalnego (Quick Start)

1. **Klonowanie repozytorium i konfiguracja zmiennych środowiskowych:**
   ```bash
   git clone [https://github.com/oszczedaa/football-academy-system.git](https://github.com/oszczedaa/football-academy-system.git)
   cd football-academy-system
   cp .env.example .env
   ```

2. **Uruchomienie Backendu:**
   ```bash
   cd backend
   npm install
   npm start
   ```

3. **Uruchomienie Frontendu:**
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

W ramach wdrożenia praktyk Cloud Operations oraz FinOps w projekcie **Football Academy Management System** skonfigurowano następujące mechanizmy nadzoru nad środowiskiem chmurowym AWS:

- **Kontrola kosztów (AWS Budgets / FinOps):** Utworzono alert budżetowy z progami ostrzegawczymi (50%, 80%, 100%) monitorujący prognozowane i rzeczywiste zużycie zasobów na koncie AWS w celu zapobiegania niekontrolowanym kosztom infrastruktury.
- **Health Check API (`/health`):** W warstwie backendu (`backend/server.js`) udostępniono dedykowany endpoint diagnostyczny `GET /health`, który zwraca kod HTTP `200 OK` oraz status działania usługi (`"status": "UP"`, czas pracy `uptime` oraz status połączenia z bazą danych).
- **Centralne logowanie (Amazon CloudWatch Logs):** Utworzono grupę logów `/football-academy/backend-health` (strumień `health-check-stream`) w regionie `eu-central-1` (Frankfurt) rejestrującą zdarzenia diagnostyczne i odpowiedzi endpointu `/health`.
- **Dashboard operacyjny (Amazon CloudWatch Dashboards):** Skonfigurowano dashboard `football-academy-monitoring` wizualizujący metryki wydajnościowe i zużycie zasobów (m.in. `ConsumedReadCapacityUnits` oraz `ConsumedWriteCapacityUnits`).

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
   ```

2. **Testy E2E UI (Playwright):**
   ```bash
   cd frontend
   npm install
   npx playwright install
   LIVE_APP_URL=http://localhost:5173 npx playwright test
   ```

### Automatyzacja i raportowanie w CI/CD
W pliku workflow GitHub Actions zdefiniowano zadanie `e2e-tests` uruchamiane automatycznie po wdrożeniu (`needs: deploy-web`). Testy wykonywane są w trybie bezgłowym (Headless) przeciwko zmiennej `secrets.LIVE_APP_URL`, a raporty HTML oraz zrzuty ekranu zapisywane są w sekcji **Artifacts** (`playwright-report`).
