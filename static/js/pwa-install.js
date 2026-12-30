/**
 * Script de Instalación y Actualización PWA (Móvil y PC)
 * - En navegador normal: muestra "Instalar App" cuando 'beforeinstallprompt' está disponible.
 * - En PWA instalada (standalone / celular / PC): oculta "Instalar App", supervisa cambios
 *   del Service Worker y de `/manifest.json` (identidad visual / logo / nombre), mostrando
 *   "Actualizar App" en el mismo espacio para refrescar cachés con un toque.
 * - Tras actualizar marca en celular standalone, informa con claridad que el interior ya se
 *   actualizó y explica el comportamiento del ícono del escritorio en Android (24-72 h WebAPK)
 *   e iOS (reinstalar acceso directo para cambio inmediato).
 */
(function () {
    'use strict';

    const VERSION_KEY = 'cm-installed-app-version';
    const POST_UPDATE_FLAG = 'cm-pwa-updated-flag';
    let deferredPrompt = null;
    let isUpdating = false;

    function isStandaloneMode() {
        return (
            window.matchMedia('(display-mode: standalone)').matches ||
            window.matchMedia('(display-mode: minimal-ui)').matches ||
            window.matchMedia('(display-mode: fullscreen)').matches ||
            window.navigator.standalone === true
        );
    }

    function isMobileDevice() {
        const ua = navigator.userAgent || '';
        if (/Android|iPhone|iPad|iPod/i.test(ua)) return true;
        return Boolean(
            window.matchMedia &&
            window.matchMedia('(pointer: coarse)').matches &&
            window.innerWidth < 1024
        );
    }

    function getCurrentAppVersion(updateBtns) {
        for (let i = 0; i < updateBtns.length; i++) {
            const v = updateBtns[i].getAttribute('data-app-version');
            if (v) return v;
        }
        return '';
    }

    function extractManifestVersion(manifestData) {
        if (!manifestData || !Array.isArray(manifestData.icons)) return '';
        for (let i = 0; i < manifestData.icons.length; i++) {
            const src = manifestData.icons[i] && manifestData.icons[i].src;
            if (typeof src === 'string') {
                const match = src.match(/[?&]v=([^&]+)/);
                if (match && match[1]) return match[1];
            }
        }
        return '';
    }

    function showUpdateButtons(updateBtns, installBtns) {
        installBtns.forEach(function (btn) {
            btn.classList.add('hidden');
        });
        updateBtns.forEach(function (btn) {
            btn.classList.remove('hidden');
        });
    }

    function cleanUpdateQueryParam() {
        try {
            const url = new URL(window.location.href);
            if (url.searchParams.has('_upd')) {
                url.searchParams.delete('_upd');
                window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
            }
        } catch (_) {}
    }

    function consumePostUpdateNotice() {
        cleanUpdateQueryParam();
        let flag = '';
        try {
            flag = sessionStorage.getItem(POST_UPDATE_FLAG) || '';
            if (flag) sessionStorage.removeItem(POST_UPDATE_FLAG);
        } catch (_) {}

        if (!flag) return;

        if (flag === 'brand' && isStandaloneMode() && isMobileDevice() && typeof Swal !== 'undefined') {
            Swal.fire({
                icon: 'success',
                title: 'App actualizada por dentro',
                html:
                    '<div class="text-left text-xs leading-relaxed space-y-2.5">' +
                    '<p class="m-0">El logotipo, el nombre y las pantallas <strong>dentro de la aplicación</strong> ya quedaron actualizados.</p>' +
                    '<div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25">' +
                    '<p class="m-0 font-bold mb-1"><i class="fa-solid fa-mobile-screen-button mr-1"></i> ¿El ícono o nombre en la pantalla de inicio del celular sigue igual?</p>' +
                    '<p class="m-0">Por seguridad, <strong>Android e iOS</strong> no permiten cambiar el acceso directo desde código. En Android suele actualizarse solo en 24–72 horas; para verlo <strong>de inmediato</strong>, elimina este acceso directo del celular y vuelve a instalarlo desde el navegador.</p>' +
                    '</div>' +
                    '</div>',
                confirmButtonText: 'Entendido',
                customClass: { confirmButton: 'btn btn-primary rounded-xl px-5 py-2 text-xs font-bold' }
            });
            return;
        }

        if (typeof window.mostrarToast === 'function') {
            window.mostrarToast('success', 'Aplicación actualizada correctamente.');
        }
    }

    async function aplicarActualizacionPWA(targetVersion, brandChanged, updateBtns) {
        if (isUpdating) return;
        isUpdating = true;

        updateBtns.forEach(function (btn) {
            btn.disabled = true;
            const icon = btn.querySelector('i');
            if (icon) icon.classList.add('fa-spin');
        });

        if (window.CMPreloader && typeof window.CMPreloader.show === 'function') {
            window.CMPreloader.show('Actualizando aplicación...', 15000);
        }

        try {
            if (targetVersion) {
                localStorage.setItem(VERSION_KEY, targetVersion);
            }
            sessionStorage.setItem(POST_UPDATE_FLAG, brandChanged ? 'brand' : 'sw');
        } catch (_) {}

        try {
            if ('caches' in window) {
                const keys = await window.caches.keys();
                await Promise.all(keys.map(function (k) {
                    return window.caches.delete(k);
                }));
            }
        } catch (_) {}

        try {
            if ('serviceWorker' in navigator) {
                const regs = await navigator.serviceWorker.getRegistrations();
                for (let i = 0; i < regs.length; i++) {
                    const reg = regs[i];
                    if (reg.waiting) {
                        reg.waiting.postMessage({ type: 'SKIP_WAITING' });
                    }
                    try {
                        await reg.update();
                    } catch (_) {}
                }
            }
        } catch (_) {}

        setTimeout(function () {
            const url = new URL(window.location.href);
            url.searchParams.set('_upd', Date.now().toString());
            window.location.replace(url.toString());
        }, 300);
    }

    function bindUpdateFlow(updateBtns, installBtns) {
        if (!updateBtns.length) return;
        const standalone = isStandaloneMode();
        const currentVersion = getCurrentAppVersion(updateBtns);
        let latestVersion = currentVersion;
        let hasBrandChange = false;

        let storedVersion = '';
        try {
            storedVersion = localStorage.getItem(VERSION_KEY) || '';
            if (currentVersion && !storedVersion) {
                localStorage.setItem(VERSION_KEY, currentVersion);
                storedVersion = currentVersion;
            }
        } catch (_) {}

        // Si cambió la versión de identidad/marca desde la última apertura de la app instalada
        if (standalone && currentVersion && storedVersion && storedVersion !== currentVersion) {
            hasBrandChange = true;
            showUpdateButtons(updateBtns, installBtns);
        }

        updateBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                aplicarActualizacionPWA(latestVersion || currentVersion, hasBrandChange, updateBtns);
            });
        });

        function checkManifestForBrandUpdate() {
            if (!standalone || typeof fetch !== 'function') return;
            fetch('/manifest.json', { cache: 'no-store', credentials: 'same-origin' })
                .then(function (resp) {
                    if (!resp.ok) return null;
                    return resp.json();
                })
                .then(function (manifestData) {
                    const remoteVersion = extractManifestVersion(manifestData);
                    const baseline = storedVersion || currentVersion;
                    if (remoteVersion && baseline && remoteVersion !== baseline) {
                        latestVersion = remoteVersion;
                        hasBrandChange = true;
                        showUpdateButtons(updateBtns, installBtns);
                    }
                })
                .catch(function () {});
        }

        if (!('serviceWorker' in navigator)) return;

        function watchRegistration(reg) {
            if (!reg) return;

            if (reg.waiting && navigator.serviceWorker.controller) {
                showUpdateButtons(updateBtns, installBtns);
            }

            reg.addEventListener('updatefound', function () {
                const newWorker = reg.installing;
                if (!newWorker) return;
                newWorker.addEventListener('statechange', function () {
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        showUpdateButtons(updateBtns, installBtns);
                    }
                });
            });
        }

        function checkForUpdates() {
            checkManifestForBrandUpdate();
            navigator.serviceWorker.getRegistration('/').then(function (reg) {
                if (!reg) return;
                watchRegistration(reg);
                reg.update().catch(function () {});
            }).catch(function () {});
        }

        navigator.serviceWorker.ready.then(function (reg) {
            watchRegistration(reg);
            if (standalone) {
                reg.update().catch(function () {});
            }
        }).catch(function () {});

        // En celulares las apps PWA quedan suspendidas: revisar cambios al volver a abrirlas
        document.addEventListener('visibilitychange', function () {
            if (document.visibilityState === 'visible') {
                checkForUpdates();
            }
        });
        window.addEventListener('online', checkForUpdates);
    }

    function initPWAInstall() {
        const installBtns = document.querySelectorAll('#pwa-install-btn, .pwa-install-trigger');
        const updateBtns = document.querySelectorAll('#pwa-update-btn, .pwa-update-trigger');
        const standalone = isStandaloneMode();

        consumePostUpdateNotice();
        bindUpdateFlow(updateBtns, installBtns);

        if (standalone) {
            installBtns.forEach(function (btn) {
                btn.classList.add('hidden');
            });
            return;
        }

        window.addEventListener('beforeinstallprompt', function (e) {
            e.preventDefault();
            deferredPrompt = e;

            // Mostrar instalación solo si no hay un botón de actualización activo
            const hasVisibleUpdate = Array.from(updateBtns).some(function (b) {
                return !b.classList.contains('hidden');
            });
            if (!hasVisibleUpdate) {
                installBtns.forEach(function (btn) {
                    btn.classList.remove('hidden');
                });
            }
        });

        installBtns.forEach(function (btn) {
            btn.addEventListener('click', async function () {
                if (!deferredPrompt) {
                    if (typeof Swal !== 'undefined') {
                        Swal.fire({
                            icon: 'info',
                            title: 'Aplicación Lista para Instalación',
                            text: 'Para instalar la app, utilice el menú de su navegador (Ej. "Instalar aplicación" o "Añadir a la pantalla de inicio").',
                            confirmButtonText: 'Entendido',
                            customClass: { confirmButton: 'btn btn-primary rounded-xl px-4 py-2' }
                        });
                    }
                    return;
                }

                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                if (outcome === 'accepted') {
                    installBtns.forEach(function (b) {
                        b.classList.add('hidden');
                    });
                }
                deferredPrompt = null;
            });
        });

        window.addEventListener('appinstalled', function () {
            installBtns.forEach(function (btn) {
                btn.classList.add('hidden');
            });
            deferredPrompt = null;
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPWAInstall);
    } else {
        initPWAInstall();
    }
})();
