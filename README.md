# FaceTrust-IA KYC System

Sistema avanzado de verificación de identidad KYC (Know Your Customer) con biometría facial, anti-spoofing y lectura de documentos.

## Tecnologías Utilizadas

### Backend
- **FastAPI**: Framework web asíncrono de alto rendimiento.
- **SQLAlchemy & SQLite**: ORM y base de datos para almacenar usuarios, embeddings faciales, logs y listas negras.
- **EasyOCR**: Extracción de texto del documento (OCR) para validar el número de identidad.
- **DeepFace (Facenet)**: Extracción de embeddings faciales de 128 dimensiones y comparación (Face Match 1:1).
- **OpenCV**: Detección de vitalidad básica (Spoofing) usando análisis de texturas (Laplacian Variance).

### Frontend
- **React + Vite**: Aplicación web rápida y moderna.
- **Lucide React**: Iconos profesionales.
- **React Webcam**: Acceso a la cámara en el navegador.
- **Vanilla CSS (Glassmorphism)**: Diseño premium estilo "Fintech/Banca Oscura" sin dependencias externas pesadas.

## Requisitos Previos

- Python 3.9 o superior.
- Node.js 18 o superior.
- Una cámara web conectada.

## Cómo Ejecutar

### 1. Iniciar el Backend

1. Abre una terminal y navega a la carpeta `backend`:
   ```bash
   cd backend
   ```
2. Activa el entorno virtual (si ya lo creaste) o instala las dependencias:
   ```bash
   python -m venv venv
   # En Windows:
   .\venv\Scripts\activate
   # En Mac/Linux:
   source venv/bin/activate
   ```
3. Instala los requerimientos:
   ```bash
   pip install fastapi uvicorn sqlalchemy pydantic python-multipart python-jose passlib bcrypt easyocr opencv-python face_recognition deepface mediapipe
   ```
4. Ejecuta el servidor:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```
> **Nota:** La primera vez que se procese una imagen, DeepFace y EasyOCR descargarán sus respectivos modelos de Inteligencia Artificial (puede demorar algunos minutos dependiendo de la conexión a internet).

### 2. Iniciar el Frontend

1. Abre otra terminal y navega a la carpeta `frontend`:
   ```bash
   cd frontend
   ```
2. Instala los paquetes:
   ```bash
   npm install
   ```
3. Ejecuta el servidor de desarrollo:
   ```bash
   npm run dev
   ```
4. Abre tu navegador en la URL que se muestra (generalmente `http://localhost:5173`).

## Arquitectura del Proyecto

```
FaceTrust-IA/
│
├── backend/
│   ├── main.py                # Punto de entrada FastAPI
│   ├── api/routes/            # Endpoints separados por dominio
│   │   ├── kyc.py             # Rutas de procesamiento (upload, liveness, match)
│   │   └── admin.py           # Rutas para el Dashboard
│   ├── core/                  # Configuración (BD, Auth)
│   ├── models/                # Tablas SQLAlchemy (User, Log, Blacklist)
│   └── services/ai/           # Lógica de Inteligencia Artificial
│       ├── face_service.py    # DeepFace (FaceNet)
│       ├── ocr_service.py     # EasyOCR
│       └── spoofing_service.py# Anti-Spoofing (Laplacian / Texture)
│
└── frontend/
    ├── src/
    │   ├── App.jsx            # Enrutador
    │   ├── index.css          # Estilos Globales (Glassmorphism)
    │   ├── components/        # Componentes reutilizables
    │   │   ├── KYC/           # LivenessCheck, DocumentCapture, ResultPanel
    │   │   └── Admin/         
    │   └── pages/             # Vistas (Home, KYCFlow, AdminDashboard)
    └── package.json
```

## Características Clave Implementadas

1. **Captura y Verificación de Documento**: Interfaz con cámara frontal/trasera para capturar el documento. El backend usa `EasyOCR` para detectar números.
2. **Prueba de Vida (Liveness)**: Interfaz dinámica que solicita al usuario acciones (sonreír, parpadear). Adicionalmente, el backend analiza la "borrosidad" y patrones moiré para detectar pantallas falsas.
3. **Face Match**: Comparación biométrica utilizando representaciones de 128-D a través de `DeepFace` (modelo Facenet).
4. **Control de Unicidad**: Guarda el `embedding` facial y el número de documento para evitar que la misma persona o documento se registren dos veces.
5. **Dashboard Administrativo**: Vista moderna con métricas y logs de auditoría (intentos fallidos, usuarios registrados, lista negra).

Desarrollado para un entorno empresarial moderno de ciberseguridad.
