#!/usr/bin/env bash
set -o errexit

echo "==> Actualizando pip e instalando dependencias..."
python -m pip install --upgrade pip
pip install -r requirements.txt

echo "==> Recolectando archivos estáticos..."
python manage.py collectstatic --no-input

echo "==> Aplicando migraciones de base de datos..."
python manage.py migrate --no-input

# Creación segura e idempotente del superusuario inicial.
# Solo se ejecuta si defines DJANGO_SUPERUSER_EMAIL y DJANGO_SUPERUSER_PASSWORD
# en las variables de entorno del servidor. NO borra datos existentes.
if [[ -n "${DJANGO_SUPERUSER_EMAIL:-}" && -n "${DJANGO_SUPERUSER_PASSWORD:-}" ]]; then
  echo "==> Verificando superusuario inicial..."
  python manage.py shell <<'PY'
import os
from apps.usuarios.models import CustomUser, Persona

email = os.environ["DJANGO_SUPERUSER_EMAIL"].strip().lower()
password = os.environ["DJANGO_SUPERUSER_PASSWORD"]

user, created = CustomUser.objects.get_or_create(
    email=email,
    defaults={
        "role": CustomUser.Roles.ADMIN,
        "is_staff": True,
        "is_superuser": True,
        "is_active": True,
        "email_verificado": True,
    },
)

if created:
    user.set_password(password)
    user.save(update_fields=["password"])
    if not Persona.objects.filter(user=user).exists() and not Persona.objects.filter(numero_documento="1000000").exists():
        Persona.objects.create(
            user=user,
            nombres="Superadministrador",
            apellido_paterno="Sistema",
            tipo_documento="CI",
            numero_documento="1000000",
            expedido_pais="LP",
            centro_medico=None,
            telefono_principal="70000000",
        )
    print(f"Superusuario creado: {email}")
else:
    print(f"El superusuario ya existe: {email}")
PY
fi

echo "==> Build finalizado correctamente."
