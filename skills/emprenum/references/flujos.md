# Recetas

## Resumen del negocio
1. `stats_results` del mes actual y el anterior.
2. `stats_sales_evolution` y `stats_expenses_evolution` de los últimos 6 meses.
3. Si hay permiso: `sales_receivables` (a cobrar) y `agenda_overdue` (vencidos).
4. Respondé con 4-6 números clave y 3 alertas o sugerencias. No modifiques nada.

## Cierre mensual (mes M)
1. `stats_results` de M y `business_get_profit_target` de M: ganancia vs. objetivo.
2. `sales_receivables`: ventas de M sin cobrar.
3. `agenda_get` / `agenda_overdue`: pagos de M sin resolver; preguntá cuáles se pagaron.
4. `movements_search` de M: movimientos sin revisar.
5. Ofrecé `sales_export` y `expenses_export` de M.

## Revisar márgenes
1. `products_price_review`.
2. Tabla: producto, costo, precio, margen actual, margen objetivo, precio sugerido.
3. Si el usuario elige aplicar: `product_price_set` por producto, y reportá el resultado.

## Subir precios por inflación (X %)
1. `products_search` paginando hasta el final (filtrá por categoría si lo pide).
2. Calculá el precio nuevo, redondeado a un valor prolijo, y el margen resultante.
3. Mostrá la tabla y **esperá confirmación**.
4. Aplicá con `product_price_set` de a uno.

## Cargar una venta
1. Identificá productos (`products_search`) y cliente (`customers_search`; si no existe, proponé
   `customer_create`).
2. Mostrá el resumen (ítems, cantidades, precios, total, forma de cobro).
3. `sale_create`. Si se cobró en el momento, `sale_collection_add`.

## Pagos de la semana
1. `agenda_overdue` + `agenda_get` (próximos 7 días).
2. Tabla con vencimiento, proveedor, monto y cuenta.
3. Lo que el usuario confirme como pagado: `agenda_resolve`.

## Cargar un gasto
1. `providers_search` (o `provider_create`) y `cost_types_search` para el tipo.
2. `expenses_duplicate_check`; si hay uno parecido, preguntá.
3. `expense_create` (único o recurrente).

## Conciliar movimientos
1. `movements_search` del período y cuenta.
2. Compará con lo que el usuario te pase (extracto) y marcá con `movement_review` lo que coincide.
3. Listá lo que no cierra.
