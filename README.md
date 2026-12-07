# Portafolio 2026 · Kenny Lincoln Bugueño Sotelo

**Ingeniero de Ejecución en Minas | Desarrollador Full-Stack Python & IA**
Calama / Antofagasta, Chile · [LinkedIn](https://www.linkedin.com/in/klbs/) · [GitHub](https://github.com/KennyLincoln)

Portafolio web con diseño **Bento Grid Industrial Tech** (oscuro, acentos cobre y cian) que une mi experiencia en operaciones mineras con desarrollo de software e IA generativa.

## Impacto en cifras

| Métrica | Contexto |
| :--- | :--- |
| **80** personas lideradas | Parada de planta, Codelco División Ministro Hales |
| **+96%** trazabilidad | Sistema de calidad ISO 9001:2015, Enaex EMTS · Codelco Gabriela Mistral |
| **36 HH → 1-3 HH** por ciclo QA/QC | Automatización del flujo de datos mina ↔ área técnica |
| **100%** trazabilidad de muestras | Planta piloto Jameson Cell, Minera Escondida BHP |
| **0** incidentes CTP | Gestión HSEC bajo ISO 9001, 14001 y 45001 |
| **+120** pruebas automatizadas | Asistente IA con RAG y API, WATERisLIFE (Accenture · Skillnest) |

## Casos de impacto (Desafío → Aporte técnico → Impacto medible)

- **Asistente IA WATERisLIFE (2026)** · Accenture, Skillnest: Python, LLMs Gemini, RAG y agentes. **+120 pruebas automatizadas.**
- **Trazabilidad Sondajes AR-DDH · Marimaca Copper (2026)** · Copacoyo SpA: flujo de muestras AR/DDH con controles digitales, checklists y reportes técnicos. **9 meses de campaña.**
- **Automatización QA/QC ISO 9001 · Enaex / Codelco (2022)**: sistema de calidad ISO 9001:2015 y flujo de datos automatizado. **36 HH → 1-3 HH por ciclo · +96% trazabilidad.**
- **HACKAMINE · Minería 4.0 BHP (2025)** · Fundación Chile: **3 desafíos reales de BHP** (relaves, comunicación radial mina, logística de cobre).

### Fotos de los casos (`static/img/`, 16:9, 1280×720)

`proyecto-waterislife.jpg` · `proyecto-marimaca-sondajes.jpg` · `proyecto-qaqc-enaex.jpg` · `proyecto-hackamine-bhp.jpg`

Mientras falte una foto, la tarjeta muestra un gradiente técnico con ícono. Para activarla, en `index.html` cambia `data-src=` por `src=` en el `<img>` de ese caso.

## Tecnología

- **Frontend:** HTML5 semántico, CSS3 (variables, Grid, Flexbox, Mobile-First) y JavaScript Vanilla.
- **Interacciones:** badge "Disponible" con pulso, modal `<dialog>` "Ver detalle del caso", WhatsApp con mensaje prellenado, menú sticky con scrollspy, línea de tiempo "Avance de Perforación" animada con el scroll, filtro de experiencia por categoría, descarga del CV, copiar email al portapapeles, validación del formulario y animaciones con `IntersectionObserver`.
- **Diseño híbrido Dark + Crisp White:** Hero, KPIs, Trayectoria y Contacto en oscuro; Proyectos y Formación en blanco con contraste WCAG AA.
- **Open Graph** listo para compartir en LinkedIn.
- **Sin dependencias pesadas** y sin claves ni secretos en el cliente.

## Estructura

```
├── index.html          # Página principal (raíz para GitHub Pages)
├── static/
│   ├── css/style.css   # Variables, reset y Bento Grid Mobile-First
│   ├── js/main.js      # Scrollspy, línea de tiempo, filtros, copiar email, formulario
│   ├── docs/           # CV_Kenny_Bugueno_Sotelo_2026.pdf (botón Descargar CV)
│   └── img/            # Fotos optimizadas para web + og-kenny.jpg (vista previa LinkedIn 1200x630)
└── README.md
```

## Ver en local

```bash
python -m http.server 8000
# Abrir http://localhost:8000
```

## Hoja de ruta

- [x] **Fase 1:** sitio estático publicado en GitHub Pages.
- [ ] **Fase 2:** migración a Flask MVC (`flask_app/templates`, `static`, `controllers`, `models`) con MySQL, consultas parametrizadas y formulario de contacto vía `fetch()`.
- [ ] **Fase 3:** despliegue en AWS EC2 con Gunicorn y Nginx.

## Idiomas (Español / English)

- El botón **ES / EN** de la cabecera cambia todo el sitio sin recargar.
- En `index.html` el texto en español va normal y la traducción en `data-en="..."`
  (atributos: `data-en-alt`, `data-en-placeholder`, `data-en-aria-label`, `data-en-href`).
- Los mensajes que genera JavaScript están en el diccionario `MESSAGES` de `static/js/main.js`.
- La elección se guarda en el navegador. Para compartir directo en inglés: `.../?lang=en`.

## Fotos de proyectos pendientes

Cuando tengas la foto, guárdala con este nombre en `static/img/` y en `index.html`
cambia `data-src` por `src` en la línea de ese proyecto:

- `proyecto-waterislife.jpg`

## Privacidad del CV

- El sitio **no publica** el PDF del CV. Los botones "Solicitar CV" abren un correo prellenado
  para que el reclutador lo pida, y tú decides a quién enviarlo.
- `.gitignore` excluye `docs/`, `static/docs/` y todos los `.pdf`, para que no se suban a GitHub por error.

## Contador de visitas (GoatCounter, gratis y sin cookies)

1. Crea tu cuenta en https://www.goatcounter.com y elige un código (ej: `kennylincoln`).
2. En Settings, activa **"Allow adding visitor counts on your website"**.
3. En `index.html`, escribe tu código en `<meta name="goatcounter" content="kennylincoln">`.
4. El contador aparece en el pie de página solo en el sitio publicado (no cuenta tus pruebas en localhost).

## Proyecto "En desarrollo" (WATERisLIFE)

Cuando termine el curso: guarda `static/img/proyecto-waterislife.jpg`, cambia `data-src` por `src`
y quita la clase `project--wip`, el bloque `.wip-overlay` y la etiqueta `.status-badge`.
