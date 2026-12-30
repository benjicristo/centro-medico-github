/* ==========================================================================
   CENTRO MÉDICO ESCOBAR — INTERACTIVE LANDING SCRIPT (MODULAR)
   Handles navigation, scroll spy, progressive reveal, specialties search,
   medical team detail modal, newsroom filter/modal, FAQ, legal & cookies.
   ========================================================================== */
(function () {
    'use strict';

    var WA_RECEPCION = '59175993320';
    var WA_URGENCIAS = '59177703729';
    var COOKIE_KEY = 'cme_cookie_consent_v1';

    var activeSpecialtyCategory = 'ALL';
    var activePubCategory = 'ALL';

    var LEGAL_TEXTS = {
        aviso: {
            title: 'Aviso Legal Institucional y Responsabilidad Médica',
            html: [
                '<p><strong>1. Identificación del Establecimiento:</strong> El presente portal web es propiedad y canal informativo oficial de <strong>Centro Médico Escobar</strong>, ubicado en la Zona Santiago II, Mall Oscar, Calle Chiripujio, en la ciudad de El Alto, departamento de La Paz, Bolivia.</p>',
                '<p><strong>2. Dirección Técnica y Registro Sanitario:</strong> Todos los actos médicos, quirúrgicos, diagnósticos y de enfermería son ejecutados por profesionales matriculados ante el Ministerio de Salud y Deportes y el Servicio Departamental de Salud (SEDES La Paz), bajo la Dirección Técnica Médica del <strong>Dr. Jair Escobar T.</strong></p>',
                '<p><strong>3. Naturaleza Divulgativa:</strong> Las descripciones de especialidades, equipamiento y recomendaciones clínicas publicadas tienen carácter informativo. De ninguna manera sustituyen el triaje presencial, la valoración facultativa ni la anamnesis individualizada.</p>'
            ].join('')
        },
        privacidad: {
            title: 'Política de Privacidad y Secreto Médico (Ley N° 3131)',
            html: [
                '<p><strong>1. Confidencialidad Sanitaria:</strong> Centro Médico Escobar resguarda con estricto secreto médico los datos de identificación, historia clínica, resultados de laboratorio y diagnósticos de todo paciente, en pleno apego a la Constitución Política del Estado y la Ley N° 3131 del Ejercicio Profesional Médico.</p>',
                '<p><strong>2. Canales de WhatsApp Oficiales:</strong> Las consultas y solicitudes de citas enviadas a través de nuestras líneas 75993320 y 77703729 son tratadas con estricta confidencialidad exclusivamente para fines de coordinación médica y asignación de fichas.</p>',
                '<p><strong>3. No Comercialización:</strong> En ningún caso comercializamos, transferimos ni cedemos antecedentes clínicos o datos de contacto a entidades terciarias con fines publicitarios.</p>'
            ].join('')
        },
        cookies: {
            title: 'Política de Cookies y Almacenamiento Local',
            html: [
                '<p><strong>1. Preferencias del Navegador:</strong> Guardamos preferencias locales en su navegador para recordar su configuración y registrar la aceptación de este aviso institucional.</p>',
                '<p><strong>2. Servicios de Geolocalización:</strong> Integramos el mapa de Google Maps para facilitar su orientación espacial hacia nuestras instalaciones en Zona Santiago II.</p>',
                '<p><strong>3. Reconfiguración:</strong> Puede actualizar su consentimiento en cualquier instante mediante el botón "Reconfigurar Preferencias de Cookies" situado en el pie de página.</p>'
            ].join('')
        }
    };

    var TEAM_DATA = {
        director: {
            badge: 'Dirección Médica · SEDES La Paz',
            name: 'Dr. Jair Escobar T.',
            role: 'Director Médico · Cirujano General y Laparoscopista',
            imageAttr: 'director',
            description: 'Con liderazgo clínico centrado en la seguridad del paciente, dirige la Unidad Quirúrgica de Centro Médico Escobar en El Alto. Su práctica se enfoca en cirugía mínimamente invasiva, patología vesicular, hernias abdominales, endoscopia intervencionista y resolución oportuna de urgencias quirúrgicas las 24 horas.',
            protocols: [
                'Cirugía laparoscópica de vesícula biliar, apéndice cecal y hernias.',
                'Protocolos de cirugía segura y control preoperatorio integral.',
                'Manejo de urgencias abdominales agudas y trauma abdominal.',
                'Coordinación directa con anestesiología, imagenología y laboratorio 24/7.'
            ],
            schedule: 'Dirección Técnica y Guardia Quirúrgica · 24 Horas / 7 Días',
            waNumber: WA_RECEPCION,
            waMessage: 'Hola, deseo solicitar una consulta con la Dirección Médica (Dr. Jair Escobar T.).'
        },
        cirugia: {
            badge: 'Unidad Quirúrgica',
            name: 'Equipo de Cirugía General y Subespecialidades',
            role: 'Cirugía Laparoscópica, Convencional y Alta Resolución',
            imageAttr: 'cirugia',
            description: 'Equipo multidisciplinario integrado por cirujanos generales y especialistas en ginecoobstetricia, urología, traumatología, neurocirugía, cirugía maxilofacial y várices con láser endovascular. Trabajamos con protocolos estandarizados orientados a una recuperación rápida y segura.',
            protocols: [
                'Intervenciones mínimamente invasivas con recuperación acelerada.',
                'Cobertura quirúrgica programada y atención de emergencias 24/7.',
                'Respaldo simultáneo de ecografía Doppler, rayos X y laboratorio.',
                'Seguimiento clínico postoperatorio personalizado.'
            ],
            schedule: 'Programación Diaria y Guardia de Emergencia 24h',
            waNumber: WA_RECEPCION,
            waMessage: 'Hola, deseo información sobre valoración con el Equipo de Cirugía.'
        },
        anestesia: {
            badge: 'Seguridad Transoperatoria',
            name: 'Unidad de Anestesiología y Monitoreo Seguro',
            role: 'Sedación, Anestesia Regional y General',
            imageAttr: 'anestesia',
            description: 'Médicos anestesiólogos encargados de la evaluación preanestésica, selección de la técnica más segura para cada paciente y vigilancia hemodinámica continua durante toda la intervención y el despertar postoperatorio.',
            protocols: [
                'Valoración preanestésica individualizada y manejo del riesgo en la altura.',
                'Monitoreo multiparamétrico continuo: ECG, oximetría y capnografía.',
                'Técnicas de analgesia multimodal para controlar el dolor desde el inicio.',
                'Atención de sedación suave para endoscopia, colonoscopia y cistoscopia.'
            ],
            schedule: 'Cobertura Quirúrgica Activa 24 Horas',
            waNumber: WA_URGENCIAS,
            waMessage: 'Hola, requiero orientación sobre evaluación preanestésica o cirugía.'
        },
        instrumentacion: {
            badge: 'Bioseguridad y Quirófano',
            name: 'Instrumentación Quirúrgica y Bioseguridad',
            role: 'Asepsia Estricta y Esterilización Controlada',
            imageAttr: 'instrumentacion',
            description: 'Licenciadas e instrumentadoras quirúrgicas dedicadas a la preparación minuciosa del quirófano, trazabilidad de esterilización en autoclave y asistencia técnica precisa durante cirugías laparoscópicas, endoscópicas y abiertas.',
            protocols: [
                'Esterilización de instrumental mediante autoclave con controles biológicos.',
                'Armado y verificación de torres laparoscópicas e iluminación quirúrgica.',
                'Cumplimiento riguroso de listas de verificación de cirugía segura.',
                'Manejo estandarizado de áreas estériles y bioseguridad hospitalaria.'
            ],
            schedule: 'Turnos Quirúrgicos Continuos 24/7',
            waNumber: WA_RECEPCION,
            waMessage: 'Hola, deseo consultar sobre preparación e instalaciones del quirófano.'
        },
        enfermeria: {
            badge: 'Atención Continua 24/7',
            name: 'Enfermería Clínica, Triaje y Recuperación',
            role: 'Monitoreo Vital y Cuidados Humanizados',
            imageAttr: 'enfermeria',
            description: 'Profesionales de enfermería altamente capacitadas para la recepción prioritaria en urgencias, clasificación de triaje, toma segura de muestras, administración reglada de medicación y acompañamiento cercano durante la recuperación postoperatoria.',
            protocols: [
                'Triaje inicial inmediato con registro de signos vitales y prioridad clínica.',
                'Control y vigilancia de pacientes en recuperación postquirúrgica.',
                'Canalización venosa, curaciones avanzadas y administración segura de fármacos.',
                'Trato empático, claro y respetuoso hacia el paciente y su familia.'
            ],
            schedule: 'Guardia Rotativa Permanente · 24 Horas / 365 Días',
            waNumber: WA_URGENCIAS,
            waMessage: 'Hola, deseo consultar con el área de Enfermería / Triaje.'
        }
    };

    function normalizeText(value) {
        return String(value || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim();
    }

    function escapeHtml(value) {
        return String(value || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatParagraphs(text) {
        var raw = String(text || '').trim();
        if (!raw) return '';
        return raw
            .split(/\n{2,}/)
            .map(function (block) {
                var lines = block.split('\n').map(function (line) {
                    return escapeHtml(line.trim());
                }).filter(Boolean);
                var isList = lines.length > 0 && lines.every(function (l) { return l.indexOf('•') === 0 || l.indexOf('- ') === 0; });
                if (isList) {
                    return '<ul class="space-y-1.5 pl-4 list-disc text-slate-700">' +
                        lines.map(function (l) {
                            return '<li>' + l.replace(/^[•\-]\s*/, '') + '</li>';
                        }).join('') +
                        '</ul>';
                }
                return '<p class="text-slate-700 leading-relaxed">' + lines.join('<br>') + '</p>';
            })
            .join('');
    }

    function showModal(modalEl, contentEl) {
        if (!modalEl) return;
        document.body.style.overflow = 'hidden';
        modalEl.classList.remove('hidden');
        modalEl.classList.add('flex');
        void modalEl.offsetWidth;
        modalEl.classList.remove('opacity-0');
        modalEl.classList.add('opacity-100');
        if (contentEl) {
            contentEl.classList.remove('scale-95');
            contentEl.classList.add('scale-100');
        }
    }

    function hideModal(modalEl, contentEl) {
        if (!modalEl || modalEl.classList.contains('hidden')) return;
        modalEl.classList.remove('opacity-100');
        modalEl.classList.add('opacity-0');
        if (contentEl) {
            contentEl.classList.remove('scale-100');
            contentEl.classList.add('scale-95');
        }
        window.setTimeout(function () {
            modalEl.classList.add('hidden');
            modalEl.classList.remove('flex');
            var anyOpen = document.querySelector('.cme-modal-backdrop.flex');
            if (!anyOpen) {
                document.body.style.overflow = '';
            }
        }, 180);
    }

    /* 1. SPECIALTIES FILTER & MODAL */
    function setSpecialtyCategory(category) {
        activeSpecialtyCategory = category || 'ALL';
        document.querySelectorAll('.specialty-tab-btn').forEach(function (btn) {
            var isMatch = btn.getAttribute('data-cat-btn') === activeSpecialtyCategory;
            btn.classList.toggle('active', isMatch);
            btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });
        filterSpecialties();
    }

    function filterSpecialties() {
        var input = document.getElementById('specialty-search-input');
        var query = normalizeText(input ? input.value : '');
        var cards = document.querySelectorAll('.especialidad-item');
        var visibleCount = 0;

        cards.forEach(function (card) {
            var cardCat = card.getAttribute('data-category');
            var searchable = [
                card.textContent || '',
                card.getAttribute('data-spec-title') || '',
                card.getAttribute('data-spec-text') || '',
                card.getAttribute('data-spec-badge') || '',
                card.getAttribute('data-spec-keywords') || '',
                card.getAttribute('data-spec-image') || ''
            ].join(' ');
            var matchesCategory = (activeSpecialtyCategory === 'ALL') || (cardCat === activeSpecialtyCategory);
            var matchesQuery = !query || normalizeText(searchable).indexOf(query) !== -1;

            if (matchesCategory && matchesQuery) {
                card.style.display = '';
                card.classList.add('is-visible');
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        var emptyState = document.getElementById('no-specialties-found');
        if (emptyState) emptyState.classList.toggle('hidden', visibleCount > 0);

        var clearBtn = document.getElementById('clear-search-btn');
        if (clearBtn) clearBtn.classList.toggle('hidden', !query);
    }

    function clearSpecialtyFilter() {
        var input = document.getElementById('specialty-search-input');
        if (input) input.value = '';
        setSpecialtyCategory('ALL');
    }

    function openModal(title, text, image, badgeText) {
        var modal = document.getElementById('modal');
        var modalContent = document.getElementById('modalContent');
        var titleEl = document.getElementById('modalTitle');
        var textEl = document.getElementById('modalText');
        var imgEl = document.getElementById('modalImage');
        var badgeEl = document.getElementById('modalCategoryBadge');
        var waBtn = document.getElementById('modalWhatsappBtn');

        if (titleEl) titleEl.textContent = title || '';
        if (textEl) textEl.textContent = text || '';
        if (imgEl && image) {
            imgEl.src = image;
            imgEl.alt = title || 'Especialidad médica';
        }
        if (badgeEl) badgeEl.textContent = badgeText || 'Especialidad Clínica';
        if (waBtn) {
            var msg = 'Hola, deseo agendar una cita o solicitar información sobre: *' + (title || '') + '*';
            waBtn.href = 'https://wa.me/' + WA_RECEPCION + '?text=' + encodeURIComponent(msg);
        }
        showModal(modal, modalContent);
    }

    function closeModal() {
        hideModal(document.getElementById('modal'), document.getElementById('modalContent'));
    }

    /* 2. TEAM / MEDICAL UNIT MODAL */
    function openTeamModal(key, imageUrl) {
        var data = TEAM_DATA[key];
        if (!data) return;

        var modal = document.getElementById('teamModal');
        var content = document.getElementById('teamModalContent');
        var badgeEl = document.getElementById('teamModalBadge');
        var titleEl = document.getElementById('teamModalTitle');
        var roleEl = document.getElementById('teamModalRole');
        var descEl = document.getElementById('teamModalDesc');
        var listEl = document.getElementById('teamModalProtocols');
        var schedEl = document.getElementById('teamModalSchedule');
        var imgEl = document.getElementById('teamModalImage');
        var waBtn = document.getElementById('teamModalWhatsappBtn');

        if (badgeEl) badgeEl.textContent = data.badge;
        if (titleEl) titleEl.textContent = data.name;
        if (roleEl) roleEl.textContent = data.role;
        if (descEl) descEl.textContent = data.description;
        if (schedEl) schedEl.textContent = data.schedule;
        if (imgEl && imageUrl) {
            imgEl.src = imageUrl;
            imgEl.alt = data.name;
        }
        if (listEl) {
            listEl.innerHTML = data.protocols.map(function (item) {
                return '<li class="flex items-start gap-2.5 text-[13.5px] text-slate-700 leading-snug">' +
                    '<i class="fa-solid fa-circle-check text-[#0f766e] mt-1 shrink-0 text-xs" aria-hidden="true"></i>' +
                    '<span>' + escapeHtml(item) + '</span></li>';
            }).join('');
        }
        if (waBtn) {
            waBtn.href = 'https://wa.me/' + data.waNumber + '?text=' + encodeURIComponent(data.waMessage);
        }

        showModal(modal, content);
    }

    function closeTeamModal() {
        hideModal(document.getElementById('teamModal'), document.getElementById('teamModalContent'));
    }

    /* 3. NEWSROOM FILTER & PUBLICATION MODAL */
    function setPubCategory(category) {
        activePubCategory = category || 'ALL';
        document.querySelectorAll('.pub-tab-btn').forEach(function (btn) {
            var isMatch = btn.getAttribute('data-pub-btn') === activePubCategory;
            btn.classList.toggle('active', isMatch);
            btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });

        var cards = document.querySelectorAll('.pub-card');
        var visibleCount = 0;
        cards.forEach(function (card) {
            var cat = card.getAttribute('data-pub-category');
            var show = (activePubCategory === 'ALL') || (cat === activePubCategory);
            if (show) {
                card.style.display = '';
                card.classList.add('is-visible');
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        var emptyEl = document.getElementById('no-pubs-found');
        if (emptyEl) emptyEl.classList.toggle('hidden', visibleCount > 0);
    }

    function openPubModal(title, contentText, type, date, image, badgeLabel) {
        var modal = document.getElementById('pubModal');
        var modalContent = document.getElementById('pubModalContent');
        var titleEl = document.getElementById('pubModalTitle');
        var textEl = document.getElementById('pubModalText');
        var dateEl = document.getElementById('pubModalDate');
        var badgeEl = document.getElementById('pubModalBadge');
        var imgEl = document.getElementById('pubModalImage');
        var fallbackEl = document.getElementById('pubModalFallbackGradient');
        var waBtn = document.getElementById('pubModalWhatsappBtn');

        if (titleEl) titleEl.textContent = title || '';
        if (textEl) textEl.innerHTML = formatParagraphs(contentText);
        if (dateEl) dateEl.innerHTML = '<i class="fa-regular fa-calendar mr-1.5" aria-hidden="true"></i>' + escapeHtml(date || '');

        if (badgeEl) {
            var defaultLabel = type === 'PROMOCION'
                ? 'Campaña Vigente'
                : (type === 'FESTIVIDAD' ? 'Saludo Institucional · Fin de Año' : 'Comunicado Oficial');
            badgeEl.textContent = badgeLabel || defaultLabel;
            badgeEl.className = 'cme-badge ' + (
                type === 'FESTIVIDAD'
                    ? 'cme-badge-gold'
                    : (type === 'PROMOCION' ? 'cme-badge-crimson' : 'cme-badge-teal')
            );
        }

        if (imgEl && fallbackEl) {
            if (image) {
                imgEl.src = image;
                imgEl.alt = title || 'Publicación institucional';
                imgEl.classList.remove('hidden');
                fallbackEl.classList.add('hidden');
            } else {
                imgEl.classList.add('hidden');
                fallbackEl.classList.remove('hidden');
                fallbackEl.className = 'w-full h-full flex items-center justify-center bg-teal-50 text-[#0f766e] text-3xl';
            }
        }

        if (waBtn) {
            var msg = type === 'FESTIVIDAD'
                ? 'Hola, gracias por el saludo de fin de año. Deseo consultar horarios o servicios de guardia.'
                : 'Hola, deseo consultar sobre: *' + (title || '') + '*';
            waBtn.href = 'https://wa.me/' + WA_RECEPCION + '?text=' + encodeURIComponent(msg);
        }

        showModal(modal, modalContent);
    }

    function closePubModal() {
        hideModal(document.getElementById('pubModal'), document.getElementById('pubModalContent'));
    }

    /* 4. FAQ ACCORDION */
    function toggleFaq(button) {
        if (!button) return;
        var item = button.closest('.cme-faq-item');
        var answer = button.nextElementSibling;
        var isExpanded = button.getAttribute('aria-expanded') === 'true';

        button.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
        if (item) item.classList.toggle('is-open', !isExpanded);
        if (answer) answer.classList.toggle('hidden', isExpanded);
    }

    /* 5. LEGAL MODALS & COOKIE CONSENT */
    function openLegalModal(type) {
        var doc = LEGAL_TEXTS[type] || LEGAL_TEXTS.aviso;
        var titleEl = document.getElementById('legalModalTitle');
        var bodyEl = document.getElementById('legalModalBody');
        var modal = document.getElementById('legalModal');
        var content = document.getElementById('legalModalContent');
        if (titleEl) titleEl.textContent = doc.title;
        if (bodyEl) bodyEl.innerHTML = doc.html;
        showModal(modal, content);
    }

    function closeLegalModal() {
        hideModal(document.getElementById('legalModal'), document.getElementById('legalModalContent'));
    }

    function initCookieBanner() {
        try {
            var saved = window.localStorage.getItem(COOKIE_KEY);
            var banner = document.getElementById('cookie-consent-banner');
            if (!saved && banner) {
                banner.classList.remove('hidden');
            }
        } catch (err) {
            // Ignore storage errors in restricted contexts
        }
    }

    function toggleCookieCustomize() {
        var panel = document.getElementById('cookie-custom-panel');
        if (panel) panel.classList.toggle('hidden');
    }

    function saveCookieConsent(level) {
        var analyticsCheck = document.getElementById('cookie-analytics-check');
        var data = {
            level: level,
            analytics: level === 'all' ? true : Boolean(analyticsCheck && analyticsCheck.checked),
            date: new Date().toISOString()
        };
        try {
            window.localStorage.setItem(COOKIE_KEY, JSON.stringify(data));
        } catch (err) {
            // Ignore storage errors
        }
        var banner = document.getElementById('cookie-consent-banner');
        if (banner) banner.classList.add('hidden');
    }

    function resetCookiePreferences() {
        try {
            window.localStorage.removeItem(COOKIE_KEY);
        } catch (err) {
            // Ignore storage errors
        }
        var banner = document.getElementById('cookie-consent-banner');
        if (banner) banner.classList.remove('hidden');
    }

    /* 6. PROGRESSIVE SCROLL REVEAL */
    function initScrollReveal() {
        var nodes = document.querySelectorAll('.reveal-on-scroll');
        if (!nodes.length) return;

        var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion || !('IntersectionObserver' in window)) {
            nodes.forEach(function (el) { el.classList.add('is-visible'); });
            return;
        }

        document.documentElement.classList.add('js-enhanced');

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

        nodes.forEach(function (el) {
            var rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.95) {
                el.classList.add('is-visible');
            } else {
                observer.observe(el);
            }
        });
    }

    /* 7. NAVBAR SCROLL STATE & SCROLL SPY */
    function initNavbarAndSpy() {
        var navbar = document.getElementById('main-navbar');
        var scrollBtn = document.getElementById('scrollToTopBtn');

        function handleScroll() {
            var y = window.scrollY || window.pageYOffset;
            if (navbar) navbar.classList.toggle('is-scrolled', y > 24);
            if (scrollBtn) {
                var showTop = y > 480;
                scrollBtn.style.opacity = showTop ? '1' : '0';
                scrollBtn.style.pointerEvents = showTop ? 'auto' : 'none';
            }
        }

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();

        if ('IntersectionObserver' in window) {
            var navLinks = Array.prototype.slice.call(document.querySelectorAll('.cme-nav-link[href^="#"]'));
            var sections = navLinks.map(function (link) {
                var id = link.getAttribute('href').slice(1);
                return document.getElementById(id);
            }).filter(Boolean);

            var spy = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        var id = entry.target.getAttribute('id');
                        navLinks.forEach(function (link) {
                            link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
                        });
                    }
                });
            }, { rootMargin: '-30% 0px -55% 0px', threshold: 0.02 });

            sections.forEach(function (sec) { spy.observe(sec); });

            var footer = document.querySelector('footer.cme-footer');
            var waTooltip = document.getElementById('wa-fab-tooltip');
            if (footer && waTooltip) {
                waTooltip.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
                var footerObserver = new IntersectionObserver(function (entries) {
                    entries.forEach(function (entry) {
                        if (entry.isIntersecting) {
                            waTooltip.style.opacity = '0';
                            waTooltip.style.transform = 'translateY(6px)';
                            waTooltip.style.pointerEvents = 'none';
                        } else {
                            waTooltip.style.opacity = '1';
                            waTooltip.style.transform = 'translateY(0)';
                            waTooltip.style.pointerEvents = 'auto';
                        }
                    });
                }, { threshold: 0.05 });
                footerObserver.observe(footer);
            }
        }
    }

    /* 8. MOBILE MENU */
    function initMobileMenu() {
        var menuBtn = document.getElementById('menu-toggle');
        var mobileMenu = document.getElementById('mobile-menu');
        var menuIcon = document.getElementById('menu-toggle-icon');

        if (!menuBtn || !mobileMenu) return;

        function setMenuOpen(open) {
            mobileMenu.classList.toggle('hidden', !open);
            menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            if (menuIcon) {
                menuIcon.className = open ? 'fa-solid fa-xmark text-lg' : 'fa-solid fa-bars text-lg';
            }
        }

        menuBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            var isOpen = mobileMenu.classList.contains('hidden');
            setMenuOpen(isOpen);
        });

        document.querySelectorAll('.mobile-nav-link').forEach(function (link) {
            link.addEventListener('click', function () { setMenuOpen(false); });
        });

        document.addEventListener('click', function (e) {
            if (!mobileMenu.classList.contains('hidden') && !mobileMenu.contains(e.target) && !menuBtn.contains(e.target)) {
                setMenuOpen(false);
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !mobileMenu.classList.contains('hidden')) {
                setMenuOpen(false);
            }
        });
    }

    /* 9. DELEGATED CLICK & KEYBOARD BINDINGS */
    function bindCardsAndModals() {
        document.querySelectorAll('.especialidad-item').forEach(function (card) {
            function trigger() {
                openModal(
                    card.getAttribute('data-spec-title'),
                    card.getAttribute('data-spec-text'),
                    card.getAttribute('data-spec-image'),
                    card.getAttribute('data-spec-badge')
                );
            }
            card.addEventListener('click', trigger);
            card.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    trigger();
                }
            });
        });

        document.querySelectorAll('.js-open-team-modal').forEach(function (el) {
            function trigger() {
                openTeamModal(
                    el.getAttribute('data-team-key'),
                    el.getAttribute('data-team-image')
                );
            }
            el.addEventListener('click', trigger);
            if (el.tagName !== 'BUTTON' && el.tagName !== 'A') {
                el.addEventListener('keydown', function (e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        trigger();
                    }
                });
            }
        });

        document.querySelectorAll('.js-open-pub-modal').forEach(function (el) {
            function trigger() {
                openPubModal(
                    el.getAttribute('data-pub-title'),
                    el.getAttribute('data-pub-content'),
                    el.getAttribute('data-pub-type'),
                    el.getAttribute('data-pub-date'),
                    el.getAttribute('data-pub-image'),
                    el.getAttribute('data-pub-badge')
                );
            }
            el.addEventListener('click', trigger);
            if (el.tagName !== 'BUTTON' && el.tagName !== 'A') {
                el.addEventListener('keydown', function (e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        trigger();
                    }
                });
            }
        });

        // Close modals on backdrop click
        [
            { id: 'modal', close: closeModal },
            { id: 'teamModal', close: closeTeamModal },
            { id: 'pubModal', close: closePubModal },
            { id: 'legalModal', close: closeLegalModal }
        ].forEach(function (cfg) {
            var backdrop = document.getElementById(cfg.id);
            if (backdrop) {
                backdrop.addEventListener('click', function (e) {
                    if (e.target === backdrop) cfg.close();
                });
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                closeModal();
                closeTeamModal();
                closePubModal();
                closeLegalModal();
            }
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initMobileMenu();
        initNavbarAndSpy();
        initScrollReveal();
        bindCardsAndModals();
        initCookieBanner();
    });

    // Expose public functions for compatibility and inline handlers
    window.openModal = openModal;
    window.closeModal = closeModal;
    window.openTeamModal = openTeamModal;
    window.closeTeamModal = closeTeamModal;
    window.openPubModal = openPubModal;
    window.closePubModal = closePubModal;
    window.openLegalModal = openLegalModal;
    window.closeLegalModal = closeLegalModal;
    window.toggleFaq = toggleFaq;
    window.setSpecialtyCategory = setSpecialtyCategory;
    window.filterSpecialties = filterSpecialties;
    window.clearSpecialtyFilter = clearSpecialtyFilter;
    window.setPubCategory = setPubCategory;
    window.saveCookieConsent = saveCookieConsent;
    window.toggleCookieCustomize = toggleCookieCustomize;
    window.resetCookiePreferences = resetCookiePreferences;
})();
