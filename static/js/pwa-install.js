/**
 * Script de Instalación y Actualización PWA (Móvil y PC)
 * - En navegador normal: muestra "Instalar App" cuando 'beforeinstallprompt' está disponible.
 * - En PWA instalada (standalone / celular / PC): oculta "Instalar App" y busca actualizaciones
 *   del Service Worker o cambios de identidad visual (`data-app-version`), mostrando
 *   "Actualizar App" en el mismo espacio para aplicar cambios y refrescar cachés con un toque.
 */
(function () {
    'use strict';

    const VERSION_KEY = 'cm-installed-app-version';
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

    function getCurrentAppVersion(updateBtns) {
        for (let i = 0; i < updateBtns.length; i++) {
            const v = updateBtns[i].getAttribute('data-app-version');
            if (v) return v;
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

    async function aplicarActualizacionPWA(currentVersion, updateBtns) {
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
            if (currentVersion) {
                localStorage.setItem(VERSION_KEY, currentVersion);
            }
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
            showUpdateButtons(updateBtns, installBtns);
        }

        updateBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                aplicarActualizacionPWA(currentVersion, updateBtns);
            });
        });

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
