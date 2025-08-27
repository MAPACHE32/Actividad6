# Configuración de la API Key de Google Books

## ¿Por qué necesitas una API Key?

La aplicación BookFinder utiliza la Google Books API para buscar y obtener información de libros. Aunque la API permite un uso limitado sin key (1000 requests por día), es recomendable obtener una API key gratuita para:

- Mayor cuota de requests (100,000 requests por día)
- Mejor rendimiento
- Acceso a funcionalidades adicionales

## Cómo obtener tu API Key gratuita

### Paso 1: Crear un proyecto en Google Cloud Console

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita la facturación (requerido para APIs)

### Paso 2: Habilitar la Google Books API

1. En el menú lateral, ve a "APIs y servicios" > "Biblioteca"
2. Busca "Google Books API"
3. Haz clic en "Google Books API" y luego en "Habilitar"

### Paso 3: Crear credenciales

1. Ve a "APIs y servicios" > "Credenciales"
2. Haz clic en "Crear credenciales" > "Clave de API"
3. Copia la API key generada

### Paso 4: Configurar la API key en la aplicación

1. Crea un archivo `.env` en la raíz del proyecto
2. Agrega la siguiente línea:
   ```
   EXPO_PUBLIC_GOOGLE_BOOKS_API_KEY=tu_api_key_aqui
   ```
3. Reemplaza `tu_api_key_aqui` con tu API key real

### Paso 5: Reiniciar la aplicación

1. Detén la aplicación (Ctrl+C)
2. Ejecuta `npm start` nuevamente

## Configuración de seguridad (Opcional)

Para mayor seguridad, puedes restringir tu API key:

1. En Google Cloud Console, ve a "APIs y servicios" > "Credenciales"
2. Haz clic en tu API key
3. En "Restricciones de aplicación", selecciona "Solo aplicaciones web"
4. Agrega los dominios donde se ejecutará tu aplicación

## Uso sin API Key

Si no quieres configurar una API key, la aplicación funcionará con las siguientes limitaciones:

- Máximo 1000 requests por día
- Posibles delays en las respuestas
- Algunas funcionalidades pueden estar limitadas

## Solución de problemas

### Error 400 - Bad Request
- Verifica que la API key sea correcta
- Asegúrate de que la Google Books API esté habilitada
- Revisa que no haya espacios extra en la API key

### Error 403 - Forbidden
- Verifica que la API key tenga permisos para Google Books API
- Revisa las restricciones de la API key

### Error 429 - Too Many Requests
- Has excedido la cuota de requests
- Espera un tiempo antes de hacer más requests
- Considera obtener una API key para mayor cuota

## Enlaces útiles

- [Google Books API Documentation](https://developers.google.com/books/docs/v1/using)
- [Google Cloud Console](https://console.cloud.google.com/)
- [API Key Best Practices](https://developers.google.com/maps/api-key-best-practices)
