# Sesión y autorización

POST auth/login recibe username y password. Se valida un access_token opaco generado con 32 bytes aleatorios en base64url sin relleno, token_type bearer y duración entera positiva. GET auth/me verifica el permiso en el servidor. Solo después se transforma subject en nombre y expires_at en milisegundos, limitado también por expires_in. La vista emplea ledger-admin y ledger:manage. Toda petición requiere autorización en FastAPI.

El token se mantiene en memoria. No hay restauración tras recarga, renovación ni valores predeterminados. POST auth/logout sale con el Bearer antes de limpiar el estado y cancelar las operaciones privadas. Un 204 confirma la revocación. Si falla, la aplicación advierte que la sesión remota podría seguir activa hasta vencer. Un 401 durante una sesión activa limpia los datos. Un 403 conserva la sesión y comunica la denegación.

La configuración admite un solo idioma en el perfil del producto. El login usa autocompletado del navegador y permite mostrar la contraseña. La aplicación no guarda contraseñas. Evita gestores de contraseñas compartidos.
