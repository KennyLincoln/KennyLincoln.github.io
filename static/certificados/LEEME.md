# Certificados en PDF

Esta carpeta tiene dos tipos de archivos:

| Archivos | ¿Se suben a GitHub? | Para qué |
|---|---|---|
| `cert-AAAA-nombre.pdf` | ✅ Sí | Copias **limpias**: el RUT/RUN está tapado con negro y sin texto oculto. Son las que abre el portafolio. |
| Tus originales (`2021 Certificado ...pdf`, `CDTP1969 NOTARIA ...pdf`) | ❌ No | Quedan solo en tu PC (los bloquea `.gitignore`). |

## Cómo agregar un certificado nuevo
1. Pídele a Claude que prepare la copia limpia (tapa el RUT) con nombre `cert-AAAA-nombre.pdf`.
2. Agrega en `index.html`, en la certificación: `data-cert="./static/certificados/cert-AAAA-nombre.pdf"`.
3. `git add .` → `git commit -m "Nuevo certificado"` → `git push`.

Si un `cert-*.pdf` no existe, esa fila se ve normal (sin enlace roto).
