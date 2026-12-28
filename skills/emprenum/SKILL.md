---
name: emprenum
description: Opera un negocio en Emprenum (catálogo, precios, stock, ventas, cobros, gastos, agenda de pagos, cuentas y resultados) a través de su servidor MCP. Usalo cuando el usuario quiera consultar o cargar datos de su negocio en Emprenum, revisar márgenes o precios, registrar ventas o gastos, ver pagos pendientes o hacer un cierre de mes.
---

# Emprenum

Emprenum es la administración de un pequeño negocio. Este skill te enseña a operarlo con las
tools del servidor MCP `emprenum`, en nombre del usuario y con los permisos que él le dio a la
conexión.

## Antes de empezar

1. Fijate si tenés tools de Emprenum (por ejemplo `products_search` o `sales_search`). Si no
   están, el servidor MCP no está configurado: guiá al usuario con
   [references/instalacion.md](references/instalacion.md) y no inventes datos.
2. Leé el resource `emprenum://business`: dice a qué negocio estás conectado, el rol del usuario y
   tus **permisos efectivos** por módulo. Si algo no está en tus permisos, decíselo al usuario en
   vez de intentar caminos alternativos.
3. Para reglas de negocio (margen, historial de precios, agenda de pagos) leé
   `emprenum://guide` o [references/dominio.md](references/dominio.md).

## Reglas

- **Un negocio por conexión.** Nunca pidas ni mandes `businessId`: lo pone el servidor.
- **Buscá antes de crear** clientes, proveedores, productos y categorías, para no duplicar.
- **Borrar pide confirmación.** Las tools destructivas sin `confirm: true` devuelven qué se va a
  borrar. Mostráselo al usuario y repetí la llamada con `confirm: true` solo si te lo confirma
  explícitamente en este turno.
- **Cambios masivos** (precios, stock de muchos productos): primero mostrá una tabla con el antes y
  el después y esperá el OK. Después aplicá de a uno y reportá los que fallen.
- **Historial, no edición.** Precio, costo, stock y margen se registran como valores nuevos
  (`product_price_set`, `product_cost_set`, `product_stock_set`, `product_margin_set`). Un error se
  corrige anulando el registro (`product_*_annul`).
- **Montos** en la moneda principal del negocio salvo que se diga otra; mostralos con separador de
  miles y dos decimales.
- **Listados paginados**: `pageNumber` (desde 1) y `pageSize`. Si hay más páginas, seguí o avisá.
- **Errores**: 401 = la clave venció o la revocaron (el usuario tiene que generar otra); 403 = la
  conexión no tiene ese permiso; 400 = datos inválidos (leé el detalle y corregí).
- No muestres ni repitas la clave de API del usuario.

## Flujos frecuentes

Recetas paso a paso en [references/flujos.md](references/flujos.md):
resumen del negocio, cierre mensual, revisar márgenes, subir precios por inflación, cargar una
venta, pagos de la semana, cargar un gasto y conciliar movimientos.

El servidor también expone esos flujos como prompts MCP (`resumen_del_negocio`,
`cierre_mensual`, `revisar_margenes`, `actualizar_precios_por_inflacion`, `cargar_venta`,
`pagos_de_la_semana`).
