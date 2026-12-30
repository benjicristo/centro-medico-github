/**
 * Controlador global de Pantalla de Carga y Protección contra Doble Envío
 * Centro Médico Escobar
 *
 * Funcionalidades:
 * - Oculta el preloader inicial al terminar de cargar la página.
 * - Muestra el preloader instantáneamente al enviar formularios nativos (POST/GET),
 *   bloqueando el botón de envío para evitar registros duplicados por múltiples clics.
 * - Expone `window.CMPreloader.show(mensaje, timeoutMs)` y `window.CMPreloader.hide()`
 *   para operaciones AJAX críticas (como la emisión de citas).
 */
(function () {
    'use strict';

    const preloader = document.getElementById('system-preloader');
    if (!preloader) return;

    const statusMsgEl = preloader.querySelector('.preloader-status-msg');
    const defaultStatusMsg = statusMsgEl ? statusMsgEl.textContent : 'Procesando...';

    let isDismissed = false;
    let isFormSubmitting = false;
    let hideDisplayTimer = null;
    let transitionTimer = null;

    function clearTimers() {
        if (hideDisplayTimer) {
            clearTimeout(hideDisplayTimer);
            hideDisplayTimer = null;
        }
        if (transitionTimer) {
            clearTimeout(transitionTimer);
            transitionTimer = null;
        }
    }

    function showPreloader(message, timeoutMs) {
        clearTimers();
        if (statusMsgEl) {
            statusMsgEl.textContent = message || defaultStatusMsg;
        }
        preloader.style.setProperty('display', 'flex', 'important');
        // Forzar reflow para garantizar transición suave inmediata
        void preloader.offsetHeight;
        preloader.classList.remove('preloader-loaded');
        isDismissed = false;

        const safeTimeout = typeof timeoutMs === 'number' && timeoutMs > 0 ? timeoutMs : 25000;
        transitionTimer = setTimeout(function () {
            isFormSubmitting = false;
            dismissPreloader();
        }, safeTimeout);
    }

    function dismissPreloader() {
        clearTimers();
        isFormSubmitting = false;
        if (isDismissed) return;
        isDismissed = true;
        preloader.classList.add('preloader-loaded');
        hideDisplayTimer = setTimeout(function () {
            if (isDismissed) {
                preloader.style.setProperty('display', 'none', 'important');
            }
            hideDisplayTimer = null;
        }, 480);
    }

    function unlockSubmittedForms() {
        isFormSubmitting = false;
        document.querySelectorAll('form[data-cm-submitting="1"]').forEach(function (form) {
            delete form.dataset.cmSubmitting;
            form.querySelectorAll('input[data-submitter-mirror="1"]').forEach(function (el) {
                el.remove();
            });
            form.querySelectorAll('[data-cm-locked-btn="1"]').forEach(function (btn) {
                btn.disabled = false;
                btn.style.pointerEvents = '';
                btn.removeAttribute('aria-busy');
                if (btn.dataset.cmOriginalHtml !== undefined) {
                    btn.innerHTML = btn.dataset.cmOriginalHtml;
                    delete btn.dataset.cmOriginalHtml;
                }
                delete btn.dataset.cmLockedBtn;
            });
        });
    }

    // API pública para peticiones fetch/AJAX críticas
    window.CMPreloader = {
        show: function (message, timeoutMs) {
            isFormSubmitting = true;
            showPreloader(message || 'Procesando solicitud...', timeoutMs || 25000);
        },
        hide: function () {
            dismissPreloader();
        },
    };

    // Ocultar suavemente cuando la página y sus recursos estén cargados
    if (document.readyState === 'complete') {
        setTimeout(dismissPreloader, 220);
    } else {
        window.addEventListener('load', function () {
            setTimeout(dismissPreloader, 220);
        });
    }

    // Salvaguarda inicial: ocultar tras 3.5s si algún recurso externo tarda demasiado
    setTimeout(function () {
        if (!isFormSubmitting) {
            dismissPreloader();
        }
    }, 3500);

    // Historial del navegador (bfcache): restaurar formularios y ocultar preloader
    window.addEventListener('pageshow', function (e) {
        if (e.persisted) {
            unlockSubmittedForms();
            dismissPreloader();
        }
    });

    // Recuperación de foco (p. ej. al cerrar diálogo de archivos): no cancelar si se está enviando un formulario
    window.addEventListener('focus', function () {
        if (!isFormSubmitting) {
            setTimeout(dismissPreloader, 350);
        }
    });

    // Protección global contra doble envío + pantalla de carga inmediata en formularios
    document.addEventListener('submit', function (e) {
        if (e.defaultPrevented) return;
        const form = e.target;
        if (!form || form.tagName !== 'FORM') return;

        const action = (form.getAttribute('action') || '').toLowerCase();
        if (
            form.getAttribute('target') === '_blank' ||
            form.hasAttribute('data-no-preloader') ||
            form.classList.contains('no-preloader') ||
            action.includes('/descargar/') ||
            action.includes('/download/') ||
            action.includes('/exportar/') ||
            action.includes('/export/') ||
            action.includes('/pdf/') ||
            action.includes('/ticket/')
        ) {
            return;
        }

        // Bloquear envíos duplicados si ya hay un envío en curso
        if (form.dataset.cmSubmitting === '1') {
            e.preventDefault();
            e.stopImmediatePropagation();
            return;
        }

        form.dataset.cmSubmitting = '1';
        isFormSubmitting = true;

        const method = (form.getAttribute('method') || 'GET').toUpperCase();
        const isPost = method === 'POST';

        // Preservar name/value del botón submitter antes de deshabilitarlo
        const submitter = e.submitter || null;
        if (submitter && submitter.name) {
            const mirror = document.createElement('input');
            mirror.type = 'hidden';
            mirror.name = submitter.name;
            mirror.value = submitter.value || '';
            mirror.setAttribute('data-submitter-mirror', '1');
            form.appendChild(mirror);
        }

        // Deshabilitar todos los botones de envío dentro del formulario
        const submitButtons = form.querySelectorAll('button[type="submit"], button:not([type]), input[type="submit"]');
        submitButtons.forEach(function (btn) {
            if (btn.disabled) return;
            btn.dataset.cmLockedBtn = '1';
            btn.disabled = true;
            btn.style.pointerEvents = 'none';
            btn.setAttribute('aria-busy', 'true');
            if (btn.tagName === 'BUTTON' && (!submitter || btn === submitter)) {
                btn.dataset.cmOriginalHtml = btn.innerHTML;
                const label = isPost ? 'Guardando...' : 'Procesando...';
                btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin mr-1.5"></i> ' + label;
            }
        });

        const customMsg = form.getAttribute('data-preloader-msg');
        showPreloader(
            customMsg || (isPost ? 'Guardando información...' : 'Cargando información...'),
            25000
        );
    });

    // Transición fluida al navegar en enlaces internos del sistema
    document.addEventListener('click', function (e) {
        if (e.defaultPrevented) return;
        const link = e.target.closest('a');
        if (!link) return;
        const href = link.getAttribute('href');
        if (!href) return;

        if (
            href.startsWith('#') ||
            href.startsWith('javascript:') ||
            link.getAttribute('target') === '_blank' ||
            link.hasAttribute('download') ||
            link.getAttribute('data-bs-toggle') ||
            link.hasAttribute('data-no-preloader') ||
            link.classList.contains('no-preloader') ||
            href.includes('/descargar/') ||
            href.includes('/download/') ||
            href.includes('/exportar/') ||
            href.includes('/export/') ||
            e.ctrlKey ||
            e.metaKey ||
            e.shiftKey
        ) {
            return;
        }

        if (href.startsWith('/') || href.startsWith(window.location.origin)) {
            if (link.pathname === window.location.pathname && link.search === window.location.search) {
                return;
            }
            showPreloader('Cargando módulo...', 3500);
        }
    });
})();
