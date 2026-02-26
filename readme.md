# Job API

Un backend modular en Node.js para el procesamiento de jobs y la gestión de callbacks, construido con Express.js, Prisma ORM, validaciones con Zod y autenticación local. Diseñado para confiabilidad a nivel enterprise y fácil extensibilidad.

## 🚀 Inicio Rápido

### ▶️ Ejecución local

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env

# Ejecutar migraciones de base de datos
npx prisma migrate dev

# Poblar la base de datos (opcional)
npx prisma db seed

# Iniciar el servidor en desarrollo
npm run dev
````

### 🐳 Ejecución con Docker

```bash
# Construir y levantar los contenedores
docker compose up --build

# Ejecutar en segundo plano
docker compose up -d
```

> Asegúrate de tener configurado el archivo `.env` antes de levantar los contenedores.

---

## 🔧 Stack Tecnológico

* **Framework**: Express.js + TypeScript
* **Base de Datos**: PostgreSQL + Prisma ORM
* **Autenticación**: Local (API Key o JWT)
* **Validación**: Esquemas de Zod para validación de entradas
* **Testing**: Jest para pruebas unitarias e integración

## 🛠️ Funcionalidad Principal

### Módulo de Jobs

* **Crear Job**: Valida la entrada con Zod, verifica permisos y soporta idempotencia vía header.
* **Obtener Todos los Jobs**: Devuelve todos los jobs asociados a una suscripción, formateados para el cliente.
* **Obtener Job por ID**: Devuelve un job específico; retorna 404 si no existe.
* **Estado del Job**: Soporta estados `queued`, `completed`, `failed`, con formato de respuesta detallado.

### Módulo de Callbacks

* **Callback Interno**: Maneja callbacks de finalización o fallo del job, actualiza el estado y la URL del resultado.
* **MockProcessingService**: Simula el procesamiento de jobs con retrasos aleatorios y fallos simulados, disparando callbacks.

## 🔐 Autenticación y Autorización

* Autenticación local vía API Key o JWT (ver `auth.middleware.ts`)
* Control de acceso basado en roles mediante `RuleService`
* Cada request está asociada a una suscripción

## 🧪 Testing

```bash
npm test
npm run test:coverage
```

* Pruebas unitarias y de integración para todos los módulos y endpoints.

## 🛡️ Validación de Entradas

* Todas las requests de creación y actualización de jobs son validadas con esquemas de Zod para asegurar tipado fuerte y seguridad.

## 🗂️ Estructura del Proyecto

* `src/modules/job/` — Controlador, servicio y validaciones de jobs
* `src/common/middleware/` — Autenticación y manejo de errores
* `src/services/` — Lógica de procesamiento y callbacks
* `test/` — Pruebas unitarias e integración

## 📦 Dependencias

* `express` — Framework web
* `@prisma/client` — ORM
* `zod` — Validación
* `jest` — Testing

## 🔄 ¿Qué hubiera hecho diferente? (Mejoras de arquitectura)

### 🔹 Desacoplamiento de servicios

Separar responsabilidades como cacheo en servicios independientes para permitir escalar cada componente de forma aislada.

### 🔹 Implementación de caché

Agregar una capa de caché (por ejemplo Redis) para reducir carga sobre la base de datos y mejorar latencias en consultas frecuentes.

### 🔹 Uso de Message Queue para jobs

Incorporar un MQ para encolar y procesar jobs de forma asíncrona, soportando reintentos automáticos y control de concurrencia.

### 🔹 Patrón Unit of Work

Implementar el patrón Unit of Work para manejar múltiples operaciones bajo una misma transacción, asegurando consistencia y rollback ante fallos parciales.

---

Construido con foco en confiabilidad, extensibilidad y manejo claro de errores.
Para dudas o contribuciones, revisar el README principal o contactar al mantenedor.

```

