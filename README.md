# 🧀 Cheess — Plataforma de Ajedrez Minimalista (*Chess + Cheese*)

**Cheess** es una aplicación web de ajedrez gratuita, responsiva y de código abierto inspirada en la experiencia de Chess.com, con identidad visual propia: ratoncito con corona dorada, tablero de queso con marco de madera cálida y piezas vectoriales cartoon minimalistas.

---

## 📁 Estructura del Proyecto

```text
Cheess/
├── index.html
├── package.json
├── vite.config.js
├── .env.example
├── supabase/
│   └── schema.sql                # Tablas profiles y games + políticas RLS
├── public/
│   └── favicon.svg               # Mascota oficial Cheess (ratón con corona)
└── src/
    ├── main.jsx
    ├── index.css                 # Tailwind CSS + textura de madera + animaciones
    ├── App.jsx                   # Shell principal, navegación, vistas y modales
    ├── config/
    │   └── config.js             # Configuración central (donaciones, temas, bots, entrenadores, Supabase)
    ├── hooks/
    │   └── useChessGame.js       # Reglas chess.js, relojes, premoves, IA, online, revisión
    ├── engine/
    │   ├── stockfish.js          # Web Worker Stockfish.js (CDN) + fallback local alfa-beta
    │   ├── classifier.js         # Clasificación (!!, !, ★, ?, ??) y precisión (0-100%)
    │   └── coachLogic.js         # Comentarios reactivos en español para los 4 entrenadores
    ├── lib/
    │   ├── supabase.js           # Cliente Supabase con degradación elegante a LocalStorage
    │   ├── storage.js            # Persistencia de perfiles, ajustes y partidas
    │   ├── realtime.js           # Salas online por código/enlace (Broadcast & Presence)
    │   └── audio.js              # Sonidos reales con Web Audio API
    └── components/
        ├── CheessLogo.jsx        # Mascota SVG y avatares de bots/jugador
        ├── ChessPieces.jsx       # Piezas SVG cartoon minimalistas (3 temas)
        ├── CheeseBoard.jsx       # Tablero interactivo (drag&drop, clic, flechas, badges, agujeros de queso)
        ├── EvalBar.jsx           # Barra de evaluación vertical en vivo
        ├── PlayerBar.jsx         # Barra superior/inferior con reloj en cápsula y badge ELO
        ├── CoachAvatar.jsx       # 4 entrenadores SVG animados reactivos
        ├── Sidebar.jsx           # Barra lateral colapsable + nav inferior móvil
        ├── RightPanel.jsx        # Coach, historial SAN con badges, controles y revisión
        ├── NewGameModal.jsx      # Selector de modo, bots, entrenadores, tiempo y color
        ├── AuthModal.jsx         # Google OAuth, correo/contraseña e invitado
        ├── DonateModal.jsx       # Apoya Cheess (Colombia Nequi/QR + Ko-fi)
        ├── SettingsModal.jsx     # Selector de temas, piezas y preferencias
        ├── PromotionModal.jsx    # Selector de coronación
        ├── ArchiveView.jsx       # Historial de partidas guardadas
        ├── BotsView.jsx          # Galería de bots (400 a 2050 ELO)
        ├── LearnView.jsx         # Entrenadores y guía de clasificación
        └── OnlineView.jsx        # Crear/unirse a salas online con enlace compartible
```

---

## 🚀 Desarrollo Local

```bash
npm install
cp .env.example .env
npm run dev
```

La app funciona **inmediatamente sin configurar Supabase** en modo invitado (con guardado en `LocalStorage`).

---

## 🗄️ Configuración de Supabase (Gratis)

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com).
2. Ve a **SQL Editor** → **New query**, pega todo el contenido de [`supabase/schema.sql`](supabase/schema.sql) y presiona **Run**.
3. Ve a **Project Settings → API** y copia:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`
4. Pégalas en tu archivo `.env` (y en las variables de entorno de Vercel/Cloudflare Pages).

---

## 🔐 Cómo habilitar Google OAuth en Supabase

1. En **Google Cloud Console**:
   - Crea un proyecto (o usa uno existente).
   - Ve a **APIs y servicios → Pantalla de consentimiento de OAuth** (tipo *External*).
   - Ve a **Credenciales → Crear credenciales → ID de cliente de OAuth** (tipo *Aplicación web*).
   - En **URI de redirección autorizados**, agrega:
     ```text
     https://TU-PROYECTO.supabase.co/auth/v1/callback
     ```
   - Copia el **Client ID** y **Client Secret**.
2. En **Supabase Dashboard**:
   - Ve a **Authentication → Providers → Google**, actívalo y pega el **Client ID** y **Client Secret**.
   - Ve a **Authentication → URL Configuration**:
     - En **Site URL**, pon tu URL de producción (ej. `https://cheess.pages.dev`).
     - En **Redirect URLs / Authorized Redirect URLs**, agrega:
       ```text
       http://localhost:5173
       https://cheess.pages.dev
       https://cheess.pages.dev/**
       ```
       *(o tu dominio de Vercel: `https://tu-app.vercel.app/**`)*.

---

## 🌐 Despliegue Gratis (Cloudflare Pages o Vercel)

### Opción A: Cloudflare Pages
1. Sube este repositorio a GitHub.
2. En Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
3. Configuración de compilación:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Agrega las variables de entorno `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (y opcionales `VITE_NEQUI_NUMBER`, `VITE_NEQUI_QR_URL`, `VITE_KOFI_URL`).
5. Despliega.

### Opción B: Vercel
1. Importa tu repositorio en [vercel.com](https://vercel.com).
2. Vercel detectará Vite automáticamente (`npm run build` → `dist`).
3. Agrega tus variables de entorno en **Settings → Environment Variables**.
4. Haz clic en **Deploy**.

---

## 💖 Configurar Donaciones ("Apoya Cheess")

Puedes editar tus datos de donación desde `.env` o directamente en [`src/config/config.js`](src/config/config.js):
- `CONFIG.donations.nequiNumber`
- `CONFIG.donations.nequiQrUrl` (por ejemplo `/nequi-qr.png` colocado en la carpeta `public/`)
- `CONFIG.donations.kofiUrl`
