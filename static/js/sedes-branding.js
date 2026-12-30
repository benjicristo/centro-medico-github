/**
 * Vista previa instantánea y validación ligera para carga inicial de
 * Logotipo e Ícono de App (PWA) desde el modal de Sede Clínica.
 */
(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        function bindPreview(inputId, previewId, errorId, label) {
            const inputEl = document.getElementById(inputId);
            const previewEl = document.getElementById(previewId);
            const errorEl = document.getElementById(errorId);
            if (!inputEl) return;

            const initialSrc = previewEl ? previewEl.getAttribute('src') : '';

            function showError(msg) {
                if (!errorEl) return;
                errorEl.textContent = msg || '';
                errorEl.classList.toggle('hidden', !msg);
            }

            inputEl.addEventListener('change', function () {
                const file = this.files && this.files[0];
                if (!file) {
                    showError('');
                    if (previewEl && initialSrc) previewEl.src = initialSrc;
                    return;
                }
                const validTypes = ['image/png', 'image/webp', 'image/jpeg'];
                if (!validTypes.includes(file.type)) {
                    showError(label + ' debe estar en formato PNG, WebP o JPG.');
                    this.value = '';
                    return;
                }
                if (file.size > 2 * 1024 * 1024) {
                    showError(label + ' supera el límite de 2 MB.');
                    this.value = '';
                    return;
                }
                showError('');
                if (previewEl) {
                    const reader = new FileReader();
                    reader.onload = function (ev) {
                        if (ev.target && ev.target.result) {
                            previewEl.src = ev.target.result;
                        }
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        bindPreview('id_sede_logo_archivo', 'sede-logo-preview', 'error-sede-logo', 'El logotipo');
        bindPreview('id_sede_icono_archivo', 'sede-icono-preview', 'error-sede-icono', 'El ícono de app');
    });
})();
