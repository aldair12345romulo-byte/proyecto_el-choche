# El Choche · prototipo (todo en una sola web)

Abre `index.html`. Arriba a la derecha hay una **burbuja de perfil** que pregunta quién eres:
- **Soy cliente** → carta, carrito, seguimiento, historial y asistente virtual (💬).
- **Soy parte de El Choche** → pide correo y contraseña y abre el panel de administración.

## Acceso de administrador (cuenta inicial)
- Correo: `admin@elchoche.com`
- Contraseña: `Choche2026!`

Cámbiala en **Cuenta → Cambiar contraseña**; ahí también puedes agregar o eliminar administradores.
Tras 5 intentos fallidos el acceso se bloquea 30 segundos. La sesión dura mientras la pestaña esté abierta.

## Archivos
- `index.html` la web · `styles.css` estilos
- `core.js` datos compartidos · `cliente.js` carta, carrito, seguimiento y asistente virtual
- `admin.js` login, reportes, caja, inventario, cocina y cuenta · `app.js` burbuja de perfil y dibujado

## Asistente virtual
Está en `cliente.js` (lista `R`). Para que dé horario, dirección y teléfono, llena el objeto `INFO`.

## Importante
Es un prototipo sin servidor: cuentas y pedidos viven en el navegador (localStorage). Las contraseñas se guardan
con hash y sal, pero como todo el código está en la misma página, quien sepa de navegadores podría saltarse el
login. Para producción, la validación debe hacerla un servidor.
