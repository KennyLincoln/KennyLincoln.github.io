# Certificados en PDF

Esta carpeta tiene dos tipos de archivos:

| Archivos | ¿Se suben a GitHub? | Para qué |
|---|---|---|
| `cert-AAAA-nombre.pdf` | ✅ Sí | Copias **limpias** (RUT/RUN tapado en negro, sin texto oculto, escaneos girados al derecho). Son las que abre el portafolio. |
| Tus originales (`2021 Certificado ...pdf`, `CDTP1969 NOTARIA ...pdf`) | ❌ No | Quedan solo en tu PC (los bloquea `.gitignore`). |

En la página, el **nombre** de cada certificado es el enlace: subrayado punteado y, al pasar el cursor, se ilumina en cian.

## Cómo agregar un certificado nuevo
1. Deja el original en esta carpeta y pídele a Claude la copia limpia `cert-AAAA-nombre.pdf`.
2. En `index.html`, agrega a esa línea: `data-cert="./static/certificados/cert-AAAA-nombre.pdf"`.
3. `git add .` → `git commit -m "Nuevo certificado"` → `git push`.

Si un `cert-*.pdf` no existe, el nombre se ve normal (sin enlace roto).
