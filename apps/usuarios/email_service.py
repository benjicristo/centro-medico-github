import logging
import threading
from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from django.urls import reverse
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from django.contrib.auth.tokens import PasswordResetTokenGenerator

logger = logging.getLogger(__name__)


def _es_backend_smtp():
    backend = getattr(settings, 'EMAIL_BACKEND', '') or ''
    return 'smtp' in backend.lower()


def _smtp_disponible():
    """
    Si el backend es SMTP real, exige credenciales configuradas para evitar
    intentos de conexión vacíos que bloqueen la petición HTTP.
    """
    if not _es_backend_smtp():
        return True
    return bool(getattr(settings, 'EMAIL_HOST_USER', '') and getattr(settings, 'EMAIL_HOST_PASSWORD', ''))


def _despachar_email(email_obj, descripcion='', en_segundo_plano=False):
    """
    Envía el objeto EmailMultiAlternatives.
    Cuando en_segundo_plano=True y el backend es SMTP real, despacha el envío en un
    hilo daemon para que la respuesta HTTP nunca quede colgada por latencia o bloqueo SMTP.
    En backends locales/de prueba (locmem, dummy, console) envía de forma síncrona.
    """
    if not _smtp_disponible():
        logger.info("Envío de correo omitido (SMTP sin credenciales): %s", descripcion)
        return False, "Servicio de correo SMTP no configurado."

    if en_segundo_plano and _es_backend_smtp():
        def _worker():
            try:
                email_obj.send(fail_silently=False)
            except Exception as exc:
                logger.error("Error en envío asíncrono de correo (%s): %s", descripcion, exc)

        hilo = threading.Thread(target=_worker, name=f"mail-{descripcion[:24]}", daemon=True)
        hilo.start()
        return True, None

    email_obj.send(fail_silently=False)
    return True, None


class EmailVerificationTokenGenerator(PasswordResetTokenGenerator):
    """
    Generador de tokens criptográficos para verificación de correo electrónico.
    Vincula el token al correo actual y al estado/fecha de verificación para
    invalidar enlaces antiguos cuando el correo cambia o ya fue verificado.
    """
    key_salt = "apps.usuarios.email_service.EmailVerificationTokenGenerator"

    def _make_hash_value(self, user, timestamp):
        login_timestamp = (
            ""
            if user.last_login is None
            else user.last_login.replace(microsecond=0, tzinfo=None)
        )
        verif_timestamp = (
            ""
            if user.fecha_verificacion_email is None
            else user.fecha_verificacion_email.replace(microsecond=0, tzinfo=None)
        )
        email_field = user.get_email_field_name()
        email = (getattr(user, email_field, "") or "").lower().strip()
        return f"{user.pk}{user.password}{login_timestamp}{timestamp}{email}{bool(user.email_verificado)}{verif_timestamp}"


email_verification_token_generator = EmailVerificationTokenGenerator()


def es_correo_real_verificable(email):
    """
    Determina si el correo corresponde a una dirección externa real (no provisional).
    """
    email_norm = (email or '').lower().strip()
    return bool(email_norm and '@' in email_norm and not email_norm.endswith('@centroescobar.com'))


def generar_enlace_verificacion(request, user):
    """
    Genera el enlace firmado y único para verificar el correo electrónico del paciente.
    """
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = email_verification_token_generator.make_token(user)
    path = reverse('verificar_correo_paciente', kwargs={'uidb64': uid, 'token': token})
    if request:
        return request.build_absolute_uri(path)
    return f"http://localhost:8000{path}"


def _obtener_identidad_correo(sede=None):
    """Obtiene (identidad_sistema, nombre_institucion) para encabezados y pies de correo."""
    from apps.clinica.models import IdentidadSistema
    try:
        identidad = IdentidadSistema.get_solo()
    except Exception:
        identidad = IdentidadSistema()
    nombre_inst = (
        sede.nombre
        if sede and getattr(sede, 'nombre', None)
        else (identidad.nombre_sistema or IdentidadSistema.DEFAULT_NOMBRE)
    )
    return identidad, nombre_inst


def enviar_correo_verificacion(request, user, en_segundo_plano=False):
    """
    Envía el correo de verificación de cuenta al paciente.
    Retorna (True, None) si tuvo éxito o se encoló correctamente, o (False, mensaje_error).
    """
    if not user.email:
        return False, "El usuario no tiene una dirección de correo electrónico registrada."

    if not _smtp_disponible():
        return False, "Servicio de correo SMTP no configurado."

    try:
        sede_user = user.persona.centro_medico if (hasattr(user, 'persona') and user.persona and user.persona.centro_medico_id) else None
        identidad_sistema, nombre_institucion = _obtener_identidad_correo(sede=sede_user)

        enlace = generar_enlace_verificacion(request, user)
        nombre_destinatario = user.email
        if hasattr(user, 'persona') and user.persona:
            nombre_destinatario = user.persona.get_nombre_completo() or user.persona.nombres

        asunto = f"Confirma tu correo electrónico - {nombre_institucion}"
        contexto = {
            'usuario': user,
            'nombre': nombre_destinatario,
            'enlace_verificacion': enlace,
            'nombre_institucion': nombre_institucion,
            'identidad_sistema': identidad_sistema,
        }

        # Renderizar versión HTML y texto plano en el hilo de la petición
        cuerpo_html = render_to_string('usuarios/emails/verificar_correo.html', contexto)
        cuerpo_texto = (
            f"Hola {nombre_destinatario},\n\n"
            f"Por favor verifica tu correo electrónico para activar tus notificaciones y recibir tus tickets de atención médica en {nombre_institucion}.\n\n"
            f"Haz clic o copia el siguiente enlace en tu navegador:\n{enlace}\n\n"
            f"Si tú no solicitaste este registro, por favor ignora este mensaje."
        )

        email = EmailMultiAlternatives(
            subject=asunto,
            body=cuerpo_texto,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[user.email]
        )
        email.attach_alternative(cuerpo_html, "text/html")
        return _despachar_email(email, descripcion=f"verif-{user.pk}", en_segundo_plano=en_segundo_plano)
    except Exception as e:
        logger.error(f"Error enviando correo de verificación a {user.email}: {e}")
        return False, str(e)


def enviar_ticket_cita_email(request, cita, en_segundo_plano=False):
    """
    Envía el comprobante digital de la ficha médica al correo del paciente (si tiene correo válido).
    """
    paciente_user = cita.paciente
    if not paciente_user or not paciente_user.email:
        return False, "El paciente no tiene un correo registrado."

    if not _smtp_disponible():
        return False, "Servicio de correo SMTP no configurado."

    try:
        from apps.clinica.models import TicketConfig
        sede_cita = (cita.consultorio.centro_medico if cita.consultorio else None) or cita.centro_medico
        config_ticket = TicketConfig.get_solo(sede=sede_cita)
        identidad_sistema, nombre_institucion = _obtener_identidad_correo(sede=sede_cita)

        nombre_paciente = paciente_user.email
        if hasattr(paciente_user, 'persona') and paciente_user.persona:
            nombre_paciente = paciente_user.persona.get_nombre_completo()

        asunto = f"Ficha Médica #{cita.numero_ficha:02d} - {cita.fecha.strftime('%d/%m/%Y')} {cita.hora_inicio.strftime('%H:%M')} | {nombre_institucion}"

        from apps.clinica.helpers import obtener_url_qr
        path_qr = reverse('cita_verificar_qr_view', kwargs={'codigo_cita': cita.codigo_cita})
        url_verificacion_qr = obtener_url_qr(request, path_qr, token=cita.qr_codigo_seguro)

        contexto = {
            'cita': cita,
            'nombre_paciente': nombre_paciente,
            'config_ticket': config_ticket,
            'url_qr': url_verificacion_qr,
            'nombre_institucion': nombre_institucion,
            'identidad_sistema': identidad_sistema,
        }

        from apps.clinica.helpers import formatear_nombre_doctor
        cuerpo_html = render_to_string('clinica/emails/ticket_cita.html', contexto)
        cuerpo_texto = (
            f"Estimado(a) {nombre_paciente},\n\n"
            f"Se ha emitido con éxito su Ficha de Atención Médica Nº {cita.numero_ficha:02d}.\n\n"
            f"Detalles de la Cita:\n"
            f"- Código: {cita.codigo_cita}\n"
            f"- Especialidad / Servicio: {cita.tipo_atencion}\n"
            f"- Médico: {formatear_nombre_doctor(cita.medico.persona.get_nombre_completo() if hasattr(cita.medico, 'persona') else cita.medico.email)}\n"
            f"- Consultorio: {cita.consultorio.nombre if cita.consultorio else 'Por asignar'} (Piso {cita.consultorio.piso if cita.consultorio else '-'})\n"
            f"- Fecha: {cita.fecha.strftime('%d/%m/%Y')}\n"
            f"- Hora: {cita.hora_inicio.strftime('%H:%M')} a {cita.hora_fin.strftime('%H:%M')}\n\n"
            f"Por favor presentarse 15 minutos antes en el mostrador de recepción con este ticket o su carnet de identidad.\n"
            f"Ver ticket en línea: {url_verificacion_qr}"
        )

        email = EmailMultiAlternatives(
            subject=asunto,
            body=cuerpo_texto,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[paciente_user.email]
        )
        email.attach_alternative(cuerpo_html, "text/html")
        return _despachar_email(email, descripcion=f"ticket-{cita.codigo_cita}", en_segundo_plano=en_segundo_plano)
    except Exception as e:
        logger.error(f"Error enviando ticket por correo de cita {cita.codigo_cita}: {e}")
        return False, str(e)
