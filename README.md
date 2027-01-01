# Error Explainer

Minimalistička full-stack web aplikacija za brzo i pregledno objašnjavanje programskih grešaka (stack traceova, upozorenja prevoditelja i isječaka koda). Unesena greška šalje se na backend koji pomoću Gemini API-ja vraća strukturirano objašnjenje u 3 kratke točke: **uzrok**, **kako popraviti** i **na što paziti idući put**.

## Značajke

- **Podrška za više jezika:** radi s porukama i isječcima koda iz C/C++, JavaScripta, Pythona i drugih jezika.
- **Formatirani prikaz bez vanjskih biblioteka:** lagani ugrađeni parser u Reactu pretvara `**podebljani tekst**` i `` `inline kod` `` u čitljive HTML elemente.
- **Kopiranje jednim klikom:** gumb *Kopiraj* u kartici s rezultatom sprema objašnjenje u međuspremnik uz vizualnu povratnu informaciju.
- **Obrada grešaka i validacija:** ograničenje unosa na 4000 znakova, provjera praznog polja i generički `502` odgovor pri greškama vanjskog API-ja (bez curenja osjetljivih detalja).
- **Minimalistički UI:** tamna i svijetla tema putem CSS varijabli s responzivnim rasporedom.

## Tech Stack

- **Backend:** Python, FastAPI, Uvicorn, Pydantic (`gemini-3.5-flash-lite`)
- **Frontend:** React, Vite, prilagođeni CSS (bez dodatnih UI ili Markdown paketa)

## Struktura projekta

```text
error-explainer/
├── assets/
│   └── screenshots/
│       ├── c-prompt.png
│       ├── c-solution.png
│       ├── js-prompt.png
│       ├── js-solution.png
│       ├── python-prompt.png
│       └── python-solution.png
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── .env               # nije u Gitu
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md
```

## Primjeri u radu

### 1. C — neinicijalizirana varijabla
| Prompt | Rješenje |
| :--- | :--- |
| ![C prompt](assets/screenshots/c-prompt.png) | ![C rješenje](assets/screenshots/c-solution.png) |

### 2. JavaScript — `TypeError`
| Prompt | Rješenje |
| :--- | :--- |
| ![JS prompt](assets/screenshots/js-prompt.png) | ![JS rješenje](assets/screenshots/js-solution.png) |

### 3. Python — `KeyError`
| Prompt | Rješenje |
| :--- | :--- |
| ![Python prompt](assets/screenshots/python-prompt.png) | ![Python rješenje](assets/screenshots/python-solution.png) |