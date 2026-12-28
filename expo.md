# Limpiar y regenerar

npx expo prebuild --clean --platform android

# 1. Build en la nube (solo necesitas hacerlo una vez, o cuando cambias código nativo)

eas build --profile development --platform android

# 2. Instalar la APK que te manda EAS en el celular

# 3. Correr Metro en tu PC

npx expo start

# 4. En la app del celular, ingresar tu IP local

# Ejemplo: 192.168.1.X:8081

npx expo run:android --no-bundler --binary android/app/build/outputs/apk/debug/app-debug.apk
npm run local-android-staging

# APK de prueba en la nube de Expo (perfil "preview")

Funciona sola, sin Metro ni el computador, y usa staging.

# Solo la primera vez: iniciar sesión y subir el token de Sentry, que está en .env.local

eas login
eas env:push preview --path .env.local

# 1. Opcional: revisar lo mismo que revisa EAS antes de compilar. Si algo falla ahí, el build se detiene

npm run check

# 2. Crear la APK. Sube lo que hay en esta carpeta, aunque no esté en un commit

eas build --profile preview --platform android

# La primera vez pregunta "Generate a new Android Keystore?": responder que sí

# Al terminar pregunta si la abre en un emulador: responder que no

# 3. En el celular, abrir el link o escanear el QR que muestra EAS. Si tiene la EKORU de desarrollo, desinstalarla antes: su firma es otra

# Para volver a ver el link

eas build:list --platform android --build-profile preview --limit 1
