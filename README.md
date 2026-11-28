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
