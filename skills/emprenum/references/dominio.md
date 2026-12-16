# Dominio de Emprenum

## Módulos y permisos
| Módulo | Qué cubre | Niveles |
|---|---|---|
| negocio | datos del negocio, objetivo de ganancia, monedas, unidades, tipos de gasto | ver, editar, todo |
| catalogo | productos, categorías, precio, costo, stock, margen, imágenes | ver, editar, todo |
| ventas | ventas, cobros, clientes | ver, editar, todo |
| gastos | gastos y compras, agenda de pagos, proveedores | ver, editar, todo |
| cuentas | cuentas, formas de pago/cobro, instrumentos, movimientos | ver, editar, todo |
| estadisticas | evolución y resultados | ver |

"Todo" incluye borrar. Si el usuario es de solo lectura en el negocio, la conexión solo puede ver,
aunque la clave diga más.

## Catálogo
- **Margen** = (precio − costo) / precio. **Markup** = (precio − costo) / costo. Emprenum trabaja
  con margen: un margen de 40 % sobre un costo de 60 da un precio de 100.
- Precio, costo, stock y margen tienen **historial** con fecha (point-in-time):
  `product_snapshot` muestra cómo estaba un producto en una fecha.
- `products_price_review` lista los productos con margen **por debajo** del objetivo y sugiere
  precio. Aplicar = `product_price_set`.
- Archivar (`product_archive`) saca el producto de los listados sin perder historia; preferilo a
  borrar.

## Ventas
- Una venta tiene ítems, cliente opcional, forma de cobro y plazo. Se puede cobrar en partes
  (`sale_collection_add`); lo pendiente aparece en `sales_receivables`.
- `sales_summary` da totales de un período.

## Gastos y agenda de pagos
- Un gasto puede ser único o **recurrente**. El recurrente es una plantilla: cada mes genera un
  vencimiento en la agenda.
- Resolver un mes: `agenda_resolve` (pagado), `agenda_skip` (no se paga ese mes),
  `agenda_reschedule` (otra fecha). `agenda_delete_recurring` corta la plantilla desde un mes.
- `expenses_duplicate_check` antes de cargar evita duplicados.
- Las compras de mercadería actualizan el costo de los productos.

## Cuentas
- Caja, banco, billetera. Los movimientos salen de ventas, cobros, gastos y movimientos manuales
  (`manual_movement_save`), que también sirven para transferir entre cuentas.
- `movement_review` marca un movimiento como conciliado.

## Estadísticas
- Todas reciben un período `from`/`to` (ISO). `stats_results` compara la ganancia con el objetivo
  del mes (`business_get_profit_target`).
