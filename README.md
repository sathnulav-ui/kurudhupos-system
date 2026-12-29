# Kurudhu POS PRO MAX (Multi-File Source Project)

Complete modular front-end project for a Sri Lankan cinnamon (**කුරුඳු**) buying center and wholesale distribution shop.

## Project Structure

```text
kurudhu-pos-pro-max/
├── index.html              # Semantic HTML layout (Login, Sidebar, Header, All Views & Modals)
├── css/
│   └── styles.css          # Custom gradients, KPI cards, vivid buttons, print layout styles
├── js/
│   ├── config.js           # Tailwind theme config, EN/SI translations (I18N), default sample data
│   ├── state.js            # localStorage state load/save, activity log, LKR & KG/g helpers, toast
│   ├── dashboard-pos.js    # Navigation, Dashboard KPIs/charts, Fullscreen POS, Buy Cinnamon
│   ├── inventory-crm.js    # Stock table, Batch/Barcode/QR, Credits, Suppliers, Shops, Reports & CSV
│   ├── auth-pro-modals.js  # Admin Login/Create Account, PRO Tools, Finance PRO, Admin & Modals
│   └── app.js              # DOMContentLoaded event listeners, keyboard shortcuts & initial boot
└── README.md               # This guide
```

## How to Run Locally

1. Extract the ZIP folder.
2. Double-click `index.html` to open it in Chrome, Edge, or Firefox (or serve via VS Code **Live Server**).
3. On first launch, create your Admin account. All account info and business data stay saved locally in your browser's `localStorage` (no backend server required).
4. Use **Backup / Restore (.json)** inside the sidebar or **PRO Tools** tab to move or save your data anytime.

## Keyboard Shortcuts (in POS Terminal)
- `F2` — Focus product search
- `F8` — Switch payment mode to Cash
- `F9` — Switch payment mode to Credit
- `Esc` — Close modal / Return to Dashboard

