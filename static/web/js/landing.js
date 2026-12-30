/* ==========================================================================
   CENTRO MÉDICO ESCOBAR — INTERACCIÓN LIGERA DEL SITIO PÚBLICO
   Sin dependencias externas, sin ocultamiento por scroll, enfocado en móvil.
   ========================================================================== */
(function () {
    'use strict';

    var WA_RECEPCION = '59175993320';
    var WA_URGENCIAS = '59177703729';
    var INITIAL_VISIBLE_LIMIT = 8;

    var activeSpecialtyCategory = 'ALL';
    var activePubCategory = 'ALL';
    var showAllSpecialties = false;

    var LEGAL_TEXTS = {
        aviso: {
            title: 'Aviso legal y responsabilidad médica',
            html: [
                '<p>Este sitio es el canal informativo oficial de <strong>Centro Médico Escobar</strong>, ubicado en Zona Santiago II, Mall Oscar, Calle Chiripujio, El Alto, La Paz, Bolivia.</p>',
                '<p>La atención médica, quirúrgica, diagnóstica y de enfermería es realizada por profesionales matriculados ante el Ministerio de Salud y Deportes y el SEDES La Paz, bajo la Dirección Médica del <strong>Dr. Jair Escobar T.</strong></p>',
                '<p>La información publicada es de carácter orientativo y no sustituye una consulta, diagnóstico o prescripción médica presencial.</p>'
            ].join('')
        },
        privacidad: {
            title: 'Privacidad y secreto médico (Ley N° 3131)',
            html: [
                '<p>Centro Médico Escobar resguarda con estricto secreto médico los datos personales e historias clínicas de sus pacientes, en cumplimiento de la Constitución Política del Estado y la Ley N° 3131 del Ejercicio Profesional Médico.</p>',
                '<p>Los mensajes enviados por WhatsApp a nuestras líneas oficiales 75993320 y 77703729 se utilizan únicamente para coordinar citas y orientación médica.</p>',
                '<p>No cedemos ni comercializamos datos de pacientes con terceros.</p>'
            ].join('')
        },
        cookies: {
            title: 'Uso de cookies y servicios externos',
            html: [
                '<p>Este portal informativo no utiliza cookies publicitarias ni herramientas de seguimiento comercial.</p>',
                '<p>El mapa de ubicación se muestra mediante Google Maps y solo carga contenido externo cuando usted llega a la sección de ubicación o abre el enlace directo.</p>'
            ].join('')
        }
    };

    var TEAM_DATA = {
        director: {
            badge: 'Dirección Médica · SEDES La Paz',
            name: 'Dr. Jair Escobar T.',
            role: 'Director Médico · Cirujano General y Laparoscopista',
            description: 'Dirige la atención médica y quirúrgica de Centro Médico Escobar en El Alto. Su labor se centra en la cirugía laparoscópica y convencional, patología vesicular, hernias abdominales, endoscopia biliar y resolución oportuna de urgencias quirúrgicas.',
            protocols: [
                'Cirugía laparoscópica de vesícula biliar, apéndice y hernias.',
                'Evaluación y resolución de urgencias abdominales las 24 horas.',
                'Coordinación directa con anestesiología, laboratorio e imagenología.',
                'Seguimiento claro al paciente y su familia antes y después de cada procedimiento.'
            ],
            schedule: 'Consulta programada y guardia quirúrgica 24 horas',
            waNumber: WA_RECEPCION,
            waMessage: 'Hola, deseo solicitar una consulta con el Dr. Jair Escobar T.'
        },
        cirugia: {
            badge: 'Unidad quirúrgica',
            name: 'Cirugía General y Subespecialidades',
            role: 'Cirugía programada y de emergencia',
            description: 'Equipo integrado por cirujanos generales y especialistas en ginecoobstetricia, urología, traumatología, neurocirugía, cirugía maxilofacial y tratamiento de várices con láser.',
            protocols: [
                'Cirugías mínimamente invasivas y convencionales.',
                'Atención quirúrgica programada y de urgencia las 24 horas.',
                'Apoyo directo de ecografía Doppler, rayos X y laboratorio en la misma sede.'
            ],
            schedule: 'Consultas de lunes a sábado · Urgencias 24 horas',
            waNumber: WA_RECEPCION,
            waMessage: 'Hola, deseo consultar sobre una valoración quirúrgica.'
        },
        anestesia: {
            badge: 'Anestesiología',
            name: 'Anestesiología y Monitoreo',
            role: 'Evaluación preanestésica y control del dolor',
            description: 'Especialistas encargados de valorar el riesgo previo, elegir la técnica anestésica adecuada y vigilar signos vitales de forma continua durante toda la intervención y recuperación.',
            protocols: [
                'Evaluación preanestésica adaptada a cada paciente.',
                'Sedación para endoscopias, anestesia regional y anestesia general.',
                'Monitoreo continuo de oximetría, frecuencia cardíaca y capnografía.'
            ],
            schedule: 'Cobertura quirúrgica permanente 24 horas',
            waNumber: WA_URGENCIAS,
            waMessage: 'Hola, necesito información sobre evaluación preanestésica.'
        },
        instrumentacion: {
            badge: 'Bioseguridad',
            name: 'Instrumentación Quirúrgica y Bioseguridad',
            role: 'Asepsia y esterilización de quirófano',
            description: 'Personal capacitado en la preparación del quirófano, esterilización controlada del instrumental y asistencia técnica en cirugías laparoscópicas, endoscópicas y abiertas.',
            protocols: [
                'Esterilización de instrumental en autoclave con controles periódicos.',
                'Preparación y verificación de equipos antes de cada cirugía.',
                'Aplicación estricta de protocolos de asepsia y bioseguridad.'
            ],
            schedule: 'Turnos quirúrgicos continuos 24 horas',
            waNumber: WA_RECEPCION,
            waMessage: 'Hola, deseo consultar sobre preparación para un procedimiento.'
        },
        enfermeria: {
            badge: 'Enfermería 24/7',
            name: 'Enfermería, Triaje y Recuperación',
            role: 'Atención inicial y cuidados continuos',
            description: 'Profesionales dedicadas a la recepción en triaje, toma de signos vitales, administración de medicación indicada, curaciones y acompañamiento cercano durante la recuperación.',
            protocols: [
                'Triaje inicial inmediato para pacientes de urgencia.',
                'Control de signos vitales y vigilancia postoperatoria.',
                'Trato respetuoso, claro y humano hacia el paciente y sus acompañantes.'
            ],
            schedule: 'Guardia rotativa las 24 horas, todos los días',
            waNumber: WA_URGENCIAS,
            waMessage: 'Hola, deseo comunicarme con recepción / urgencias.'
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
        return raw.split(/\n{2,}/).map(function (block) {
            var lines = block.split('\n').map(function (l) { return escapeHtml(l.trim()); }).filter(Boolean);
            var isList = lines.length > 0 && lines.every(function (l) { return l.indexOf('•') === 0 || l.indexOf('- ') === 0; });
            if (isList) {
                return '<ul class="space-y-1.5 pl-5 list-disc text-[#475569]">' +
                    lines.map(function (l) { return '<li>' + l.replace(/^[•\-]\s*/, '') + '</li>'; }).join('') +
                    '</ul>';
            }
            return '<p class="text-[#475569] leading-relaxed">' + lines.join('<br>') + '</p>';
        }).join('');
    }

    function showModal(modalEl) {
        if (!modalEl) return;
        document.body.style.overflow = 'hidden';
        modalEl.classList.remove('hidden');
        modalEl.classList.add('flex');
    }

    function hideModal(modalEl) {
        if (!modalEl || modalEl.classList.contains('hidden')) return;
        modalEl.classList.add('hidden');
        modalEl.classList.remove('flex');
        if (!document.querySelector('.ai-modal-backdrop.flex')) {
            document.body.style.overflow = '';
        }
    }

    /* 1. ESPECIALIDADES: BÚSQUEDA, CATEGORÍAS Y "VER TODAS" */
    function setSpecialtyCategory(category) {
        activeSpecialtyCategory = category || 'ALL';
        document.querySelectorAll('.specialty-tab-btn').forEach(function (btn) {
            var isMatch = btn.getAttribute('data-cat-btn') === activeSpecialtyCategory;
            btn.classList.toggle('active', isMatch);
            btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });
        filterSpecialties();
    }

    function toggleAllSpecialties() {
        showAllSpecialties = !showAllSpecialties;
        filterSpecialties();
    }

    function filterSpecialties() {
        var input = document.getElementById('specialty-search-input');
        var query = normalizeText(input ? input.value : '');
        var cards = document.querySelectorAll('.especialidad-item');
        var visibleCount = 0;
        var shouldCollapse = (activeSpecialtyCategory === 'ALL') && !query && !showAllSpecialties;

        cards.forEach(function (card, idx) {
            var cardCat = card.getAttribute('data-category');
            var searchable = [
                card.textContent || '',
                card.getAttribute('data-spec-title') || '',
                card.getAttribute('data-spec-text') || '',
                card.getAttribute('data-spec-keywords') || '',
                card.getAttribute('data-spec-image') || ''
            ].join(' ');

            var matchesCategory = (activeSpecialtyCategory === 'ALL') || (cardCat === activeSpecialtyCategory);
            var matchesQuery = !query || normalizeText(searchable).indexOf(query) !== -1;

            if (matchesCategory && matchesQuery) {
                card.style.display = '';
                card.classList.toggle('is-collapsed-extra', shouldCollapse && idx >= INITIAL_VISIBLE_LIMIT);
                visibleCount++;
            } else {
                card.style.display = 'none';
                card.classList.remove('is-collapsed-extra');
            }
        });

        var toggleWrap = document.getElementById('specialties-toggle-wrap');
        var toggleBtn = document.getElementById('specialties-toggle-btn');
        if (toggleWrap && toggleBtn) {
            var showToggle = (activeSpecialtyCategory === 'ALL') && !query && cards.length > INITIAL_VISIBLE_LIMIT;
            toggleWrap.classList.toggle('hidden', !showToggle);
            toggleBtn.textContent = showAllSpecialties ? 'Mostrar menos' : 'Ver las ' + cards.length + ' especialidades';
            toggleBtn.setAttribute('aria-expanded', showAllSpecialties ? 'true' : 'false');
        }

        var emptyEl = document.getElementById('no-specialties-found');
        if (emptyEl) emptyEl.classList.toggle('hidden', visibleCount > 0);

        var clearBtn = document.getElementById('clear-search-btn');
        if (clearBtn) clearBtn.classList.toggle('hidden', !query);
    }

    function clearSpecialtyFilter() {
        var input = document.getElementById('specialty-search-input');
        if (input) input.value = '';
        showAllSpecialties = true;
        setSpecialtyCategory('ALL');
    }

    function openModal(title, text, image, badgeText) {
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
        if (badgeEl) badgeEl.textContent = badgeText || 'Especialidad';
        if (waBtn) {
            var msg = 'Hola, deseo información o una cita para: ' + (title || '');
            waBtn.href = 'https://wa.me/' + WA_RECEPCION + '?text=' + encodeURIComponent(msg);
        }
        showModal(document.getElementById('modal'));
    }

    function closeModal() {
        hideModal(document.getElementById('modal'));
    }

    /* 2. DETALLE DE EQUIPO MÉDICO */
    function openTeamModal(key) {
        var data = TEAM_DATA[key];
        if (!data) return;

        var badgeEl = document.getElementById('teamModalBadge');
        var titleEl = document.getElementById('teamModalTitle');
        var roleEl = document.getElementById('teamModalRole');
        var descEl = document.getElementById('teamModalDesc');
        var listEl = document.getElementById('teamModalProtocols');
        var schedEl = document.getElementById('teamModalSchedule');
        var waBtn = document.getElementById('teamModalWhatsappBtn');

        if (badgeEl) badgeEl.textContent = data.badge;
        if (titleEl) titleEl.textContent = data.name;
        if (roleEl) roleEl.textContent = data.role;
        if (descEl) descEl.textContent = data.description;
        if (schedEl) schedEl.textContent = data.schedule;
        if (listEl) {
            listEl.innerHTML = data.protocols.map(function (item) {
                return '<li class="flex items-start gap-2.5 text-[14px] text-slate-700 leading-snug">' +
                    '<i class="fa-solid fa-check text-[#0f766e] mt-1 shrink-0 text-xs" aria-hidden="true"></i>' +
                    '<span>' + escapeHtml(item) + '</span></li>';
            }).join('');
        }
        if (waBtn) {
            waBtn.href = 'https://wa.me/' + data.waNumber + '?text=' + encodeURIComponent(data.waMessage);
        }
        showModal(document.getElementById('teamModal'));
    }

    function closeTeamModal() {
        hideModal(document.getElementById('teamModal'));
    }

    /* 3. NOTICIAS Y CAMPAÑAS */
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
            var show = (activePubCategory === 'ALL') || (card.getAttribute('data-pub-category') === activePubCategory);
            card.style.display = show ? '' : 'none';
            if (show) visibleCount++;
        });

        var emptyEl = document.getElementById('no-pubs-found');
        if (emptyEl) emptyEl.classList.toggle('hidden', visibleCount > 0);
    }

    function openPubModal(title, contentText, type, date, image, badgeLabel) {
        var titleEl = document.getElementById('pubModalTitle');
        var textEl = document.getElementById('pubModalText');
        var dateEl = document.getElementById('pubModalDate');
        var badgeEl = document.getElementById('pubModalBadge');
        var imgWrap = document.getElementById('pubModalImageWrap');
        var imgEl = document.getElementById('pubModalImage');
        var waBtn = document.getElementById('pubModalWhatsappBtn');

        if (titleEl) titleEl.textContent = title || '';
        if (textEl) textEl.innerHTML = formatParagraphs(contentText);
        if (dateEl) dateEl.textContent = date || '';
        if (badgeEl) {
            var defaultLabel = type === 'PROMOCION' ? 'Campaña' : (type === 'FESTIVIDAD' ? 'Saludo de fin de año' : 'Comunicado');
            badgeEl.textContent = badgeLabel || defaultLabel;
            badgeEl.className = 'ai-badge ' + (
                type === 'FESTIVIDAD' ? 'ai-badge-gold' : (type === 'PROMOCION' ? 'ai-badge-pink' : 'ai-badge-teal')
            );
        }
        if (imgWrap && imgEl) {
            if (image) {
                imgEl.src = image;
                imgEl.alt = title || 'Comunicado';
                imgWrap.classList.remove('hidden');
            } else {
                imgWrap.classList.add('hidden');
            }
        }
        if (waBtn) {
            var msg = type === 'FESTIVIDAD'
                ? 'Hola, deseo consultar los horarios de guardia durante las fiestas.'
                : 'Hola, deseo consultar sobre: ' + (title || '');
            waBtn.href = 'https://wa.me/' + WA_RECEPCION + '?text=' + encodeURIComponent(msg);
        }
        showModal(document.getElementById('pubModal'));
    }

    function closePubModal() {
        hideModal(document.getElementById('pubModal'));
    }

    /* 4. PREGUNTAS FRECUENTES */
    function toggleFaq(button) {
        if (!button) return;
        var item = button.closest('.ai-faq-item');
        var body = button.nextElementSibling;
        var isExpanded = button.getAttribute('aria-expanded') === 'true';

        button.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
        if (item) item.classList.toggle('is-open', !isExpanded);
        if (body) body.classList.toggle('hidden', isExpanded);
    }

    /* 5. AVISOS LEGALES */
    function openLegalModal(type) {
        var doc = LEGAL_TEXTS[type] || LEGAL_TEXTS.aviso;
        var titleEl = document.getElementById('legalModalTitle');
        var bodyEl = document.getElementById('legalModalBody');
        if (titleEl) titleEl.textContent = doc.title;
        if (bodyEl) bodyEl.innerHTML = doc.html;
        showModal(document.getElementById('legalModal'));
    }

    function closeLegalModal() {
        hideModal(document.getElementById('legalModal'));
    }

    /* 6. MENÚ MÓVIL */
    function initMobileMenu() {
        var btn = document.getElementById('menu-toggle');
        var menu = document.getElementById('mobile-menu');
        var icon = document.getElementById('menu-toggle-icon');
        if (!btn || !menu) return;

        function setOpen(open) {
            menu.classList.toggle('hidden', !open);
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
            if (icon) icon.className = open ? 'fa-solid fa-xmark text-lg' : 'fa-solid fa-bars text-lg';
        }

        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            setOpen(menu.classList.contains('hidden'));
        });

        document.querySelectorAll('.mobile-nav-link').forEach(function (link) {
            link.addEventListener('click', function () { setOpen(false); });
        });

        document.addEventListener('click', function (e) {
            if (!menu.classList.contains('hidden') && !menu.contains(e.target) && !btn.contains(e.target)) {
                setOpen(false);
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !menu.classList.contains('hidden')) setOpen(false);
        });
    }

    /* 7. EVENTOS */
    function bindEvents() {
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
                openTeamModal(el.getAttribute('data-team-key'));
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

        [
            { id: 'modal', close: closeModal },
            { id: 'teamModal', close: closeTeamModal },
            { id: 'pubModal', close: closePubModal },
            { id: 'legalModal', close: closeLegalModal }
        ].forEach(function (cfg) {
            var el = document.getElementById(cfg.id);
            if (el) {
                el.addEventListener('click', function (e) {
                    if (e.target === el) cfg.close();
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
        bindEvents();
        filterSpecialties();
    });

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
    window.toggleAllSpecialties = toggleAllSpecialties;
    window.setPubCategory = setPubCategory;
})();
