/* ================================================================
   Portafolio 2026 · Kenny Bugueño Sotelo
   JavaScript Vanilla, sin librerías ni secretos.

   Módulos:
     1. Cabecera: alto real + scrollspy (enlace activo en cobre)
     2. Línea de tiempo "Avance de Perforación" + filtros de experiencia
     3. Botón "Copiar email" con aviso visual
     4. Validación y feedback del formulario de contacto (modo estático)
     5. Animaciones de aparición con IntersectionObserver (+ contadores KPI)
     6. Año automático en el footer
     7. Imágenes de casos con fallback (sin errores 404 en consola)
     8. Modal "Ver detalle del caso" con <dialog> nativo
     9. Idioma Español / English (botón ES / EN en la cabecera)
    10. Contador de visitas discreto (GoatCounter, sin cookies)
    11. Carrusel "En terreno" (deslizar, flechas, puntos y teclado)
    12. v50 · Divulgación progresiva: "Ver 4 casos más", trayectoria
        compacta (4 cargos recientes + "Ver trayectoria completa"),
        detalle de cada cargo en el modal y Formación en pestañas
   ================================================================ */

'use strict';

// true si el usuario pidió "reducir movimiento" en su sistema operativo
const REDUCE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
  // Marca que JS está activo: el CSS solo oculta .reveal si existe esta clase
  document.documentElement.classList.add('js');

  initHeaderHeight();
  initScrollSpy();
  const timeline = initTimeline();
  initLanguage(timeline);              // primero el idioma: el resto usa t()
  initExperienceFilter(timeline);
  initTimelineMore(timeline);          // v50: 4 cargos visibles + "Ver trayectoria completa"
  initMoreToggles();                   // v50: "Ver 4 casos más"
  initCaseFilters();                   // v62: filtro por categoría en Casos
  initCopyEmail();                     // v62: copiar correo en 1 clic
  initScheduleCta();                   // v62: "Agendar conversación" abre el formulario
  initTabs();                          // v50: Formación · Licencias · Certificaciones
  initCopyEmail();
  initCertificates();
  initContactForm();
  initRevealAnimations();
  initYear();
  document.querySelectorAll('.project__media').forEach(initProjectMedia);
  initCaseModal();
  initVisitCounter();
  initCarousel();
});

/* ---------------------------------------------------------------
   1a. ALTO REAL DE LA CABECERA
   Guarda la altura en --header-h para que los anclas (#kpis, etc.)
   no queden escondidas bajo el menú sticky.
   --------------------------------------------------------------- */
function initHeaderHeight() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const update = () => {
    document.documentElement.style.setProperty('--header-h', `${header.offsetHeight}px`);
  };
  update();
  window.addEventListener('resize', update, { passive: true });
}

/* ---------------------------------------------------------------
   1b. SCROLLSPY
   Observa cada <section data-spy> y activa su enlace del menú.
   --------------------------------------------------------------- */
function initScrollSpy() {
  const links = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('section[data-spy]'));
  const scroller = document.querySelector('.nav__scroller');
  if (!links.length || !sections.length || !('IntersectionObserver' in window)) return;

  let currentId = '';

  const setActive = (id) => {
    if (id === currentId) return;
    currentId = id;

    links.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('nav-link--active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
        // En móvil, desliza la franja del menú para que el enlace activo se vea
        if (scroller && scroller.scrollWidth > scroller.clientWidth) {
          const left = link.offsetLeft - (scroller.clientWidth - link.offsetWidth) / 2;
          scroller.scrollTo({ left, behavior: REDUCE_MOTION ? 'auto' : 'smooth' });
        }
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  // La "línea de detección" es una franja delgada al 40% de la pantalla:
  // la sección que la cruza es la sección activa.
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { rootMargin: '-40% 0px -59% 0px', threshold: 0 });

  sections.forEach((section) => observer.observe(section));

  // Caso especial: al llegar al final de la página, activa la última sección
  // (Contacto puede ser muy corta para cruzar la línea de detección).
  window.addEventListener('scroll', () => {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) setActive(sections[sections.length - 1].id);
  }, { passive: true });

  setActive(sections[0].id);
}

/* ---------------------------------------------------------------
   2a. LÍNEA DE TIEMPO "AVANCE DE PERFORACIÓN"
   - .timeline-track va del primer al último nodo visible.
   - .timeline-progress crece con scaleY() según el scroll (rAF + passive).
   - Cada .timeline-node se ilumina (.is-lit) al entrar al viewport.
   Devuelve { refresh } para que el filtro pueda recalcular la línea.
   --------------------------------------------------------------- */
function initTimeline() {
  const wrap = document.getElementById('timeline');
  if (!wrap) return { refresh() {} };

  const track = wrap.querySelector('.timeline-track');
  const progress = wrap.querySelector('.timeline-progress');
  const items = Array.from(wrap.querySelectorAll('.tl-item'));
  let ticking = false;

  // Centro vertical de un nodo, medido desde el borde superior de .timeline
  const nodeCenter = (item) => {
    const node = item.querySelector('.timeline-node');
    return node.offsetTop + item.offsetTop + node.offsetHeight / 2;
  };

  // Ajusta el eje para que empiece y termine en los nodos visibles
  function layoutTrack() {
    const visible = items.filter((item) => !item.classList.contains('is-hidden'));
    if (!visible.length) {
      track.style.display = 'none';
      return;
    }
    track.style.display = '';
    const top = nodeCenter(visible[0]);
    const bottom = nodeCenter(visible[visible.length - 1]);
    track.style.top = `${top}px`;
    track.style.bottom = 'auto';
    track.style.height = `${Math.max(bottom - top, 0)}px`;
  }

  // Calcula cuánto de la línea está "perforado" (0 a 1)
  function updateProgress() {
    ticking = false;
    if (REDUCE_MOTION) {
      progress.style.transform = 'scaleY(1)';
      return;
    }
    const rect = track.getBoundingClientRect();
    const anchor = window.innerHeight * 0.6;          // punto de "perforación" en pantalla
    const ratio = rect.height > 0 ? (anchor - rect.top) / rect.height : 0;
    const clamped = Math.min(Math.max(ratio, 0), 1);
    progress.style.transform = `scaleY(${clamped})`;
  }

  // Throttle con requestAnimationFrame: como máximo 1 cálculo por cuadro
  const requestUpdate = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateProgress);
    }
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', () => {
    layoutTrack();
    requestUpdate();
  }, { passive: true });
  // Las fuentes web cambian la altura de los textos: recalcula al cargarlas
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { layoutTrack(); requestUpdate(); });
  }

  // Ilumina nodos: encendido si está en pantalla o ya quedó arriba
  const lightNode = (node, lit) => {
    node.classList.toggle('is-lit', lit);
    node.closest('.tl-item').classList.toggle('is-lit', lit);
  };

  if (REDUCE_MOTION || !('IntersectionObserver' in window)) {
    wrap.querySelectorAll('.timeline-node').forEach((node) => lightNode(node, true));
  } else {
    const nodeObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const passed = entry.boundingClientRect.top < (entry.rootBounds ? entry.rootBounds.top : 0);
        lightNode(entry.target, entry.isIntersecting || passed);
      });
    }, { rootMargin: '0px 0px -40% 0px', threshold: 0 });

    wrap.querySelectorAll('.timeline-node').forEach((node) => nodeObserver.observe(node));
  }

  layoutTrack();
  updateProgress();

  return {
    refresh() {
      layoutTrack();
      requestUpdate();
    },
  };
}

/* ---------------------------------------------------------------
   2b. FILTRO DE EXPERIENCIA
   Botón: data-filter="datos"  ·  Ítem: data-category="operaciones datos"
   Después de filtrar, recalcula la línea de tiempo.
   --------------------------------------------------------------- */
function initExperienceFilter(timeline) {
  const buttons = document.querySelectorAll('.filter');
  const items = document.querySelectorAll('#timeline .tl-item');
  const status = document.getElementById('filter-status');
  if (!buttons.length || !items.length) return;

  const applyFilter = (filter) => {
    let visible = 0;
    items.forEach((item) => {
      const categories = item.dataset.category.split(' ');
      const show = filter === 'todos' || categories.includes(filter);

      item.classList.toggle('is-hidden', !show);
      item.classList.remove('is-filtered-in');
      if (show) {
        visible += 1;
        void item.offsetWidth;                 // reinicia la animación CSS
        item.classList.add('is-filtered-in');
      }
      // Zigzag (escritorio): uno a la derecha, el siguiente a la izquierda, contando solo los visibles
      item.classList.toggle('tl-item--alt', show && visible % 2 === 0);
    });
    if (status) status.textContent = t('filterStatus', { visible, total: items.length });
    timeline.refresh();                        // nueva altura del eje y del progreso
  };

  // Zigzag inicial (todos visibles)
  items.forEach((item, i) => item.classList.toggle('tl-item--alt', i % 2 === 1));

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      applyFilter(btn.dataset.filter);
    });
  });
}

/* ---------------------------------------------------------------
   3. COPIAR EMAIL AL PORTAPAPELES
   --------------------------------------------------------------- */
function initCopyEmail() {
  // Sirve para todos los botones .copy-btn (correo y WhatsApp).
  // data-copy = texto a copiar · data-feedback = id del mensaje · data-ok = clave del mensaje de éxito
  document.querySelectorAll('.copy-btn').forEach((button) => {
    const feedback = document.getElementById(button.dataset.feedback);
    let timer;

    const showResult = (ok) => {
      button.textContent = ok ? t('copied') : t('copy');
      button.classList.toggle('is-copied', ok);
      if (feedback) feedback.textContent = ok ? t(button.dataset.ok || 'copyOk') : t('copyFail');
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.textContent = t('copy');
        button.classList.remove('is-copied');
        if (feedback) feedback.textContent = '';
      }, 2500);
    };

    button.addEventListener('click', async () => {
      const text = button.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);   // https:// y localhost
        showResult(true);
      } catch {
        // Respaldo para file:// o navegadores antiguos
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'absolute';
        temp.style.left = '-9999px';
        document.body.appendChild(temp);
        temp.select();
        const ok = document.execCommand('copy');
        temp.remove();
        showResult(ok);
      }
    });
  });
}

/* ---------------------------------------------------------------
   3b. CERTIFICADOS EN PDF
   Cada <li data-cert="./static/certificados/archivo.pdf"> convierte su
   NOMBRE (el <strong> o la etiqueta .tag) en un enlace al PDF, SOLO si
   ese PDF existe (se comprueba con una petición HEAD). Así no hay enlaces
   rotos. El PDF se abre en una pestaña nueva: funciona en PC, tablet y celular.
   Nota: se envuelve el elemento completo (no su texto) para que el
   cambio de idioma ES/EN no borre el enlace.
   --------------------------------------------------------------- */
function initCertificates() {
  const items = document.querySelectorAll('[data-cert]');
  if (!items.length || location.protocol === 'file:') return;

  const checked = new Map();   // un PDF usado 2 veces se consulta 1 sola vez
  const exists = (url) => {
    if (!checked.has(url)) {
      checked.set(url, fetch(url, { method: 'HEAD', cache: 'no-store' })
        .then((res) => res.ok && (res.headers.get('content-type') || '').includes('pdf'))
        .catch(() => false));
    }
    return checked.get(url);
  };

  items.forEach(async (item) => {
    const url = item.dataset.cert;
    if (!(await exists(url))) return;

    const title = item.querySelector(':scope > strong, :scope > .tag');
    if (!title) return;
    const link = document.createElement('a');
    link.className = 'cert-link';
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.title = t('certView');
    title.replaceWith(link);
    link.appendChild(title);
    item.classList.add('has-cert');
  });

  initCertViewer();
}

/* ---------------------------------------------------------------
   3c. VISOR DE CERTIFICADOS (con botón "← Volver")
   Antes el PDF se abría en otra pestaña y en el celular no había
   cómo volver. Ahora el clic abre un <dialog> dentro del sitio con
   la imagen del certificado (static/certificados/preview/NOMBRE.jpg).
   - "← Volver al portafolio", Esc, clic fuera o el botón ATRÁS del
     celular cierran el visor y dejan al visitante donde estaba.
   - "Abrir PDF ↗" sigue disponible para descargar el original.
   - Si falta la imagen, se abre el PDF como antes (sin errores).
   CERT_PAGES: certificados con más de una página (el resto tiene 1).
   --------------------------------------------------------------- */
const CERT_PAGES = {
  'cert-2025-titulo-ingenieria-minas-ua': 2,
  'cert-2026-fullstack-python-ia': 3,
  'cert-2026-especializacion-ia-generativa': 3,
};

function initCertViewer() {
  const viewer = document.getElementById('cert-viewer');
  if (!viewer || typeof viewer.showModal !== 'function') return;   // navegador antiguo: abre el PDF normal

  const titleEl = viewer.querySelector('.cert-viewer__title');
  const pagesEl = viewer.querySelector('.cert-viewer__pages');
  const pdfLink = viewer.querySelector('.cert-viewer__pdf');
  let lastTrigger = null;
  let pushed = false;            // true si agregamos una entrada al historial

  const previewUrls = (pdfUrl) => {
    const name = pdfUrl.split('/').pop().replace(/\.pdf$/i, '');
    const base = pdfUrl.replace(/[^/]+$/, '') + 'preview/' + name;
    const total = CERT_PAGES[name] || 1;
    return Array.from({ length: total }, (_, i) => `${base}${i ? `-p${i + 1}` : ''}.jpg`);
  };

  const subEl = viewer.querySelector('.cert-viewer__sub');

  // show(): abre el visor. pdf = ruta del PDF (o null), info = nodo con la especificación (o null)
  const show = ({ title, pdf, info, trigger }) => {
    lastTrigger = trigger;
    titleEl.textContent = title;
    subEl.replaceChildren(...(info ? [info.cloneNode(true)] : []));
    subEl.hidden = !info;
    pdfLink.hidden = !pdf;
    const pages = [];
    if (pdf) {
      pdfLink.href = pdf;
      previewUrls(pdf).forEach((src, i, all) => {
        const img = document.createElement('img');
        img.src = src;
        img.alt = all.length > 1 ? `${title} · ${i + 1}/${all.length}` : title;
        img.decoding = 'async';
        // Sin imagen de vista previa: se cierra el visor y se abre el PDF como antes
        img.addEventListener('error', () => { close(); window.open(pdf, '_blank', 'noopener'); }, { once: true });
        pages.push(img);
      });
    }
    pagesEl.replaceChildren(...pages);
    pagesEl.hidden = !pages.length;
    viewer.classList.toggle('cert-viewer--text', !pages.length);   // solo texto: visor más bajo
    pagesEl.scrollTop = 0;
    document.body.classList.add('modal-open');
    viewer.showModal();
    viewer.querySelector('.cert-viewer__back').focus();
    // El botón ATRÁS del celular cierra el visor en vez de salir del sitio
    history.pushState({ certViewer: true }, '');
    pushed = true;
  };

  const open = (link) => show({ title: link.textContent.trim(), pdf: link.getAttribute('href'), info: null, trigger: link });

  // Íconos de "Licencias y credenciales": cada botón .cred-tile abre su credencial
  // data-pdf = PDF (opcional) · .cred-tile__info (oculto) = especificación del título
  document.querySelectorAll('.cred-tile').forEach((tile) => {
    tile.addEventListener('click', () => show({
      title: tile.querySelector('.cred-tile__title').textContent.trim(),
      pdf: tile.dataset.pdf || null,
      info: tile.querySelector('.cred-tile__info'),
      trigger: tile,
    }));
  });

  const close = () => { if (viewer.open) viewer.close(); };

  // Delegación: funciona también con los enlaces que se crean después (HEAD asíncrono)
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a.cert-link');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    open(link);
  });

  viewer.querySelector('.cert-viewer__back').addEventListener('click', close);
  viewer.addEventListener('click', (e) => { if (e.target === viewer) close(); });

  viewer.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    pagesEl.replaceChildren();
    if (pushed) { pushed = false; history.back(); }   // quita la entrada que agregamos
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  });

  window.addEventListener('popstate', () => {
    if (viewer.open) { pushed = false; viewer.close(); }
  });
}

/* ---------------------------------------------------------------
   4. FORMULARIO DE CONTACTO (modo estático)
   --------------------------------------------------------------- */
const CONTACT_EMAIL = 'sotelobuguenokenny@gmail.com';

// Misma regex que usará el modelo Flask en el servidor (docs/03, sección 2.3)
const EMAIL_REGEX = /^[a-zA-Z0-9.+_-]+@[a-zA-Z0-9._-]+\.[a-zA-Z]+$/;
const NAME_REGEX = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]+$/;

const validators = {
  nombre: (v) => {
    if (v.length < 2) return t('nameShort');
    if (!NAME_REGEX.test(v)) return t('nameChars');
    return '';
  },
  email: (v) => {
    if (!v) return t('emailRequired');
    if (!EMAIL_REGEX.test(v)) return t('emailInvalid');
    return '';
  },
  asunto: (v) => (v ? '' : t('subjectRequired')),
  mensaje: (v) => {
    if (v.length < 10) return t('msgShort');
    if (v.length > 1000) return t('msgLong');
    return '';
  },
};

function validateField(field) {
  const rule = validators[field.name];
  if (!rule) return true;

  const error = rule(field.value.trim());
  const errorEl = document.getElementById(`${field.name}-error`);

  field.classList.toggle('is-invalid', Boolean(error));
  field.classList.toggle('is-valid', !error);
  field.setAttribute('aria-invalid', String(Boolean(error)));
  if (errorEl) errorEl.textContent = error;
  return !error;
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  if (!form) return;

  const fields = Array.from(form.querySelectorAll('[name]')).filter((f) => validators[f.name]);

  const setStatus = (msg, type) => {
    statusEl.textContent = msg;
    statusEl.className = `form__status is-${type}`;
  };

  fields.forEach((field) => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('is-invalid')) validateField(field);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const allValid = fields.map(validateField).every(Boolean);
    if (!allValid) {
      setStatus(t('formErrors'), 'error');
      form.querySelector('.is-invalid')?.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    const submitBtn = form.querySelector('[type="submit"]');

    // TODO Fase 2: conectar con fetch() a Flask POST /contacto, por ejemplo:
    // const res = await fetch('/contacto', { method: 'POST', body: new FormData(form) });
    // const json = await res.json();   // el controlador responde con jsonify()

    // Fase 1 (sitio estático): el mensaje se envía abriendo el correo del visitante
    const subject = encodeURIComponent(`[Portafolio] ${data.asunto} - ${data.nombre}`);
    const body = encodeURIComponent(`${data.mensaje}\n\n${data.nombre}\n${data.email}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

    // Feedback visual: el botón muestra "Abriendo tu correo…" unos segundos
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add('is-sending');
      setTimeout(() => { submitBtn.disabled = false; submitBtn.classList.remove('is-sending'); }, 2500);
    }
    setStatus(t('formThanks', { name: data.nombre.split(' ')[0] }), 'success');
    form.reset();
    fields.forEach((f) => f.classList.remove('is-valid'));
  });
}

/* ---------------------------------------------------------------
   5. ANIMACIONES DE APARICIÓN + CONTADORES KPI
   --------------------------------------------------------------- */
function initRevealAnimations() {
  const elements = document.querySelectorAll('.reveal');

  if (REDUCE_MOTION || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      entry.target.querySelectorAll('[data-count]').forEach(animateCounter);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  elements.forEach((el) => observer.observe(el));
}

function animateCounter(el) {
  const target = Number(el.dataset.count);
  if (!target) return;                        // el 0 de CTP se queda como está
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = target;
    return;
  }
  const duration = 1200;
  const start = performance.now();

  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);   // ease-out
    el.textContent = Math.round(target * eased);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  setTimeout(() => { el.textContent = target; }, duration + 200);  // asegura la cifra final
}

/* ---------------------------------------------------------------
   6. AÑO AUTOMÁTICO
   --------------------------------------------------------------- */
function initYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ---------------------------------------------------------------
   7. IMAGEN DEL CASO CON FALLBACK
   - <img data-src> = foto pendiente: no se pide al servidor y queda
     visible el gradiente técnico (cero errores 404 en consola).
   - <img src> = foto real: aparece con un fundido al cargar; si el
     archivo falla, se oculta y vuelve el fallback.
   --------------------------------------------------------------- */
function initProjectMedia(figure) {
  const img = figure.querySelector('img');
  if (!img || !img.getAttribute('src')) return;   // foto pendiente

  const markLoaded = () => figure.classList.add('is-loaded');
  const markBroken = () => figure.classList.add('is-broken');

  if (img.complete) {
    // Ya terminó (desde caché o antes de que corriera este script)
    if (img.naturalWidth > 0) markLoaded(); else markBroken();
    return;
  }
  img.addEventListener('load', markLoaded, { once: true });
  img.addEventListener('error', markBroken, { once: true });
}

/* ---------------------------------------------------------------
   8. MODAL "VER DETALLE DEL CASO"
   Copia la imagen, el título, el marco Desafío/Aporte/Impacto y el
   bloque oculto .project__detail de la tarjeta al <dialog>.
   Esc cierra (nativo), clic fuera cierra y el foco vuelve al botón.
   --------------------------------------------------------------- */
function initCaseModal() {
  const modal = document.getElementById('case-modal');
  const buttons = document.querySelectorAll('.project__more');
  const roleButtons = document.querySelectorAll('.tl-more');
  if (!modal || (!buttons.length && !roleButtons.length)) return;

  const slots = {
    media: modal.querySelector('.case-modal__media'),
    org: modal.querySelector('#case-modal-org'),
    title: modal.querySelector('#case-modal-title'),
    caseBox: modal.querySelector('.case-modal__case'),
    detail: modal.querySelector('.case-modal__detail'),
  };
  const supportsDialog = typeof modal.showModal === 'function';
  let lastTrigger = null;

  const fill = (card) => {
    // Imagen: copia la figura y carga la foto de inmediato (sin lazy)
    const figure = card.querySelector('.project__media').cloneNode(true);
    figure.classList.remove('is-loaded', 'is-broken');
    const img = figure.querySelector('img');
    if (img) img.loading = 'eager';
    // v56: si la tarjeta usa un recorte, el modal muestra la foto completa (data-full)
    if (img && img.dataset.full) {
      img.src = img.dataset.full;
      figure.classList.add('project__media--full');
      figure.querySelectorAll('source').forEach((s) => s.remove());   // v78: en el modal manda la foto completa, no la versión de celular
    }
    slots.media.replaceChildren(figure);
    initProjectMedia(figure);

    const org = card.querySelector('.project__org');
    const year = card.querySelector('.project__year');
    slots.org.textContent = [org && org.textContent, year && year.textContent].filter(Boolean).join(' · ');
    slots.title.textContent = card.querySelector('.project__title').textContent;
    // Desafío / Aporte / Impacto: en el modal va la versión COMPLETA (.case--full);
    // la tarjeta solo muestra la versión corta. Si no existe, usa la corta.
    const detail = card.querySelector('.project__detail');
    const fullCase = detail && detail.querySelector('.case--full');
    slots.caseBox.replaceChildren((fullCase || card.querySelector('.case')).cloneNode(true));

    if (detail) {
      const copy = detail.cloneNode(true);
      copy.hidden = false;
      copy.querySelector('.case--full')?.remove();   // ya se muestra arriba
      // Las etiquetas del stack viven en la tarjeta: se copian bajo "Stack usado / Enfoque"
      const tags = card.querySelector('.project__tags');
      if (tags) copy.appendChild(tags.cloneNode(true));
      // v61: el aviso de acceso reservado también va en el modal
      const reserved = card.querySelector('.project__confidential, .project__live');
      if (reserved) copy.appendChild(reserved.cloneNode(true));
      slots.detail.replaceChildren(copy);
    } else {
      slots.detail.replaceChildren();
    }
    // El color del acento (cian/cobre) sigue al de la tarjeta
    modal.classList.toggle('project--copper', card.classList.contains('project--copper'));
  };

  // v50 · Cargo de Trayectoria: foto, empresa, cargo, texto y competencias
  const fillRole = (item) => {
    const photo = item.querySelector('.tl-photo');
    slots.media.replaceChildren(...(photo ? [photo.cloneNode(true)] : []));
    const pick = (sel) => {
      const el = item.querySelector(sel);
      return el ? el.textContent.trim() : '';
    };
    slots.org.textContent = [pick('.tl-org'), pick('.tl-client'), pick('.tl-date')].filter(Boolean).join(' · ');
    slots.title.textContent = pick('.tl-role');
    const text = item.querySelector('.tl-text');
    slots.caseBox.replaceChildren(...(text ? [text.cloneNode(true)] : []));
    const extra = [item.querySelector('.tl-skills'), item.querySelector('.tl-badges')]
      .filter(Boolean)
      .map((el) => el.cloneNode(true));
    slots.detail.replaceChildren(...extra);
    modal.classList.add('project--copper');
  };

  const open = (card, trigger, filler = fill) => {
    filler(card);
    lastTrigger = trigger;
    document.body.classList.add('modal-open');
    if (supportsDialog) modal.showModal(); else modal.setAttribute('open', '');
    modal.querySelector('.case-modal__close').focus();
  };

  const close = () => {
    if (supportsDialog) modal.close(); else modal.removeAttribute('open');
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => open(btn.closest('.project'), btn));
  });
  roleButtons.forEach((btn) => {
    btn.addEventListener('click', () => open(btn.closest('.tl-item'), btn, fillRole));
  });

  modal.querySelector('.case-modal__close').addEventListener('click', close);

  // Clic en el fondo oscuro (fuera del contenido) = cerrar
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  // 'close' se dispara al cerrar con Esc, con el botón o con clic fuera
  modal.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    if (lastTrigger) lastTrigger.focus();
  });
}

/* ---------------------------------------------------------------
   9. IDIOMA ESPAÑOL / ENGLISH
   - En el HTML, el texto en español va normal y el inglés en data-en.
     Atributos: data-en-alt, data-en-placeholder, data-en-aria-label,
     data-en-href (ej: el enlace de WhatsApp con el mensaje en inglés).
   - Al iniciar, se guarda el español original en data-es (y data-es-*).
   - Los mensajes que crea JS (errores del formulario, "Copiado", etc.)
     salen del diccionario MESSAGES con la función t().
   - La elección se recuerda en localStorage ('lang'). También sirve
     abrir la página con ?lang=en para compartirla directo en inglés.
   --------------------------------------------------------------- */
let currentLang = 'es';

const MESSAGES = {
  es: {
    pageTitle: 'Kenny Bugueño Sotelo | Ingeniero en Minas · Python, IA y Minería 4.0',
    pageDescription: 'Ingeniero en Minas en Calama: faena en Codelco y BHP + Python e IA con RAG. Automaticé QA/QC ISO 9001 de 36 a ~1 HH. Minería 4.0.',
    filterStatus: 'Mostrando {visible} de {total} experiencias',
    copy: 'Copiar',
    copied: 'Copiado ✓',
    copyOk: 'Email copiado al portapapeles.',
    copyPhoneOk: 'Número copiado al portapapeles.',
    certView: 'Ver certificado',
    copyFail: 'No se pudo copiar automáticamente. Selecciona el texto y usa Ctrl+C.',
    nameShort: 'El nombre debe tener al menos 2 caracteres.',
    nameChars: 'El nombre solo puede contener letras y espacios.',
    emailRequired: 'El email es obligatorio.',
    emailInvalid: 'Ingresa un email válido (ej: nombre@empresa.cl).',
    subjectRequired: 'Selecciona un asunto.',
    msgShort: 'El mensaje debe tener al menos 10 caracteres.',
    msgLong: 'El mensaje no puede superar 1000 caracteres.',
    formErrors: 'Revisa los campos marcados en rojo.',
    formThanks: '¡Gracias, {name}! Se abrió tu correo con el mensaje listo: presiona Enviar y te responderé pronto.',
  },
  en: {
    pageTitle: 'Kenny Bugueño Sotelo | Mining Engineer · Python, AI & Mining 4.0',
    pageDescription: 'Mining Engineer in Calama, Chile: site work for Codelco and BHP + Python and AI with RAG. Automated ISO 9001 QA/QC from 36 to ~1 man-hour. Mining 4.0.',
    filterStatus: 'Showing {visible} of {total} roles',
    copy: 'Copy',
    copied: 'Copied ✓',
    copyOk: 'Email copied to clipboard.',
    copyPhoneOk: 'Number copied to clipboard.',
    certView: 'View certificate',
    copyFail: 'Could not copy automatically. Select the text and press Ctrl+C.',
    nameShort: 'Name must be at least 2 characters long.',
    nameChars: 'Name can only contain letters and spaces.',
    emailRequired: 'Email is required.',
    emailInvalid: 'Enter a valid email (e.g. name@company.com).',
    subjectRequired: 'Choose a subject.',
    msgShort: 'Message must be at least 10 characters long.',
    msgLong: 'Message cannot exceed 1000 characters.',
    formErrors: 'Please check the fields marked in red.',
    formThanks: 'Thank you, {name}! Your email app opened with the message ready: press Send and I will reply soon.',
  },
};

// t('clave', { variable }) → texto en el idioma activo
function t(key, vars = {}) {
  const text = (MESSAGES[currentLang] && MESSAGES[currentLang][key]) || MESSAGES.es[key] || key;
  return text.replace(/\{(\w+)\}/g, (_, name) => (name in vars ? vars[name] : `{${name}}`));
}

// Atributos traducibles: data-en-alt → alt, etc.
const I18N_ATTRS = ['alt', 'placeholder', 'aria-label', 'href', 'title'];

function initLanguage(timeline) {
  const buttons = document.querySelectorAll('[data-set-lang]');
  const textNodes = document.querySelectorAll('[data-en]');

  // Guarda el español original una sola vez
  textNodes.forEach((el) => { el.dataset.es = el.innerHTML; });
  I18N_ATTRS.forEach((attr) => {
    document.querySelectorAll(`[data-en-${attr}]`).forEach((el) => {
      el.setAttribute(`data-es-${attr}`, el.getAttribute(attr) || '');
    });
  });

  const metaDescription = document.querySelector('meta[name="description"]');

  const apply = (lang, save) => {
    currentLang = lang === 'en' ? 'en' : 'es';
    const isEn = currentLang === 'en';

    textNodes.forEach((el) => {
      el.innerHTML = isEn ? el.dataset.en : el.dataset.es;
    });
    I18N_ATTRS.forEach((attr) => {
      document.querySelectorAll(`[data-en-${attr}]`).forEach((el) => {
        el.setAttribute(attr, el.getAttribute(isEn ? `data-en-${attr}` : `data-es-${attr}`));
      });
    });

    document.documentElement.lang = currentLang;
    document.title = t('pageTitle');
    if (metaDescription) metaDescription.content = t('pageDescription');

    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
    });

    // Textos generados por JS que ya estaban en pantalla
    const modal = document.getElementById('case-modal');
    if (modal && modal.open) modal.close();
    const status = document.getElementById('filter-status');
    if (status && status.textContent) {
      const total = document.querySelectorAll('#timeline .tl-item').length;
      const visible = total - document.querySelectorAll('#timeline .tl-item.is-hidden').length;
      status.textContent = t('filterStatus', { visible, total });
    }
    document.querySelectorAll('#contact-form .is-invalid').forEach(validateField);
    const formStatus = document.getElementById('form-status');
    if (formStatus) { formStatus.textContent = ''; formStatus.className = 'form__status'; }

    // Los textos cambian de largo: recalcula cabecera y línea de tiempo
    document.documentElement.style.setProperty('--header-h', `${document.querySelector('.site-header').offsetHeight}px`);
    if (timeline) timeline.refresh();

    if (save) {
      try { localStorage.setItem('lang', currentLang); } catch { /* modo privado */ }
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => apply(btn.dataset.setLang, true));
  });

  // Idioma inicial: ?lang=en en la URL > elección guardada > español
  let initial = new URLSearchParams(window.location.search).get('lang');
  if (!initial) {
    try { initial = localStorage.getItem('lang'); } catch { initial = null; }
  }
  if (initial === 'en') apply('en', false);
}

/* ---------------------------------------------------------------
   10. CONTADOR DE VISITAS (GoatCounter)
   - Servicio gratuito y respetuoso de la privacidad: sin cookies
     y sin datos personales del visitante.
   - Se activa al escribir tu código en <meta name="goatcounter">.
   - En tu computador (localhost o file://) NO cuenta visitas, para
     que tus pruebas no inflen el número.
   --------------------------------------------------------------- */
function initVisitCounter() {
  const meta = document.querySelector('meta[name="goatcounter"]');
  const code = meta ? meta.content.trim() : '';
  const box = document.getElementById('visit-counter');
  const num = document.getElementById('visit-count');
  const isLocal = ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
  if (!code || !box || !num || isLocal || !/^[a-z0-9-]+$/i.test(code)) return;

  const base = `https://${code}.goatcounter.com`;

  // 1) Registra esta visita
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.dataset.goatcounter = `${base}/count`;
  script.onerror = () => script.remove();   // bloqueado: se retira sin afectar la página
  document.head.appendChild(script);

  // 2) Muestra el total del sitio (GoatCounter lo actualiza cada pocas horas).
  //    El contador queda OCULTO (.is-hidden + hidden) salvo que llegue un entero > 0.
  //    try/catch silencioso: si un bloqueador lo impide, no aparece ni "visitas" ni errores.
  (async () => {
    try {
      const res = await fetch(`${base}/counter/TOTAL.json`);
      if (!res.ok) return;
      const data = await res.json();
      const total = Number(String(data && data.count).replace(/[^0-9]/g, ''));
      if (!Number.isInteger(total) || total <= 0) return;
      num.textContent = total.toLocaleString(document.documentElement.lang === 'en' ? 'en-US' : 'es-CL');
      box.hidden = false;
      box.classList.remove('is-hidden');
    } catch {
      /* bloqueado o sin red: el contador sigue oculto */
    }
  })();
}

/* ---------------------------------------------------------------
   11. CARRUSEL "EN TERRENO"
   - El desplazamiento lo hace CSS (scroll-snap): en el celular se
     desliza con el dedo de forma nativa.
   - JS agrega flechas, puntos, contador "3 / 10" y teclado (← →).
   --------------------------------------------------------------- */
function initCarousel() {
  const root = document.getElementById('field-carousel');
  if (!root) return;
  const track = root.querySelector('.carousel__track');
  const slides = Array.from(root.querySelectorAll('.carousel__slide'));
  const prev = root.querySelector('[data-dir="-1"]');
  const next = root.querySelector('[data-dir="1"]');
  const current = root.querySelector('.carousel__current');
  const dotsBox = root.querySelector('.carousel__dots');
  if (!track || !slides.length) return;

  let index = 0;

  // Un punto por foto
  const dots = slides.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel__dot';
    dot.setAttribute('aria-label', `${i + 1} / ${slides.length}`);
    dot.addEventListener('click', () => goTo(i));
    dotsBox.appendChild(dot);
    return dot;
  });

  // Última posición a la que se puede llegar (cuando se ven varias fotos a la vez)
  const maxScroll = () => track.scrollWidth - track.clientWidth;

  function goTo(i) {
    const target = Math.max(0, Math.min(i, slides.length - 1));
    const left = Math.min(slides[target].offsetLeft - track.offsetLeft, maxScroll());
    track.scrollTo({ left, behavior: REDUCE_MOTION ? 'auto' : 'smooth' });
  }

  function update() {
    // La foto activa es la que está más cerca del borde izquierdo
    const x = track.scrollLeft;
    let best = 0;
    let bestDist = Infinity;
    slides.forEach((slide, i) => {
      const d = Math.abs(slide.offsetLeft - track.offsetLeft - x);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    if (x >= maxScroll() - 2) best = slides.length - 1;  // al final, marca la última
    index = best;
    current.textContent = String(index + 1);
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
    prev.disabled = x <= 2;
    next.disabled = x >= maxScroll() - 2;
  }

  // Avanza o retrocede una foto según la posición REAL del scroll.
  // (Al final del carrusel se ven varias fotos a la vez; por eso no basta
  //  con "index - 1": calculamos la foto anterior que quedó a la izquierda.)
  const offsetOf = (slide) => slide.offsetLeft - track.offsetLeft;
  function step(dir) {
    const x = track.scrollLeft;
    let target;
    if (dir > 0) {
      target = slides.findIndex((sl) => offsetOf(sl) > x + 2);
      if (target === -1) target = slides.length - 1;
    } else {
      const before = slides.filter((sl) => offsetOf(sl) < x - 2);
      target = Math.max(0, before.length - 1);
    }
    goTo(target);
  }

  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));

  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });

  let ticking = false;
  track.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { update(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', update, { passive: true });

  update();
}


/* ---------------------------------------------------------------
   12. v50 · DIVULGACIÓN PROGRESIVA
   La página muestra primero lo esencial; el detalle se abre con un clic.
   Sin JS, todo queda visible (nada se pierde).
   --------------------------------------------------------------- */

// Cambia el texto del botón (Ver más / Ocultar) con CSS según aria-expanded
function setExpanded(btn, expanded) {
  btn.setAttribute('aria-expanded', String(expanded));
}

// "Ver 4 casos más": muestra u oculta el bloque indicado en aria-controls
function initMoreToggles() {
  document.querySelectorAll('.more-toggle:not(.more-toggle--timeline)').forEach((btn) => {
    const target = document.getElementById(btn.getAttribute('aria-controls'));
    if (!target) return;
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') !== 'true';
      target.hidden = !expanded;
      setExpanded(btn, expanded);
      // Al ocultar, vuelve al botón para no dejar al usuario perdido más abajo
      if (!expanded) btn.scrollIntoView({ block: 'center', behavior: REDUCE_MOTION ? 'auto' : 'smooth' });
    });
  });
}

// Trayectoria: muestra los 4 cargos más recientes y oculta el resto
const RECENT_ROLES = 4;

function initTimelineMore(timeline) {
  const btn = document.querySelector('.more-toggle--timeline');
  const items = Array.from(document.querySelectorAll('#timeline .tl-item'));
  if (!btn || items.length <= RECENT_ROLES) {
    if (btn) btn.hidden = true;
    return;
  }

  const apply = (expanded) => {
    let visible = 0;
    items.forEach((item, i) => {
      const show = expanded || i < RECENT_ROLES;
      item.classList.toggle('is-hidden', !show);
      if (show) visible += 1;
      // Zigzag (tablet y notebook): alterna lados contando solo los visibles
      item.classList.toggle('tl-item--alt', show && visible % 2 === 0);
    });
    setExpanded(btn, expanded);
    timeline.refresh();
  };

  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') !== 'true';
    apply(expanded);
    if (!expanded) btn.scrollIntoView({ block: 'center', behavior: REDUCE_MOTION ? 'auto' : 'smooth' });
  });

  apply(false);
}

// Pestañas accesibles: clic o flechas ← → para cambiar de pestaña
function initTabs() {
  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
    const section = list.closest('section') || document;
    const panels = Array.from(section.querySelectorAll('[data-panel]'));
    if (!tabs.length || !panels.length) return;

    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
        t.tabIndex = active ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.hidden = panel.dataset.panel !== tab.dataset.tab;
        if (!panel.hidden) panel.classList.add('is-visible');   // por si la animación .reveal no alcanzó a correr
      });
      if (focus) tab.focus();
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        select(tabs[next], true);
      });
    });

    select(tabs.find((t) => t.classList.contains('is-active')) || tabs[0], false);
  });
}


// v62 · Filtro de casos por categoría
// "Todos": 3 destacados + botón "Ver 4 casos adicionales" (estado normal).
// Otra categoría: muestra TODOS los casos de esa categoría y oculta el botón.
function initCaseFilters() {
  const buttons = document.querySelectorAll('[data-case-filter]');
  const section = document.getElementById('proyectos');
  const more = document.getElementById('more-cases');
  const toggle = document.querySelector('.more-toggle[aria-controls="more-cases"]');
  if (!buttons.length || !section) return;
  const cards = section.querySelectorAll('.project[data-cat]');
  const status = document.getElementById('case-filter-status');

  const apply = (cat) => {
    const all = cat === 'all';
    let shown = 0;
    cards.forEach((card) => {
      const match = all || card.dataset.cat.split(' ').includes(cat);
      if (match) { card.removeAttribute('data-hidden-by-filter'); shown += 1; }
      else card.setAttribute('data-hidden-by-filter', '');
      if (match) card.classList.add('is-visible');   // por si aún no se animó
    });
    section.classList.toggle('is-filtering', !all);
    if (more && toggle) {
      if (all) {
        more.hidden = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.hidden = false;
      } else {
        more.hidden = false;
        toggle.hidden = true;
      }
    }
    buttons.forEach((b) => {
      const on = b.dataset.caseFilter === cat;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    if (status) status.textContent = all ? '' : `${shown} ${document.documentElement.lang === 'en' ? 'cases' : 'casos'}`;
  };

  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.caseFilter)));
}

// v62 · Copiar correo en 1 clic (con respaldo si el navegador bloquea el portapapeles)
function initCopyEmail() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (e) {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        area.remove();
      }
      if (!ok) return;
      btn.classList.add('is-copied');
      clearTimeout(btn._copyTimer);
      btn._copyTimer = setTimeout(() => btn.classList.remove('is-copied'), 2200);
    });
  });
}

// v62 · "Agendar conversación": abre el formulario (en celular está oculto),
// deja el asunto listo y pone el cursor en "Nombre".
function initScheduleCta() {
  const btn = document.querySelector('[data-open-form]');
  const card = document.getElementById('contact-form-card');
  if (!btn || !card) return;
  btn.addEventListener('click', () => {
    card.hidden = false;
    card.classList.add('is-visible');
    btn.setAttribute('aria-expanded', 'true');
    const subject = document.getElementById('asunto');
    if (subject && !subject.value) subject.value = 'Agendar conversación';
    card.scrollIntoView({ block: 'start', behavior: REDUCE_MOTION ? 'auto' : 'smooth' });
    const name = document.getElementById('nombre');
    if (name) setTimeout(() => name.focus({ preventScroll: true }), REDUCE_MOTION ? 0 : 450);
    card.classList.add('is-highlight');
    setTimeout(() => card.classList.remove('is-highlight'), 1800);
  });
}
