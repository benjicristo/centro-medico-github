/**
 * Controlador de vista previa en tiempo real y acciones para
 * Configuración del Sistema -> Identidad del Sistema (Marca Blanca).
 */
(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        const inputNombre = document.getElementById('id_nombre_sistema');
        const inputCorto = document.getElementById('id_nombre_corto_pwa');
        const inputEslogan = document.getElementById('id_eslogan');
        const inputPie = document.getElementById('id_texto_pie_sistema');
        const inputLogo = document.getElementById('id_logo_archivo');
        const inputIcono = document.getElementById('id_icono_archivo');
        const chkEliminarLogo = document.getElementById('id_eliminar_logo');
        const chkEliminarIcono = document.getElementById('id_eliminar_icono');

        const btnSelectLogo = document.getElementById('btn-select-logo');
        const btnSelectIcono = document.getElementById('btn-select-icono');
        const labelLogoFile = document.getElementById('label-logo-filename');
        const labelIconoFile = document.getElementById('label-icono-filename');
        const btnRestablecer = document.getElementById('btn-restablecer-identidad');
        const formRestablecer = document.getElementById('form-restablecer-identidad');
        const rootCfg = document.getElementById('identidad-config-meta');

        const neutralLogoUrl = rootCfg ? (rootCfg.dataset.neutralLogo || '/static/img/sistema-logo-neutral.svg') : '/static/img/sistema-logo-neutral.svg';
        const neutralIconUrl = rootCfg ? (rootCfg.dataset.neutralIcon || '/static/img/sistema-icono-neutral.png') : '/static/img/sistema-icono-neutral.png';
        const initialLogoUrl = rootCfg ? (rootCfg.dataset.currentLogo || neutralLogoUrl) : neutralLogoUrl;
        const initialIconUrl = rootCfg ? (rootCfg.dataset.currentIcon || neutralIconUrl) : neutralIconUrl;
        const defaultNombre = rootCfg ? (rootCfg.dataset.defaultNombre || 'Sistema Clínico') : 'Sistema Clínico';
        const defaultEslogan = rootCfg ? (rootCfg.dataset.defaultEslogan || 'Gestión Médica Integral') : 'Gestión Médica Integral';
        const defaultPie = rootCfg ? (rootCfg.dataset.defaultPie || 'Sistema Clínico · Gestión de Salud') : 'Sistema Clínico · Gestión de Salud';

        const prevPreloaderName = document.getElementById('prev-preloader-name');
        const prevPwaName = document.getElementById('prev-pwa-name');
        const prevSidebarName = document.getElementById('prev-sidebar-name');
        const prevLoginName = document.getElementById('prev-login-name');
        const prevLoginEslogan = document.getElementById('prev-login-eslogan');
        const prevFooterText = document.getElementById('prev-footer-text');

        const logoTargets = [
            document.getElementById('prev-logo-thumb'),
            document.getElementById('prev-sidebar-logo'),
            document.getElementById('prev-login-logo'),
        ].filter(Boolean);

        const iconTargets = [
            document.getElementById('prev-icono-thumb'),
            document.getElementById('prev-preloader-icon'),
            document.getElementById('prev-pwa-icon'),
        ].filter(Boolean);

        function setSrcList(elements, url) {
            elements.forEach(function (el) {
                el.src = url;
            });
        }

        function syncTexts() {
            const nombreVal = (inputNombre && inputNombre.value.trim()) ? inputNombre.value.trim() : defaultNombre;
            const cortoVal = (inputCorto && inputCorto.value.trim()) ? inputCorto.value.trim() : nombreVal.slice(0, 18);
            const esloganVal = (inputEslogan && inputEslogan.value.trim()) ? inputEslogan.value.trim() : defaultEslogan;
            const pieVal = (inputPie && inputPie.value.trim()) ? inputPie.value.trim() : defaultPie;

            if (prevPreloaderName) prevPreloaderName.textContent = nombreVal.toUpperCase();
            if (prevPwaName) prevPwaName.textContent = cortoVal.slice(0, 18);
            if (prevSidebarName) prevSidebarName.textContent = nombreVal;
            if (prevLoginName) prevLoginName.textContent = nombreVal;
            if (prevLoginEslogan) prevLoginEslogan.textContent = esloganVal;
            if (prevFooterText) prevFooterText.textContent = pieVal;
        }

        function notifyError(msg) {
            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    icon: 'error',
                    title: 'Archivo no válido',
                    text: msg,
                    confirmButtonColor: 'var(--primary)',
                    customClass: { popup: 'rounded-[24px]' },
                });
            } else {
                window.alert(msg);
            }
        }

        function handleImagePreview(inputEl, targets, labelEl, deleteChk, fallbackUrl, originalUrl) {
            if (!inputEl) return;
            inputEl.addEventListener('change', function () {
                const file = inputEl.files && inputEl.files[0];
                if (!file) {
                    if (labelEl) labelEl.textContent = 'Ningún archivo nuevo seleccionado';
                    const shouldClear = deleteChk && deleteChk.checked;
                    setSrcList(targets, shouldClear ? fallbackUrl : originalUrl);
                    return;
                }
                if (file.size > 2 * 1024 * 1024) {
                    notifyError('La imagen seleccionada supera el límite de 2 MB.');
                    inputEl.value = '';
                    if (labelEl) labelEl.textContent = 'Ningún archivo nuevo seleccionado';
                    return;
                }
                if (!['image/png', 'image/webp', 'image/jpeg'].includes(file.type)) {
                    notifyError('Solo se admiten imágenes en formato PNG, WebP o JPG.');
                    inputEl.value = '';
                    if (labelEl) labelEl.textContent = 'Ningún archivo nuevo seleccionado';
                    return;
                }
                if (deleteChk) deleteChk.checked = false;
                if (labelEl) labelEl.textContent = file.name;
                const reader = new FileReader();
                reader.onload = function (ev) {
                    if (ev.target && ev.target.result) {
                        setSrcList(targets, ev.target.result);
                    }
                };
                reader.readAsDataURL(file);
            });
        }

        [inputNombre, inputCorto, inputEslogan, inputPie].forEach(function (el) {
            if (el) el.addEventListener('input', syncTexts);
        });

        if (btnSelectLogo && inputLogo) {
            btnSelectLogo.addEventListener('click', function () {
                inputLogo.click();
            });
        }
        if (btnSelectIcono && inputIcono) {
            btnSelectIcono.addEventListener('click', function () {
                inputIcono.click();
            });
        }

        handleImagePreview(inputLogo, logoTargets, labelLogoFile, chkEliminarLogo, neutralLogoUrl, initialLogoUrl);
        handleImagePreview(inputIcono, iconTargets, labelIconoFile, chkEliminarIcono, neutralIconUrl, initialIconUrl);

        if (chkEliminarLogo) {
            chkEliminarLogo.addEventListener('change', function () {
                if (chkEliminarLogo.checked) {
                    if (inputLogo) inputLogo.value = '';
                    if (labelLogoFile) labelLogoFile.textContent = 'Se usará el emblema neutro';
                    setSrcList(logoTargets, neutralLogoUrl);
                } else {
                    if (labelLogoFile) labelLogoFile.textContent = 'Ningún archivo nuevo seleccionado';
                    setSrcList(logoTargets, initialLogoUrl);
                }
            });
        }

        if (chkEliminarIcono) {
            chkEliminarIcono.addEventListener('change', function () {
                if (chkEliminarIcono.checked) {
                    if (inputIcono) inputIcono.value = '';
                    if (labelIconoFile) labelIconoFile.textContent = 'Se usará el ícono neutro';
                    setSrcList(iconTargets, neutralIconUrl);
                } else {
                    if (labelIconoFile) labelIconoFile.textContent = 'Ningún archivo nuevo seleccionado';
                    setSrcList(iconTargets, initialIconUrl);
                }
            });
        }

        if (btnRestablecer && formRestablecer) {
            btnRestablecer.addEventListener('click', function () {
                if (typeof Swal === 'undefined') {
                    if (window.confirm('¿Restablecer el nombre, logotipo e ícono PWA a los valores neutros por defecto?')) {
                        formRestablecer.submit();
                    }
                    return;
                }
                Swal.fire({
                    title: '¿Restablecer identidad neutra?',
                    text: 'Se eliminarán el logotipo e ícono personalizados del sistema y volverán los textos neutros por defecto. Los logos de cada sede no se modificarán.',
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonColor: 'var(--primary)',
                    cancelButtonColor: '#64748b',
                    confirmButtonText: 'Sí, restablecer',
                    cancelButtonText: 'Cancelar',
                    customClass: { popup: 'rounded-[24px]' },
                }).then(function (result) {
                    if (result.isConfirmed) {
                        formRestablecer.submit();
                    }
                });
            });
        }

        syncTexts();
    });
})();
