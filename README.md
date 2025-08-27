[![Captura-de-pantalla-2025-08-27-080423.png](https://i.postimg.cc/BbTW4WLk/Captura-de-pantalla-2025-08-27-080423.png)](https://postimg.cc/Zv5sxMLx)
[![Captura-de-pantalla-2025-08-27-080558.png](https://i.postimg.cc/fywCt1q6/Captura-de-pantalla-2025-08-27-080558.png)](https://postimg.cc/zbcK42rj)

# BookFinder - Aplicación de Búsqueda de Libros

Una aplicación móvil híbrida desarrollada con React Native y Expo que permite buscar libros utilizando la Google Books API, ver detalles completos y gestionar una lista de favoritos.

## 🎯 Objetivo de la Actividad

Que el estudiante integre una API más compleja, maneje datos estructurados, combine con almacenamiento local para favoritos y demuestre un flujo de usuario completo.

## ✨ Características Principales

- **Búsqueda de Libros**: Interfaz intuitiva para buscar libros por título, autor o género
- **Detalles Completos**: Pantalla detallada con información completa del libro
- **Sistema de Favoritos**: Guardar y gestionar libros favoritos localmente
- **Diseño Responsivo**: Interfaz moderna y profesional con soporte para modo oscuro/claro
- **Navegación Fluida**: Navegación entre múltiples pantallas con transiciones suaves
- **Manejo de Errores**: Gestión robusta de errores y estados de carga

## 📱 Pantallas de la Aplicación

### 1. Pantalla de Búsqueda (Principal)
- Campo de búsqueda con autocompletado
- Lista de resultados con miniaturas de portadas
- Botones de favoritos en cada tarjeta de libro
- Estados de carga y error
- Contador de resultados

### 2. Pantalla de Detalles del Libro
- Imagen de portada en alta resolución
- Información completa: título, autor, descripción, fecha de publicación
- Calificaciones y número de reseñas
- Categorías y número de páginas
- Botón para agregar/quitar de favoritos
- Enlaces a vista previa e información adicional

### 3. Pantalla de Favoritos
- Lista de libros guardados localmente
- Opción para remover libros individuales
- Botón para limpiar todos los favoritos
- Estado vacío informativo

## 🛠️ Tecnologías Utilizadas

- **React Native**: Framework principal
- **Expo**: Plataforma de desarrollo
- **TypeScript**: Tipado estático
- **Google Books API**: API para datos de libros
- **AsyncStorage**: Almacenamiento local
- **Expo Router**: Navegación entre pantallas
- **Expo Image**: Optimización de imágenes

## 📦 Instalación y Configuración

### Prerrequisitos
- Node.js (versión 16 o superior)
- npm o yarn
- Expo CLI
- Dispositivo móvil o emulador

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd actividad6
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar API Key (Opcional)**
   
   La aplicación utiliza la Google Books API. Por defecto, se incluye una API key de ejemplo, pero para uso en producción se recomienda obtener una propia:
   
   - Ve a [Google Cloud Console](https://console.cloud.google.com/)
   - Crea un nuevo proyecto o selecciona uno existente
   - Habilita la Google Books API
   - Crea credenciales de API Key
   - Reemplaza la API key en `services/booksApi.ts`

4. **Ejecutar la aplicación**
   ```bash
   npm start
   ```

5. **Abrir en dispositivo**
   - Escanea el código QR con la app Expo Go (iOS/Android)
   - O presiona 'a' para abrir en emulador Android
   - O presiona 'i' para abrir en simulador iOS

## 🚀 Uso de la Aplicación

### Búsqueda de Libros
1. Abre la aplicación
2. En la pantalla principal, escribe el título, autor o género del libro
3. Presiona el botón de búsqueda o Enter
4. Explora los resultados en la lista

### Ver Detalles
1. Toca cualquier libro en la lista de resultados
2. Explora la información completa del libro
3. Usa el botón de corazón para agregar/quitar de favoritos
4. Accede a vista previa o más información con los botones

### Gestionar Favoritos
1. Ve a la pestaña "Favoritos"
2. Ve todos tus libros guardados
3. Toca el corazón para remover un libro
4. Usa "Limpiar todo" para remover todos los favoritos

## 📁 Estructura del Proyecto

```
actividad6/
├── app/                    # Pantallas de la aplicación
│   ├── (tabs)/            # Navegación por pestañas
│   │   ├── index.tsx      # Pantalla de búsqueda
│   │   ├── explore.tsx    # Pantalla de favoritos
│   │   └── _layout.tsx    # Layout de pestañas
│   └── book-details.tsx   # Pantalla de detalles
├── components/            # Componentes reutilizables
│   ├── BookCard.tsx       # Tarjeta de libro
│   ├── SearchBar.tsx      # Barra de búsqueda
│   ├── EmptyState.tsx     # Estado vacío
│   └── LoadingSpinner.tsx # Spinner de carga
├── services/              # Servicios de datos
│   ├── booksApi.ts        # API de Google Books
│   └── favoritesStorage.ts # Almacenamiento local
├── types/                 # Tipos TypeScript
│   └── book.ts           # Interfaces de datos
└── constants/            # Constantes y configuración
    └── Colors.ts         # Colores del tema
```

## 🔧 Configuración de la API

### Google Books API
La aplicación utiliza la Google Books API para obtener información de libros. La API es gratuita y no requiere autenticación para uso básico, pero se recomienda obtener una API key para mayor cuota de requests.

**Endpoint principal**: `https://www.googleapis.com/books/v1/volumes`

**Parámetros de búsqueda**:
- `q`: Query de búsqueda
- `maxResults`: Número máximo de resultados (máx. 40)
- `key`: API Key (opcional)

## 📊 Funcionalidades Implementadas

### ✅ Requisitos Cumplidos

- [x] Proyecto de aplicación móvil híbrida
- [x] Integración con Google Books API
- [x] Pantalla principal con búsqueda
- [x] Lista de libros con información básica
- [x] Pantalla de detalles del libro
- [x] Sistema de favoritos con almacenamiento local
- [x] Pantalla de favoritos
- [x] Navegación entre pantallas
- [x] Manejo de errores y estados de carga
- [x] Interfaz profesional y moderna

### 🎨 Características Adicionales

- [x] Soporte para modo oscuro/claro
- [x] Animaciones y transiciones suaves
- [x] Diseño responsivo
- [x] Optimización de imágenes
- [x] Gestión de estados de carga
- [x] Mensajes de error informativos
- [x] Confirmaciones para acciones importantes

## 🐛 Solución de Problemas

### Error 400 - API Key inválida
- **Solución**: La aplicación ahora funciona sin API key por defecto
- Para mejor rendimiento, configura una API key siguiendo las instrucciones en `API_SETUP.md`
- Crea un archivo `.env` con: `EXPO_PUBLIC_GOOGLE_BOOKS_API_KEY=tu_api_key`

### Error de Conexión
- Verifica tu conexión a internet
- Asegúrate de que la API de Google Books esté disponible

### Problemas de Carga
- Reinicia la aplicación
- Limpia el cache de Expo: `expo start -c`

### Problemas con Favoritos
- Los favoritos se almacenan localmente en el dispositivo
- Si cambias de dispositivo, los favoritos no se sincronizarán

### Warnings de desarrollo (Web)
- Los warnings sobre `shadow*` y `pointerEvents` son normales en desarrollo web
- No afectan la funcionalidad de la aplicación
- Se resuelven automáticamente en builds de producción

### Animaciones en Web
- Las animaciones usan `useNativeDriver: false` para compatibilidad web
- Funcionan correctamente en dispositivos móviles y web

## 📝 Notas de Desarrollo

### API Key
La aplicación incluye una API key de ejemplo. Para uso en producción:
1. Obtén tu propia API key de Google Cloud Console
2. Reemplaza la key en `services/booksApi.ts`
3. Configura las restricciones apropiadas en Google Cloud Console

### Limitaciones de la API
- Máximo 40 resultados por búsqueda
- Algunos libros pueden no tener imágenes de portada
- La información puede variar según la disponibilidad en Google Books

## 🤝 Contribución

Este proyecto fue desarrollado como parte de una actividad académica. Para contribuir:

1. Fork el repositorio
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 👨‍💻 Autor

Desarrollado como parte de la actividad 6 de Temas Avanzados de Ingeniería de Software.

---

**¡Disfruta explorando libros con BookFinder! 📚✨**
