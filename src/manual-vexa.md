# Manual de utilización de VEXA

**Calendario inteligente familiar: gastos, citas, documentos, salud, vehículos, salario y negocio**

- Dirección de la aplicación: <https://vexa1app.vercel.app/>
- Manual preparado el **20 de diciembre de 2026**, según la versión revisada ese día.
- Está escrito paso a paso y con el texto exacto de los botones principales.

> **Importante:** VEXA guarda normalmente los datos en el propio móvil o navegador. Si se borran los datos del navegador, se cambia de teléfono o se pierde el aparato sin copia de seguridad ni sincronización, los datos pueden perderse. Haz una copia completa de vez en cuando y guárdala fuera del móvil.

---

## Índice

1. [Qué es VEXA y qué puede hacer](#1-qué-es-vexa-y-qué-puede-hacer)
2. [Antes de empezar: instalación, entrada y prueba de 15 días](#2-antes-de-empezar-instalación-entrada-y-prueba-de-15-días)
3. [Cómo moverse por la aplicación](#3-cómo-moverse-por-la-aplicación)
4. [Inicio](#4-inicio)
5. [Crear un gasto, una factura, una cita o un recordatorio](#5-crear-un-gasto-una-factura-una-cita-o-un-recordatorio)
6. [Fotografiar o escanear una factura](#6-fotografiar-o-escanear-una-factura)
7. [Abrir un registro: pagar, completar, adjuntar, avisar o eliminar](#7-abrir-un-registro-pagar-completar-adjuntar-avisar-o-eliminar)
8. [Calendario](#8-calendario)
9. [Registros, búsqueda, filtros e historial](#9-registros-búsqueda-filtros-e-historial)
10. [Informes y PDF](#10-informes-y-pdf)
11. [Salario](#11-salario)
12. [Autónomo / negocio](#12-autónomo--negocio)
13. [Foto del recibo en gastos fijos y cuotas](#13-foto-del-recibo-en-gastos-fijos-y-cuotas)
14. [Registro completo del salario](#14-registro-completo-del-salario)
15. [Ajustes: personas, mascotas y ficha de salud](#15-ajustes-personas-mascotas-y-ficha-de-salud)
16. [Ajustes: vehículos](#16-ajustes-vehículos)
17. [SOS y ficha de emergencia](#17-sos-y-ficha-de-emergencia)
18. [Copia de seguridad completa](#18-copia-de-seguridad-completa)
19. [Sincronización en la nube](#19-sincronización-en-la-nube)
20. [Privacidad y seguridad](#20-privacidad-y-seguridad)
21. [Ejemplos completos](#21-ejemplos-completos)
22. [Problemas frecuentes](#22-problemas-frecuentes)
23. [Limitaciones de la versión actual](#23-limitaciones-de-la-versión-actual)
24. [Índice rápido de botones](#24-índice-rápido-de-botones)
25. [Glosario sencillo](#25-glosario-sencillo)

---

## 1. Qué es VEXA y qué puede hacer

VEXA reúne en un solo sitio:

- **Gastos y vencimientos:** facturas, seguros, ITV, cuotas y otros pagos.
- **Citas y recordatorios:** médico, colegio, veterinario, trámites, revisiones, etc.
- **Documentos:** fotos y PDF adjuntos a un registro.
- **Escáner de facturas:** intenta leer concepto, importe, fecha, categoría, taller y kilómetros de una foto.
- **Calendario:** vista por mes y resumen de gasto por año.
- **Historial:** gastos pagados y citas realizadas o pasadas.
- **Salud familiar:** ficha de emergencia, alergias, medicación, fotos de cajas o recetas e informe imprimible.
- **Mascotas:** microchip, alergias, patologías, medicación y contacto veterinario.
- **Vehículos:** matrícula, combustible, kilometraje, intervenciones de taller, próxima revisión y libro de mantenimiento.
- **Salario:** salario mensual menos gastos fijos, cuotas y reservas, para saber cuánto queda para gastar.
- **Autónomo / negocio:** eventos, ventas y facturas previstas por fecha, gastos asociados y estimación por mes y año.
- **Fotos de recibos:** asociadas a cada gasto fijo o compra a cuotas.
- **Copia completa:** un archivo con datos y documentos.
- **Sincronización opcional:** copia en un proyecto propio de Supabase para pasarla a otro dispositivo.
- **Uso sin conexión:** una vez cargada o instalada, puede trabajar con los datos locales. La sincronización y la primera descarga del idioma del escáner sí necesitan internet.

### Qué no hace todavía

- No envía avisos automáticos por sí sola cuando la aplicación está cerrada. Para que el móvil avise hay que descargar el archivo de calendario `.ics` de cada registro y abrirlo/guardarlo en el calendario del teléfono.
- No paga facturas ni se conecta con el banco.
- La pantalla inicial de acceso es, en la versión revisada, una **demostración**: no comprueba de verdad el correo, la passkey ni el código de dos pasos.
- El pago no se hace dentro de la app: VEXA Pro cuesta **14,99 € de por vida**, pago único sin suscripción, y se pide con el botón **«✉️ Quiero comprar VEXA Pro»** de Ajustes. Tras confirmar el pago recibes tu clave personal por correo y la activas en la app (ver 2.6).
- Las filas **«Passkey»**, **«Verificación en 2 pasos»**, **«Bloqueo con huella»** y **«Dispositivos y sesiones»** de Ajustes tampoco activan todavía esas funciones, aunque las tres primeras pongan «Activada» o «Activado».

---

## 2. Antes de empezar: instalación, entrada y prueba de 15 días

### 2.1 Abrir VEXA

1. Abre el navegador del móvil u ordenador.
2. Escribe esta dirección:

   `https://vexa1app.vercel.app/`

3. Espera a que cargue la pantalla **«Vexa»**.

También puedes guardar la dirección en favoritos para no escribirla cada vez.

### 2.2 Instalarla en el móvil

Instalarla pone un icono en la pantalla de inicio y facilita abrirla como una aplicación.

#### Android con Chrome

Si VEXA muestra **«Instalar Vexa en el móvil»**:

1. Toca **«Instalar Vexa en el móvil»**.
2. Acepta la instalación cuando el móvil lo pregunte.
3. Busca después el icono **Vexa** en la pantalla de inicio.

Si muestra **«Cómo instalar la app»**:

1. Toca **«Cómo instalar la app»** para ver la ayuda.
2. Abre el menú **⋮** de Chrome, arriba a la derecha.
3. Toca **«Instalar aplicación»** o **«Añadir a pantalla de inicio»**.
4. Confirma.

#### iPhone o iPad con Safari

1. Abre VEXA en Safari.
2. Si aparece **«Instalar en iPhone / iPad»**, tócalo para ver la guía.
3. Pulsa **Compartir** en la barra de Safari.
4. Desliza hacia abajo.
5. Toca **«Añadir a pantalla de inicio»**.
6. Confirma.

Si ya está instalada, el botón de instalación puede no aparecer.

### 2.3 Primera entrada

La primera pantalla dice **«Vexa»** y **«Accede de forma segura»**. Verás:

- **«Correo electrónico»**
- **«Entrar con passkey»**
- **«Código de verificación (2 pasos)»**
- Una casilla: **«Confirmo que soy mayor de 18 años y acepto los términos de uso.»**

Para entrar en la versión actual:

1. Marca la casilla **«Confirmo que soy mayor de 18 años y acepto los términos de uso.»**
2. Toca **«Entrar con passkey»**.

Si no marcas la casilla, aparecerá: **«Confirma que eres mayor de 18 años para continuar.»**

> En la versión revisada, el correo y el código no se comprueban ni crean una cuenta real. No uses esa pantalla como protección de tus datos. La cuenta que sí puede ser real es la de sincronización de Ajustes, si se configura Supabase.

Una vez dentro, VEXA recuerda en ese navegador/dispositivo que ya entraste. Si se borran los datos del navegador o se restaura/borra todo, puede volver a pedir esta pantalla.

### 2.4 Datos de ejemplo de la primera vez

La primera vez pueden aparecer registros de ejemplo, por ejemplo cuota del gimnasio, consulta médica, veterinario, factura de la luz, ITV, vacuna de la mascota, cita con el médico, reunión del colegio y seguros.

Sirven para ver cómo funciona la aplicación. Puedes:

- Tocarlos para abrirlos.
- Marcarlos como pagados o realizados.
- Eliminarlos uno a uno desde su ficha con **«Eliminar registro»**.

No borres todo desde Ajustes solo para quitar los ejemplos si ya has metido datos tuyos.

### 2.5 Prueba gratuita de 15 días

En **Inicio** y **Ajustes** se indica cuántos días de prueba quedan.

Durante la prueba se puede usar la cámara, escanear y adjuntar nuevas facturas o documentos a registros.

Cuando la prueba termina:

- En Inicio aparece **«Prueba gratuita de 15 días finalizada · Cámara y nuevas facturas cerradas»**.
- En Nuevo registro aparece **«Período de prueba de 15 días finalizado»**.
- La cámara, el escáner y la subida de nuevas facturas/documentos a registros quedan cerrados.
- Se pueden seguir consultando y descargando los documentos ya guardados.
- Se pueden crear citas o recordatorios sin documentos adjuntos.
- No se pueden crear nuevos gastos/facturas desde Nuevo registro.
- Para seguir sin límite, compra **VEXA Pro** (ver abajo) y activa tu clave.

### 2.6 Comprar VEXA Pro y activar tu clave

**VEXA Pro cuesta 14,99 € de por vida**: pago único, sin suscripción. Tu clave es personal y sirve para **un solo dispositivo**.

Para comprarla:

1. Toca **«Ajustes»** en la barra inferior.
2. En **«Comprar VEXA Pro — 14,99 € de por vida»**, toca el botón grande **«✉️ Quiero comprar VEXA Pro»**. Se abrirá un correo ya escrito.
3. Pon tu nombre y el correo donde quieres recibir la clave, y envíalo.
4. Te confirmaremos cómo pagar. Tras confirmar el pago, recibirás tu clave por correo con los pasos de activación.

La clave es larga y empieza por **VEXA-**. Puedes activarla durante la prueba o cuando termine:

1. Toca **«Ajustes»** en la barra inferior.
2. En **«🔑 Activar VEXA Pro»**, pega la clave entera en el cuadro grande **«Tu clave de activación»**.
3. Con internet activado, toca el botón grande **«🔑 Activar con mi clave»**.
4. Si la clave es válida, verás **«✅ VEXA Pro activado»** y la cámara, el escáner y las nuevas facturas quedan abiertos sin límite de días.

Si la misma clave se pega en otro móvil, VEXA avisará de que ya está activada en otro dispositivo.

Guarda tu clave en un sitio seguro. La activación no viaja en la copia de seguridad. Si cambias de móvil, en el móvil viejo entra en **Ajustes** y toca **«Liberar esta clave de este móvil»**; después actívala en el nuevo. Si ya no tienes el móvil viejo, pide a quien te entregó la clave que te la libere.

Después de activarla, VEXA comprueba la clave de vez en cuando. Sin internet, la activación sigue funcionando durante 30 días desde la última comprobación; pasado ese tiempo, hay que conectarse una vez para confirmarla.

Si la clave no vale, comprueba que la has pegado entera, sin que falte ningún trozo.

En la versión revisada, la foto de recibo de la pestaña **Salario** y la foto de caja/receta de la ficha de salud no están bloqueadas por el fin de la prueba. Esto describe el comportamiento actual, no una promesa para versiones futuras.

### 2.7 Sin conexión

Si no hay internet, puede aparecer arriba el aviso:

**«Sin conexión · Datos locales activos»**

Puedes seguir viendo y modificando los datos guardados en el dispositivo. La sincronización automática esperará a que haya conexión y a que se produzca otro cambio; también puedes subir la copia a mano desde Ajustes cuando vuelva internet.

---

## 3. Cómo moverse por la aplicación

### 3.1 Barra inferior

Abajo del todo hay seis botones. Son las seis pestañas principales:

| Botón | Para qué sirve |
|---|---|
| **Inicio** | Resumen pendiente, próximos vencimientos, SOS y botón redondo **+** |
| **Calendario** | Ver registros por mes o gasto total por año |
| **Registros** | Buscar, filtrar, ver pendientes e historial, informes y PDF |
| **Salario** | Salario o autónomo, gastos fijos, cuotas, reservas, recibos y registro completo |
| **Ajustes** | Personas, salud, vehículos, copia, sincronización y borrado |
| **📖 Manual** | Esta ayuda completa, navegable por secciones |

La pestaña elegida se ve en azul.

### 3.2 Botón redondo **+**

En **Inicio**, encima de la barra inferior y a la derecha, hay un botón redondo azul con **+**. Sirve para crear un registro nuevo.

En **Registros**, al final de la pantalla, está el botón ancho **«+ Nuevo registro»**.

### 3.3 Tocar una tarjeta

Muchos registros aparecen como tarjetas blancas. Al tocar una tarjeta se abre su ficha completa.

### 3.4 Volver atrás

- En un registro nuevo: **«← Cancelar»**, arriba a la izquierda.
- En la ficha de un registro: **«← Volver»**, arriba a la izquierda.
- En el historial: **«← Volver a Registros»**.
- En el registro completo del salario: **«‹ Volver a Salario»**, al final.
- En ventanas como SOS, documentos e informes: la **✕** de arriba a la derecha.

### 3.5 Guardado automático

- En **Salario/Autónomo** y en las fichas de **Ajustes**, los cambios se guardan solos al escribir o elegir. No hay botón Guardar en esas pantallas.
- En **Nuevo registro**, hay que tocar **«Guardar»** al final.
- En la ficha de un registro, cambiar persona, vehículo, documentos o estado se guarda al hacerlo.

### 3.6 Pestaña Manual

Toca **«📖 Manual»** en la barra inferior para abrir esta ayuda dentro de VEXA. Arriba puedes elegir una sección en **«Ir a una sección»** y tocar **«Ir»**, o usar el índice del principio. También puedes imprimirla o guardarla con **«🖨️ Imprimir / Guardar PDF»** y volver arriba con **«↑ Volver al índice»**.

### 3.7 Botones rojos y borrado

Los botones rojos suelen quitar o eliminar.

Atención:

- Eliminar un registro y quitar un documento de su ficha piden confirmación.
- Restaurar una copia, bajar la copia de la nube y eliminar todos los datos piden confirmación.
- En **Salario**, **«🗑️ Quitar este gasto»**, **«🗑️ Quitar esta cuota»**, **«🗑️ Quitar esta reserva»**, **«🗑️ Quitar este ingreso»** y **«🗑️ Quitar foto del recibo»** actúan directamente, sin preguntar otra vez.
- En Ajustes, **«Quitar»** una persona o un vehículo también actúa directamente.

---

## 4. Inicio

Toca **«Inicio»** en la barra inferior.

### 4.1 Lo que se ve

Arriba:

- **«Vexa»**
- Los días de prueba que quedan, el aviso de prueba finalizada o **«✅ VEXA Pro activado»**.
- Botón rojo **«SOS»**, arriba a la derecha.

Debajo:

- Tarjeta azul **«Pendiente hasta fin de año»** con una cantidad en euros.
- Si se puede instalar, **«Instalar Vexa en el móvil»**, **«Instalar en iPhone / iPad»** o **«Cómo instalar la app»**.
- Título **«Próximos vencimientos»**.
- Hasta cuatro registros pendientes, ordenados por fecha.
- Botón redondo **+** abajo a la derecha.

Si no hay pendientes, dice **«No tienes nada pendiente.»**

### 4.2 Qué suma la tarjeta azul

Suma los gastos pendientes. Las citas no suman dinero. Aunque el título dice «hasta fin de año», en la versión revisada la suma incluye todos los gastos pendientes guardados, también si su fecha es de otro año.

Un gasto deja de estar pendiente al marcarlo **«Marcar como pagado»**. Una cita deja de aparecer como pendiente cuando pasa su fecha, salvo que se vuelva a marcar manualmente como pendiente.

### 4.3 Abrir un vencimiento

1. Toca su tarjeta.
2. Se abre la ficha.
3. Para volver, toca **«← Volver»**.

### 4.4 Crear algo nuevo desde Inicio

1. Toca el botón redondo **+**.
2. Sigue el apartado 5 de este manual.

---

## 5. Crear un gasto, una factura, una cita o un recordatorio

Puedes empezar de dos maneras:

- **Inicio → botón redondo +**
- **Registros → «+ Nuevo registro»** al final

Se abre **«Nuevo registro»**.

### 5.1 Elegir el tipo

Arriba hay dos botones:

- **«Gasto / Factura»**: para dinero que hay que pagar o ya se ha pagado.
- **«Cita / Recordatorio»**: para médico, colegio, veterinario, ITV como aviso, revisión, etc. No suma en los totales de gasto.

Toca el que corresponda antes de rellenar.

Para salir sin guardar, toca **«← Cancelar»**.

### 5.2 Campos de un gasto o factura

#### Concepto

Escribe qué es. Ejemplos:

- Factura de la luz
- Seguro del coche
- Cambio de aceite y filtros
- Cuota del gimnasio

El concepto es obligatorio.

#### Categoría

Toca la lista y elige una:

- Vehículos
- Hogar
- Seguros
- Ocio
- Salud
- Colegio
- Mascotas

También pueden aparecer categorías creadas por ti.

Para crear una categoría nueva:

1. En **«Categoría»**, elige **«➕ Nueva categoría…»**.
2. Escribe el nombre en **«Nombre de la nueva categoría»**.
3. Toca **«Añadir»**.

#### Importe (€)

Escribe la cantidad. Se puede usar coma decimal, por ejemplo `62,50`.

El importe debe ser válido y no negativo. Para un gasto de 0 €, escribe `0`.

#### Fecha(s) de vencimiento

Se elige en el mini calendario:

1. Usa **‹** para ir al mes anterior.
2. Usa **›** para ir al mes siguiente.
3. Toca un día para marcarlo.
4. Toca el mismo día otra vez para desmarcarlo.
5. Puedes marcar varios días, por ejemplo un fin de semana o unas vacaciones.

Debajo se indica «1 día seleccionado» o cuántos días hay seleccionados.

Debe quedar al menos una fecha.

#### Repetición

Elige:

- **«No se repite»**: solo las fechas marcadas.
- **«Mensual»**: crea también las repeticiones de los 11 meses siguientes. En total, 12 veces el conjunto de días elegido.
- **«Anual»**: crea también el mismo conjunto un año después.

Cuidado: si marcas varios días y además eliges repetición mensual, se crearán muchos registros. Los documentos adjuntos quedan solo en el primer registro creado.

#### Asignar a persona

Elige a quién corresponde:

- Toda la familia
- Yo
- Mascota
- Personas añadidas por ti

Para escribir un nombre nuevo:

1. Elige **«➕ Escribir nombre…»**.
2. Escribe el nombre.
3. Toca **«Añadir»**.

Esa persona quedará disponible en otras pantallas.

#### Vehículo, taller y mantenimiento

Estos campos aparecen cuando la categoría es de vehículos o su nombre contiene palabras como vehículo, coche, moto, taller o ITV.

Primero elige en **«Vehículo (coche o moto)»**:

- **«Sin vehículo específico»**, si no quieres asignarlo.
- Un vehículo ya dado de alta.
- **«➕ Añadir coche o moto…»**, para escribir uno nuevo y tocar **«Añadir»**.

Si eliges o creas un vehículo, aparece la caja **«Taller y mantenimiento»** con:

- **«Kilómetros en la intervención»**
- **«Tipo de intervención»**: cambio de aceite, filtros, neumáticos, correa, frenos, batería, chapa y pintura, bujías/calentadores, líquidos, revisión general/Pre-ITV, ITV, seguro del vehículo u otra avería.
- **«Taller / Proveedor (opcional)»**
- **«Próxima revisión recomendada (opcional)»**
  - **«Fecha límite»**
  - **«Kilómetros objetivo»**

Si pones una **fecha límite** de próxima revisión, al guardar se crea además un recordatorio automático para esa fecha a las 09:00. Aparecerá en próximos vencimientos y en el calendario.

Si los kilómetros de la intervención son mayores que los guardados en la ficha del vehículo, VEXA actualiza el kilometraje del vehículo.

### 5.3 Campos de una cita o recordatorio

Toca primero **«Cita / Recordatorio»**.

#### Concepto

Ejemplos:

- Cita con el médico
- Vacuna de la mascota
- Reunión del colegio
- ITV del coche

#### Categoría

Para citas, las categorías iniciales son:

- Salud
- Vehículos
- Colegio
- Mascotas
- Trámites

También se puede crear una categoría con **«➕ Nueva categoría…»**.

#### Etiqueta de salud (opcional)

Elige una si corresponde:

- General / Sin etiqueta
- Vacuna
- Desparasitación
- Revisión médica
- Analítica
- Toma de medicación

#### Observaciones rápidas

Campo opcional para peso, tensión, temperatura o síntomas. Ejemplo:

`Peso 68 kg, Tensión 12/8, Temp 36,6 ºC`

#### Fecha(s), hora y lugar

1. Marca uno o varios días en el mini calendario.
2. En **«Hora»**, pon la hora de la cita.
3. En **«Lugar o nota (opcional)»**, escribe el centro, dirección o cualquier nota.

#### Repetición, persona y vehículo

Funcionan igual que en un gasto:

- **«Repetición»**: No se repite, Mensual o Anual.
- **«Asignar a persona»**.
- Si la categoría es de vehículo, **«Vehículo (coche o moto)»** y la caja de taller/mantenimiento.

Las citas no tienen campo de importe y no suman en los totales económicos.

### 5.4 Adjuntar foto o PDF antes de guardar

En Nuevo registro verás dos botones:

- Para gasto: **«Escanear factura con cámara»**
- Para cita: **«Adjuntar foto de informe o receta»**
- Para ambos: **«Elegir foto de galería o PDF»**

Puedes adjuntar más de un documento repitiendo la operación antes de guardar.

Cada adjunto aparece con **📷** si es foto o **📄** si es PDF y un botón **«Quitar»** para retirarlo antes de guardar.

### 5.5 Guardar

1. Revisa concepto, fecha e importe u hora.
2. Toca **«Guardar»** al final.
3. Aparece la ventana **«Registro guardado»**.

Si falta algo, VEXA muestra un aviso, por ejemplo:

- «Escribe un concepto.»
- «Escribe un importe válido.»
- «Elige al menos una fecha en el calendario.»
- «Termina de añadir la nueva categoría o elige otra.»
- «Escribe el nombre de la persona o elige una de la lista.»

### 5.6 Ventana «Registro guardado» y alarma del móvil

Después de guardar, la ventana muestra el registro principal y, si se crearon repeticiones o un recordatorio distinto, también puede mostrar el último.

Debajo de cada uno hay un botón parecido a:

**«Activar alarma en mi móvil con fecha 20/12/2026 y hora 09:00»**

Para una cita se usa su hora. Para un gasto sin hora se usa las 09:00.

Si quieres que el teléfono avise:

1. Toca **«Activar alarma en mi móvil con fecha…»**.
2. Se descarga un archivo `.ics`.
3. Abre ese archivo descargado.
4. Guárdalo o añádelo en el calendario del móvil cuando el teléfono lo pregunte.
5. Vuelve a VEXA y toca **«Continuar»**.

El evento del calendario dura 30 minutos y lleva dos avisos:

- 1 día antes.
- 1 hora antes.

Si no abres y guardas el `.ics`, VEXA no enviará la alarma con la aplicación cerrada.

Para cerrar la ventana sin activar alarma, toca **«Continuar»** o la **✕**.

---

## 6. Fotografiar o escanear una factura

### 6.1 Con la cámara

En **Nuevo registro → «Gasto / Factura»**:

1. Toca **«Escanear factura con cámara»**.
2. Si el móvil pide permiso para usar la cámara, acéptalo.
3. Encuadra la factura dentro del marco. La pantalla dice **«Encuadra el documento o factura»**.
4. Toca el botón redondo azul con la cámara, abajo en el centro.
5. Revisa la foto.
6. Si está borrosa o cortada, toca **«Repetir»**.
7. Si está bien, toca **«Usar foto»**.

Otros botones de la cámara:

- **✕** arriba a la izquierda: cerrar sin hacer foto.
- Icono de flechas arriba a la derecha: cambiar entre cámara trasera y frontal.
- **«Usar cámara nativa del móvil»**: abre la cámara normal del teléfono.
- Si la cámara interna falla, puede aparecer **«Abrir cámara del dispositivo»**.

Consejos:

- Pon la factura plana.
- Busca buena luz, sin reflejos.
- Que se vean el total y la fecha.
- Evita sombras de la mano.
- Acerca el móvil hasta que el texto se lea, sin cortar los bordes.

### 6.2 Desde la galería o un PDF

1. Toca **«Elegir foto de galería o PDF»**.
2. Elige la foto o el PDF.
3. Espera a que aparezca como adjunto.

### 6.3 Qué lee automáticamente

Si es una foto de gasto, VEXA intenta leer el texto en el propio navegador/móvil. Mientras trabaja muestra:

**«Escaneando texto de la factura…»** y un porcentaje.

Puede rellenar, si lo reconoce:

- Concepto.
- Importe.
- Fecha.
- Categoría.
- Taller.
- Kilómetros.

Al terminar dice: **«Factura escaneada. Revisa los datos antes de guardar.»**

Revisa siempre los datos. El escáner puede confundir números, fechas o el total con otra cantidad.

La primera vez puede necesitar internet para descargar el idioma de lectura. Si no puede leerla, la foto queda adjunta y puedes escribir los datos a mano.

### 6.4 Qué no lee automáticamente

- Los PDF se adjuntan, pero no se leen automáticamente. Aparece el aviso de que hay que escribir los datos a mano.
- En una cita, la foto de informe o receta se adjunta, pero no se usa para rellenar la cita.
- La foto del recibo de Salario tampoco rellena importes; solo queda guardada asociada al gasto fijo o cuota.

---

## 7. Abrir un registro: pagar, completar, adjuntar, avisar o eliminar

Toca cualquier tarjeta en Inicio, Calendario, Registros o Historial.

Arriba a la izquierda está **«← Volver»**. Debajo se ve el concepto y una etiqueta:

- **«Pendiente»** o **«Pagado»** para gastos.
- **«Cita»** o **«Realizada»** para citas.

La ficha muestra, según el caso:

- Categoría.
- Tipo de salud.
- Intervención.
- Kilómetros.
- Taller / Proveedor.
- Próxima revisión.
- Fecha o fechas.
- Hora o importe.
- Observaciones.
- Lugar o nota.
- Asignado a.
- Coche o moto.
- Documentos.

### 7.1 Cambiar la persona asignada

1. En **«Asignado a»**, toca **«Cambiar»**.
2. Elige otra persona de la lista.
3. O elige **«➕ Escribir nombre…»**, escribe el nombre y toca **«Guardar»**.
4. Para cerrar sin cambiar, toca **«Cerrar»**.

### 7.2 Cambiar o añadir vehículo

1. En **«Coche o moto»**, toca **«Cambiar»** o **«Añadir»**.
2. Elige **«Sin vehículo específico»** o un vehículo.
3. O elige **«➕ Añadir coche o moto…»**, escribe el nombre y toca **«Guardar»**.

### 7.3 Ver documentos

En **«Documentos»**:

- Si no hay ninguno, dice **«Aún no hay documentos adjuntos.»**
- Toca **«Abrir»** o la foto para verla en grande.
- En el visor puedes tocar **«Descargar»** o **«Compartir»**.
- Cierra el visor con la **✕** de arriba a la derecha.

Si el navegador no puede compartir archivos, VEXA avisa y recomienda usar **«Descargar»**.

### 7.4 Añadir otro documento a un registro ya creado

Debajo de Documentos hay dos botones:

- **«Hacer foto»**
- **«Elegir archivo»**

Elige foto o PDF. La foto se reduce para ocupar menos espacio y queda adjunta al registro.

Si la prueba de 15 días terminó y no has activado VEXA Pro, estos botones se sustituyen por un aviso y no se pueden subir documentos nuevos a registros. Los ya guardados se pueden seguir abriendo y descargando. Activa tu clave en **Ajustes → 🔑 Activar VEXA Pro** para reabrirlos.

### 7.5 Quitar un documento

1. Toca **«Quitar»** junto al documento.
2. VEXA pregunta si quieres quitarlo.
3. Toca **«Quitar»** para confirmar o **«Cancelar»** para dejarlo.

### 7.6 Activar alarma en el móvil

En la ficha hay un botón:

**«Activar alarma en mi móvil con fecha… y hora…»**

1. Tócalo.
2. Se descarga un archivo `.ics`.
3. Ábrelo y guárdalo en el calendario del móvil.

El aviso será 1 día antes y 1 hora antes. En gastos, la hora usada es 09:00 si el registro no tiene hora.

### 7.7 Marcar como pagado o realizada

- Gasto pendiente: toca **«Marcar como pagado»**.
- Cita pendiente: toca **«Marcar como realizada»**.

El registro pasa al historial y deja de salir como pendiente.

Una cita cuya fecha ya pasó puede aparecer como realizada automáticamente.

### 7.8 Volver a pendiente

Si te equivocaste:

1. Abre el registro desde el historial o su ficha.
2. Toca **«Volver a marcar como pendiente»**.

En las tarjetas del historial el botón se llama **«Volver a pendiente»**.

### 7.9 Eliminar un registro

1. Abre su ficha.
2. Toca **«Eliminar registro»**.
3. Lee la confirmación: se elimina el registro y sus documentos adjuntos.
4. Toca **«Eliminar»** para borrarlo o **«Cancelar»** para conservarlo.

### 7.10 Qué no se puede editar en la ficha actual

En la versión revisada, desde la ficha no se puede cambiar directamente:

- Concepto.
- Importe.
- Fecha u hora.
- Categoría.
- Nota u observaciones.
- Datos de taller ya guardados.

Sí se puede cambiar persona, vehículo, documentos y estado. Si hay un error importante en concepto, importe o fecha, la forma actual es eliminar el registro y crearlo de nuevo correctamente, volviendo a adjuntar sus documentos si hacen falta.

---

## 8. Calendario

Toca **«Calendario»** en la barra inferior.

Arriba hay dos botones:

- **«Mes»**
- **«Año»**

Y flechas **‹** y **›** para retroceder o avanzar.

### 8.1 Vista Mes

1. Toca **«Mes»**.
2. Usa **‹** y **›** para cambiar de mes.
3. Los días con registros se distinguen visualmente.
4. Toca un día con registros.
5. Debajo aparecen las tarjetas de ese día.
6. Toca una tarjeta para abrir su ficha.

Abajo se muestra:

**«Total previsto en [mes]: … €»**

Ese total suma gastos cuya fecha inicial está en ese mes. Las citas no suman. Incluye gastos pagados y pendientes.

Si un registro dura varios días o tiene días sueltos, puede aparecer en cada día marcado.

### 8.2 Vista Año

1. Toca **«Año»**.
2. Usa **‹** y **›** para cambiar de año.
3. La tarjeta azul muestra **«Gasto total previsto en [año]»**.
4. Debajo indica cuánto está **«Pagado»** y cuánto **«Pendiente»**.
5. Cada mes tiene una barra y su importe.
6. Toca un mes para pasar a su vista mensual.

La leyenda distingue:

- **Pagado**
- **Pendiente**

Las citas no suman en el gasto anual.

---

## 9. Registros, búsqueda, filtros e historial

Toca **«Registros»** en la barra inferior.

Esta pantalla sirve para encontrar cosas y separar pendientes de historial.

### 9.1 Elegir gastos, citas o todo

Arriba hay tres botones:

- **«Todos»**
- **«Gastos»**
- **«Citas»**

### 9.2 Buscar

En el cuadro **«Buscar por concepto, persona, vehículo, taller o salud»** escribe una palabra. Ejemplos:

- luz
- ITV
- médico
- Seat
- vacuna
- nombre de una persona
- nombre del taller

La búsqueda mira concepto, categoría, persona, vehículo, tipo de intervención, taller y etiqueta de salud.

Para quitar la búsqueda, borra el texto del cuadro.

### 9.3 Filtrar por persona o vehículo

Hay dos listas:

- **«Todas las personas»**
- **«Todos los vehículos»**

Toca una lista y elige una persona, mascota o vehículo.

Si eliges una persona, aparece **«Informe de salud (PDF / Imprimir)»**.

Si eliges un vehículo, aparece su tarjeta con:

- Combustible.
- Matrícula.
- Kilómetros actuales.
- Próximo vencimiento.
- Botón **«Libro de mantenimiento (PDF / Imprimir)»**.

### 9.4 Filtrar por categoría

Debajo hay botones pequeños:

**«Todos»**, **«Vehículos»**, **«Hogar»**, **«Seguros»**, **«Ocio»**, **«Salud»**, **«Colegio»**, **«Mascotas»**, **«Trámites»** y las categorías creadas por ti.

Toca una para ver solo esa categoría. Toca **«Todos»** para quitar ese filtro.

### 9.5 Agrupar la lista

Hay cuatro botones:

- **«Categoría»**
- **«Por mes»**
- **«Persona»**
- **«Vehículo»**

Sirven para ordenar visualmente los pendientes por grupos. En gastos, cada grupo muestra su total.

Si agrupas por persona, puede aparecer el botón **«Informe»** junto a una persona. Si agrupas por vehículo, puede aparecer **«Libro»** junto a un vehículo.

### 9.6 Gastos pendientes

En la sección **«Gastos»**:

- **«Pendientes (número)»** muestra los gastos pendientes que cumplen los filtros.
- **«Historial (número)»** abre los gastos ya pagados.
- **«Guardar PDF»** prepara un PDF/impresión de los gastos pendientes filtrados.

Si no hay, dice **«No hay gastos pendientes.»**

### 9.7 Citas pendientes

En la sección **«Citas»**:

- **«Pendientes (número)»** muestra citas pendientes filtradas.
- **«Historial (número)»** abre citas realizadas o pasadas.
- **«Guardar PDF»** prepara un PDF/impresión de las citas pendientes filtradas.

Si no hay, dice **«No hay citas pendientes.»**

### 9.8 Historial de gastos

1. En Registros, sección **«Gastos»**, toca **«Historial (número)»**.
2. Se abre **«Historial de Gastos»**.
3. Verás cuántas facturas pagadas hay.
4. Puedes buscar en **«Buscar en el historial...»**.
5. Puedes filtrar por persona, vehículo y categoría.
6. Puedes ordenar con:
   - **«Cronológico (recientes)»**
   - **«Por categoría»**
7. Toca **«Guardar PDF»** para imprimir o guardar el historial filtrado.
8. Toca **«← Volver a Registros»** para salir.

Cada tarjeta del historial muestra concepto, fecha, persona, vehículo, kilómetros si los hay, categoría, etiquetas, importe y **«Pagado»**.

Si tiene documentos, aparecen botones con 📷 o 📄 y el nombre. Tócalos para abrirlos.

Si un gasto se marcó pagado por error, toca **«Volver a pendiente»**.

### 9.9 Historial de citas

1. En Registros, sección **«Citas»**, toca **«Historial (número)»**.
2. Se abre **«Historial de Citas»**.
3. Funciona igual que el historial de gastos: búsqueda, filtros, orden cronológico o por categoría y **«Guardar PDF»**.

Cada tarjeta muestra fecha, persona, categoría, etiqueta de salud si la hay, hora y **«Realizada»**.

Si una cita pasada debe seguir pendiente, toca **«Volver a pendiente»**.

### 9.10 Limpiar filtros en el historial

Cuando hay filtros activos en el historial, aparece **«Limpiar filtros»**. Tócalo para volver a ver todo el historial.

En la pantalla principal de Registros no hay un botón único equivalente: hay que borrar la búsqueda y volver a elegir **«Todas las personas»**, **«Todos los vehículos»** y **«Todos»** en categorías.

### 9.11 Crear desde Registros

Al final de la pantalla está **«+ Nuevo registro»**.

---

## 10. Informes y PDF

VEXA prepara vistas para imprimir o guardar como PDF usando la función de impresión del navegador/móvil.

### 10.1 Guardar PDF de gastos o citas

Desde Registros o Historial:

1. Aplica primero los filtros que quieras.
2. Toca **«Guardar PDF»**.
3. Revisa la vista **«Vexa · Gastos pendientes»**, **«Vexa · Citas pendientes»**, **«Vexa · Historial de Gastos»** o **«Vexa · Historial de Citas»**.
4. Toca **«Imprimir / Guardar PDF»**.
5. Elige impresora o «Guardar como PDF», según el móvil u ordenador.
6. Cierra con la **✕**.

La tabla incluye fecha, concepto, categoría, miembro/vehículo, importe y estado. Si hay gastos, muestra **«Total de gastos listados»**.

### 10.2 Informe de salud

Hay dos caminos:

- **Registros → elegir una persona en «Todas las personas» → «Informe de salud (PDF / Imprimir)»**
- **Registros → agrupar por «Persona» → «Informe»** junto a esa persona.

El informe incluye:

- Ficha médica y de emergencia.
- Fotos/documentación de medicación habitual, si hay imágenes.
- Historial de salud de esa persona o mascota.
- Observaciones, lugar/nota y nombres de adjuntos.

Para imprimir o guardar:

1. Toca **«Imprimir / Guardar PDF»**.
2. Elige impresora o guardar PDF.
3. Cierra con la **✕**.

> El informe puede contener datos médicos e identificativos. Guárdalo y compártelo solo con quien deba verlo.

### 10.3 Libro de mantenimiento del vehículo

Hay dos caminos:

- **Registros → elegir un vehículo en «Todos los vehículos» → «Libro de mantenimiento (PDF / Imprimir)»**
- **Registros → agrupar por «Vehículo» → «Libro»** junto al vehículo.

Incluye:

- Nombre/modelo.
- Matrícula.
- Combustible.
- Kilometraje actual.
- Próximo vencimiento ITV/revisión.
- Total invertido en facturas/taller.
- Historial cronológico de intervenciones, citas y facturas del vehículo.

Toca **«Imprimir / Guardar PDF»** para imprimirlo o guardarlo.

---

## 11. Salario

Toca **«Salario»** en la barra inferior. La pantalla se titula **«💶 Salario»**.

Sirve para responder: **¿cuánto me queda para gastar este mes?**

La cuenta es:

**(Salario principal + salarios extra) − gastos fijos − cuotas de este mes − reservas − gastos sueltos del mes = resto para gastar**

Todo se guarda solo al escribir. No hay botón Guardar.

### 11.1 Elegir o añadir una persona

Arriba está **«Persona»**. Toca la lista y elige **«Yo»** o otra persona.

Para añadir otra:

1. Escribe su nombre en **«Otra persona (nombre)»**.
2. Toca **«+ Añadir»**.
3. VEXA pasa a mostrar esa persona.

Cada persona tiene su propio salario o modo autónomo, gastos fijos, cuotas y reservas.

Si una persona se quita desde Ajustes, también se borran su ficha de salud y sus datos de salario/autónomo. Los registros antiguos asignados a ese nombre no se borran automáticamente.

### 11.2 Elegir modo Salario o Autónomo

Debajo de la persona pregunta:

**«¿Cómo gana el dinero [persona]?»**

Hay dos botones:

- **«💶 Salario»**
- **«🎪 Autónomo / negocio»**

El modo se guarda por persona. Cambiar de modo no borra los gastos fijos, cuotas ni reservas. Tampoco borra los ingresos de autónomo ya apuntados, aunque no se vean en modo Salario.

Este apartado explica **«💶 Salario»**. El modo autónomo está en el apartado 12.

### 11.3 Tarjeta del resto

En modo Salario, la tarjeta grande de arriba dice:

**«Te queda para gastar este mes ([persona])»**

Y debajo desglosa salario, gastos fijos, cuotas y reservas.

Si el resultado es negativo, la tarjeta se pone roja y dice:

**«⚠️ A [persona] le falta dinero este mes»**

Debajo de la tarjeta está **«📋 Ver registro completo»**, explicado en el apartado 14.

### 11.4 Poner el salario del mes

1. Baja hasta **«Salario del mes»**.
2. En **«Salario que percibe [persona] (€ al mes)»**, escribe la cantidad.
3. Puedes usar coma decimal: por ejemplo `1.450,50`.
4. La tarjeta del resto se actualiza sola.

Los importes negativos se tratan como 0. Para borrar un importe, deja el campo vacío.

Si en casa entra más de un salario, toca el botón grande **«+ Añadir salario»** para poner el segundo, el tercero y los que hagan falta. Cada salario extra lleva su nombre libre (por ejemplo `Salario de Adriana`, `Pensión` o `Segundo trabajo`) y su importe al mes. Todos se suman al principal en **«Total ingresos (todos los salarios)»** y en el pronóstico **«Te queda para gastar»**, para llevar el cómputo familiar del mes. Para quitar uno, toca **«🗑️ Borrar este salario»** y confirma.

### 11.5 Gastos fijos del mes

Son gastos que se repiten cada mes: alquiler, luz, agua, teléfono, internet, seguros mensuales, comunidad, etc.

Para añadir uno:

1. Baja hasta **«Gastos fijos del mes»**.
2. Toca **«+ Nuevo gasto fijo»**.
3. En **«Gasto fijo (qué es)»**, escribe por ejemplo `Luz`.
4. En **«Importe al mes (€)»**, escribe la cantidad mensual.
5. Si quieres, añade la foto del recibo con **«📷 Hacer foto»** o **«🖼️ Elegir de la galería»**.
6. Repite con **«+ Nuevo gasto fijo»** para cada gasto.

Debajo se muestra **«Total gastos fijos»**.

Para cambiar un gasto, corrige directamente su nombre o importe. Se guarda solo.

Para quitarlo, toca **«🗑️ Quitar este gasto»**. Se borra directamente, sin confirmación.

### 11.6 Cuotas de compras

Sirve para compras pagadas a plazos: televisor, móvil, electrodoméstico, etc.

Para añadir una:

1. Baja hasta **«Cuotas de compras»**.
2. Toca **«+ Nueva cuota de compra»**.
3. En **«Compra a cuotas (qué es)»**, escribe qué compraste.
4. En **«Importe de cada cuota (€ al mes)»**, escribe lo que pagas cada mes.
5. En **«Cuotas que quedan»**, escribe cuántas faltan por pagar, incluida la de este mes si aún no la pagaste.
6. En **«Cuotas en total»**, escribe el total de cuotas de la compra, si lo sabes.
7. Si quieres, añade foto del recibo o contrato.

VEXA muestra:

- Cuánto se resta este mes.
- Cuántas cuotas quedan.
- Cuánto falta por pagar en total.

#### Cuando pagas una cuota

Toca:

**«✅ Ya pagué una cuota (quedan …)»**

VEXA resta una cuota. Hazlo una vez por cada pago mensual.

Si **«Cuotas que quedan»** llega a 0, aparece:

**«✅ Sin cuotas pendientes: este mes no se resta nada por esta compra.»**

Y esa compra ya no resta en el pronóstico.

Para quitar la compra de la lista, toca **«🗑️ Quitar esta cuota»**. Se borra directamente, sin confirmación.

Debajo se muestra **«Total cuotas de este mes»**.

### 11.7 Reservas

Una reserva es dinero que apartas cada mes para un pago futuro: fin de año, vacaciones, impuestos, un arreglo, etc.

Para añadir una:

1. Baja hasta **«Reservas»**.
2. Toca **«+ Nueva reserva»**.
3. En **«Reserva (para qué es)»**, escribe el motivo.
4. En **«Importe a reservar cada mes (€)»**, escribe cuánto apartas.
5. En **«Objetivo total (€, si lo sabes)»**, escribe la meta si la conoces.

Si pones objetivo e importe mensual, VEXA calcula en cuántos meses llegarías.

La reserva se resta del dinero disponible del mes, aunque el dinero siga en tu cuenta: es una forma de no gastarlo.

Para quitarla, toca **«🗑️ Quitar esta reserva»**. Se borra directamente.

Debajo se muestra **«Total reservas de este mes»**.

### 11.8 Gastos sueltos

Son los gastos aleatorios del día a día que no son fijos, ni cuotas, ni reservas: una Coca-Cola en la calle, un helado, un café…

Para apuntar uno:

1. Baja hasta **«Gastos sueltos»**.
2. Toca el botón grande **«+ Nuevo gasto»**.
3. En **«Gasto suelto (qué fue)»**, escribe qué fue.
4. En **«Importe (€)»**, escribe cuánto costó.
5. La **«Fecha»** viene puesta de hoy; cámbiala solo si fue otro día.

La lista muestra los gastos sueltos de este mes y debajo **«Total gastos sueltos de este mes»**. Ese total se resta en **«Te queda para gastar»**: salario − gastos fijos − cuotas − reservas − gastos sueltos del mes. Los de meses anteriores ya no restan este mes, pero quedan en el registro completo.

Para borrar uno, toca **«🗑️ Borrar este gasto»** y confirma.

### 11.9 Pronóstico del mes

Al final, **«Pronóstico del mes»** repite:

- Salario.
- Gastos fijos.
- Cuotas de compras.
- Reservas.
- Gastos sueltos de este mes.
- **«Te queda para gastar»**.

Al pie recuerda que todo entra en la copia de seguridad y en la sincronización de Ajustes.

### 11.10 Ejemplo rápido de salario

- Salario: 1.500 €
- Alquiler: 600 €
- Luz: 70 €
- Teléfono: 30 €
- Cuota televisor: 40 €, quedan 5
- Reserva fin de año: 50 €

Cuenta:

`1.500 − 700 − 40 − 50 = 710 €`

Quedan 710 € para gastar ese mes según esos datos.

---

## 12. Autónomo / negocio

Este modo es para quien no tiene un salario fijo: autónomos, comercios, food trucks, eventos, ventas o facturas con importes distintos según el mes.

### 12.1 Activar el modo

1. Toca **«Salario»** en la barra inferior.
2. Elige la persona o negocio en **«Persona»**.
3. Toca **«🎪 Autónomo / negocio»**.

La tarjeta grande pasa a mostrar:

**«Estimación de [año] para [persona]»**

Y el total estimado del mes actual.

Debajo sigue estando **«📋 Ver registro completo»**.

### 12.2 Añadir un ingreso previsto

Baja hasta **«Ingresos previstos (eventos, ventas y facturas)»**.

1. Toca **«+ Nuevo ingreso»**.
2. Se crea una tarjeta nueva.
3. Rellena sus campos.

#### Nombre de evento o factura

En **«Nombre de evento o factura»**, escribe por ejemplo:

- Fiesta mayor de Piera
- Venta mercado sábado
- Factura 12
- Evento empresa

#### Tipo

En **«Tipo»**, elige:

- **Evento**
- **Venta**
- **Factura**

#### Fecha

En **«Fecha (elige la que quieras)»**, toca el campo de fecha y elige el día del evento, venta o factura.

La fecha decide en qué mes y año cuenta para la estimación.

#### Importe previsto

En **«Importe previsto (€)»**, escribe lo que crees que vas a ingresar.

Este importe previsto es el que usa la estimación por mes y año.

#### Importe real

En **«Importe real (€, cuando lo sepas)»**, escribe lo que ingresaste de verdad cuando lo sepas. Puedes dejarlo vacío al principio.

El importe real sirve para ver el **«Neto real»** y queda en el registro completo, pero en la versión revisada **no sustituye al previsto en la estimación mensual/anual**. Si quieres que la estimación refleje lo real, actualiza también el importe previsto.

#### Gastos de este evento/venta

En **«Gastos de este evento/venta (€)»**, escribe los gastos asociados a ese ingreso: género, combustible, personal, alquiler del puesto, comisiones, etc.

VEXA muestra:

- **«Neto previsto»** = importe previsto − gastos asociados.
- Si pusiste importe real, **«Neto real»** = importe real − gastos asociados.

#### Quitar un ingreso

Toca **«🗑️ Quitar este ingreso»**. Se borra directamente, sin confirmación.

### 12.3 Gastos fijos, cuotas y reservas en modo autónomo

Debajo de los ingresos siguen las mismas secciones:

- **«Gastos fijos del mes»** con **«+ Nuevo gasto fijo»**.
- **«Cuotas de compras»** con **«+ Nueva cuota de compra»**.
- **«Reservas»** con **«+ Nueva reserva»**.

Funcionan igual que en modo Salario y también admiten foto de recibo en gastos fijos y cuotas.

### 12.4 Estimación por mes

En **«Estimación por mes ([año])»** se ven los 12 meses.

Para cada mes, VEXA calcula:

**Ingresos previstos de ese mes − gastos asociados de ese mes − gastos fijos/cuotas/reservas de un mes**

Si un mes no tiene ingresos apuntados, puede salir negativo porque igualmente resta los gastos fijos, cuotas y reservas de ese mes.

### 12.5 Estimación del año

La cuenta anual es:

**Ingresos previstos del año − gastos asociados del año − (gastos fijos + cuotas + reservas mensuales × 12)**

Al final, **«Pronóstico de [año]»** desglosa:

- Ingresos previstos del año.
- Gastos asociados a ingresos.
- Gastos fijos, cuotas y reservas (año).
- **«Estimación del año»**.

Si sale negativa, se muestra en rojo.

### 12.6 Cosas importantes del cálculo actual

- Solo cuentan para la estimación los ingresos cuya fecha está en el año actual.
- Un ingreso de otro año queda guardado y aparece en el registro completo, pero no entra en la estimación del año actual.
- Los gastos fijos, cuotas y reservas actuales se suponen iguales durante los 12 meses.
- Una cuota resta su importe mensual multiplicado por 12 en la estimación anual, aunque queden menos de 12 cuotas. Si la cuota termina pronto, la estimación anual puede salir más baja de lo real.
- El importe real no cambia la estimación; manda el previsto.
- No es una contabilidad fiscal: no calcula IVA, IRPF, Seguridad Social, amortizaciones ni impuestos. Apunta esos gastos como gastos fijos, reservas o gastos asociados si quieres tenerlos en cuenta.

### 12.7 Ejemplo de autónomo

Ingresos previstos:

- Junio, evento: 3.000 € previstos, 400 € de gastos.
- Julio, venta: 2.000 € previstos, 300 € de gastos.
- Agosto, factura: 3.000 € previstos, 700 € de gastos.

Total previsto: 8.000 €. Gastos asociados: 1.400 €.

Gastos fijos + cuotas + reservas: 800 € al mes, es decir 9.600 € al año.

Estimación:

`8.000 − 1.400 − 9.600 = −3.000 €`

En junio:

`3.000 − 400 − 800 = 1.800 €`

---

## 13. Foto del recibo en gastos fijos y cuotas

Cada gasto fijo y cada cuota puede tener una foto de recibo asociada: luz, agua, alquiler, teléfono, contrato de compra a plazos, etc.

No hay foto de recibo en ingresos de autónomo ni en reservas en la versión revisada.

### 13.1 Hacer la foto con la cámara

1. Ve a **Salario**.
2. Elige la persona.
3. Baja hasta el gasto fijo o cuota.
4. Bajo **«Foto del recibo:»**, toca **«📷 Hacer foto»**.
5. Se abre la cámara del móvil.
6. Haz la foto del recibo.
7. Confirma la foto si el móvil lo pide.

Mientras se guarda puede poner **«⏳ Guardando foto…»**.

### 13.2 Elegirla de la galería

1. En el mismo gasto o cuota, toca **«🖼️ Elegir de la galería»**.
2. Elige la foto ya guardada en el móvil.
3. Espera a que aparezca la miniatura.

### 13.3 Verla en grande

Cuando ya hay foto:

- Se ve una miniatura dentro de la tarjeta.
- Debajo dice **«Toca la foto para verla en grande.»**
- Toca la foto.
- Para cerrar, toca **«✕ Cerrar»** o toca fuera de la foto.

### 13.4 Cambiar la foto

Si ya hay recibo, el texto cambia a **«Cambiar la foto del recibo:»**.

Toca **«📷 Hacer foto»** o **«🖼️ Elegir de la galería»** y elige la nueva. La foto anterior se sustituye.

### 13.5 Quitar la foto

Toca **«🗑️ Quitar foto del recibo»**. Se quita directamente, sin confirmación. El gasto o cuota sigue existiendo; solo se borra la foto.

### 13.6 Dónde se guarda

La foto se reduce para ocupar menos y queda asociada a ese gasto fijo o cuota. Entra en la copia completa y en la sincronización, porque ambas incluyen todos los documentos guardados.

La foto no rellena el importe automáticamente: hay que escribir el importe a mano.

---

## 14. Registro completo del salario

Sirve para ver todo junto: salario o ingresos, gastos fijos, cuotas, reservas y resto.

### 14.1 Abrirlo

1. Toca **«Salario»**.
2. Elige una persona si quieres empezar por ella.
3. Toca **«📋 Ver registro completo»**, debajo de la tarjeta grande.

Se abre **«📋 Registro completo»**.

### 14.2 Elegir persona o todas

En **«Persona»** puedes elegir:

- **«Todas las personas»**
- Una persona concreta.

Si eliges todas, los totales suman todas las personas.

### 14.3 Ordenar por tipo o por fecha

Bajo **«Ordenar el listado:»** hay dos botones:

- **«Por tipo»**: salario, ingresos, gastos fijos, cuotas, reservas, resto y estimación del año.
- **«Por fecha»**: lo más reciente primero. El salario queda al principio y el resto/estimación al final.

Fechas que usa:

- Ingreso de autónomo: la fecha elegida para el evento, venta o factura.
- Gasto fijo, cuota y reserva: la fecha en que se apuntó, si se creó con la versión que guarda esa fecha.
- Elementos antiguos sin fecha guardada: **«Sin fecha»**.
- Salario, resto y estimación: sin fecha propia.

### 14.4 Totales

La tarjeta **«Totales»** muestra:

- **«💶 Salario»**
- Si hay alguna persona autónoma:
  - **«🎪 Ingresos previstos del año»**
  - **«🎪 Gastos asociados a ingresos»**
  - **«📅 Estimación del año»**
- **«🧾 Gastos fijos»**
- **«🛒 Cuotas de este mes»**
- **«🐷 Reservas»**
- **«✅ Resto para gastar»**

El resto se calcula con la fórmula de salario: salario − gastos fijos − cuotas − reservas. En una persona autónoma, mira además la estimación del año, porque el resto puede no reflejar sus ingresos por eventos.

### 14.5 Listado

Bajo **«Listado (número de registros)»**, cada tarjeta muestra:

- Icono y concepto.
- Tipo: Salario, Ingreso, Gasto fijo, Cuota, Reserva, Resto o Estimación año.
- Persona.
- Fecha o «Sin fecha».
- Detalle.
- Importe con signo: **+** si suma, **−** si resta.

Detalles que pueden aparecer:

- Gasto fijo: «Gasto de cada mes» o «Con foto del recibo 📷».
- Cuota: cuántas quedan, cuánto falta por pagar y si tiene recibo.
- Reserva: objetivo o «Apartado cada mes».
- Ingreso: tipo, previsto, real si lo hay y gastos.
- Resto: desglose de la cuenta.
- Estimación año: previstos menos gastos asociados y descuentos del año.

El registro completo es para consultar. Para cambiar algo, vuelve a Salario y edita la tarjeta correspondiente.

### 14.6 Volver

Al final toca **«‹ Volver a Salario»**.

---

## 15. Ajustes: personas, mascotas y ficha de salud

Toca **«Ajustes»** en la barra inferior.

Arriba se ve el estado de la prueba, el cuadro **«Comprar VEXA Pro — 14,99 € de por vida»** con el botón **«✉️ Quiero comprar VEXA Pro»** y el cuadro **«🔑 Activar VEXA Pro»** para pegar tu clave de compra (o **«✅ VEXA Pro activado»** si ya la activaste). Después, **«Aplicación»** puede mostrar el botón de instalación.

### 15.1 Añadir una persona o mascota

En **«Personas y mascotas»**:

1. Toca **«Persona»** o **«Mascota»**.
2. Escribe el nombre. Ejemplos: Nieto Pascual, Abuelo Jorge, Perro Toby, Gato Luna.
3. Toca **«Añadir»**.
4. Se abre su ficha de salud y emergencia para completarla.

Ya vienen **«Yo»** y **«Mascota»**. Esas dos no se pueden quitar con **«Quitar»**.

### 15.2 Abrir la ficha de salud y emergencia

En la tarjeta de cada persona o mascota:

1. Toca **«Ficha de salud y emergencia»**.
2. Se despliegan los campos.
3. Toca otra vez el mismo botón para cerrarla.

Dentro puedes cambiar el tipo con **«Persona»** o **«Mascota»**. Los cambios se guardan solos.

### 15.3 Ficha de una persona

Campos:

- **«Nombre completo»**
- **«DNI / NIE»**
- **«Número de Historia Clínica (NHC / Tarjeta Sanitaria)»**
- **«Grupo sanguíneo»**: Sin especificar, O+, O−, A+, A−, B+, B−, AB+ o AB−.
- **«Dirección completa del domicilio»**
- **«Teléfono propio»**
- **«Teléfono / WhatsApp contacto de emergencia o médico»**
- **«Afecciones / Enfermedades crónicas»**
- **«Alergias / Intolerancias»**
- **«Medicación habitual»**

Escribe solo lo que quieras guardar. Cuantos más datos pongas, más útil será SOS y el informe, pero también más sensible será la copia de seguridad.

### 15.4 Ficha de una mascota

Campos:

- **«Número de microchip»**
- **«Teléfono / WhatsApp veterinario o contacto»**
- **«Alergias»**
- **«Patologías»**
- **«Medicación habitual»**

### 15.5 Foto de la caja o receta

Al final de la ficha está **«Foto de la caja o receta»**.

Para añadir:

- **«Foto caja/receta»**: abre la cámara.
- **«Archivo / PDF»**: elige una foto o PDF guardado.

Para verla:

1. Toca **«Abrir»** junto al documento.
2. En el visor puedes **«Descargar»** o **«Compartir»**.
3. Cierra con la **✕**.

Para quitarla:

- Toca **«Quitar»** junto al documento. En esta ficha se quita directamente.

### 15.6 SOS desde Ajustes

En la tarjeta de cada persona o mascota hay un botón rojo **«SOS»**. Abre la ficha de emergencia de esa persona. Ver apartado 17.

### 15.7 Quitar una persona o mascota añadida

Toca **«Quitar»** en su tarjeta.

Atención: se borran su ficha de salud, sus documentos de medicación/receta y sus datos de Salario/Autónomo. Los registros de gastos/citas que llevaran su nombre no se borran automáticamente; seguirán mostrando ese nombre.

---

## 16. Ajustes: vehículos

En **Ajustes**, baja hasta **«Vehículos (coches y motos)»**.

### 16.1 Dar de alta un vehículo

1. En **«Nombre / Modelo del vehículo»**, escribe por ejemplo `Coche Seat Ibiza` o `Moto Vespa`.
2. En **«Matrícula»**, escribe la matrícula.
3. En **«Combustible»**, elige Gasolina, Diésel, Híbrido o Eléctrico.
4. En **«Kilometraje actual»**, escribe los kilómetros.
5. Toca **«Añadir vehículo»**.

Si no hay vehículos, dice **«Aún no has dado de alta ningún vehículo.»**

### 16.2 Editar la ficha del vehículo

En la tarjeta del vehículo:

1. Toca **«Ficha del vehículo»**.
2. Corrige **«Matrícula»**, **«Tipo de combustible»** o **«Kilometraje actual»**.
3. Los cambios se guardan solos.
4. Toca otra vez **«Ficha del vehículo»** para cerrar.

### 16.3 Quitar un vehículo

Toca **«Quitar»** en su tarjeta.

Se borra el vehículo de la lista y su ficha de matrícula/combustible/kilómetros. Los registros antiguos que llevaran ese vehículo no se borran automáticamente.

### 16.4 Usar el vehículo en gastos y citas

Al crear un registro de categoría Vehículos, elige el vehículo en **«Vehículo (coche o moto)»**. Entonces podrás apuntar kilómetros, intervención, taller y próxima revisión.

En **Registros**, filtra por vehículo para ver su tarjeta y abrir **«Libro de mantenimiento (PDF / Imprimir)»**.

---

## 17. SOS y ficha de emergencia

SOS sirve para ver rápidamente los datos de emergencia de una persona o mascota y enviarlos a un contacto.

> En una emergencia real, llama primero al **112**. VEXA no llama automáticamente al 112.

### 17.1 Abrirlo

Dos caminos:

- **Inicio → «SOS»**, arriba a la derecha.
- **Ajustes → tarjeta de la persona/mascota → «SOS»**.

Se abre **«Alerta SOS · Emergencia»**.

### 17.2 Elegir persona o mascota

En **«Persona o mascota»**, elige quién es.

Si no hay datos, VEXA avisa de que aún no hay datos médicos guardados y recuerda rellenarlos en Ajustes. El texto de la aplicación dice «Ajustes → Personas y familia → Ficha de salud y emergencia»; en la pantalla actual la sección se llama **«Personas y mascotas»**.

Si hay datos, se muestran según la ficha: nombre, DNI/NIE, tarjeta sanitaria, grupo sanguíneo, alergias, afecciones, medicación, domicilio y teléfonos; o microchip y datos de la mascota.

### 17.3 Fotos de medicación o receta

Si la ficha tiene documentos, aparecen bajo **«Fotos de medicación o receta»**. Toca una miniatura o nombre para abrirla. En el visor puedes **«Descargar»** o **«Compartir»**.

### 17.4 Incluir ubicación GPS

1. Toca **«Incluir mi ubicación GPS en el aviso»**.
2. Si el móvil pide permiso de ubicación, acéptalo.
3. Si sale **«Ubicación incluida en el aviso.»**, el enlace de ubicación se añadirá al texto SOS.
4. Para actualizarla, toca **«Actualizar ubicación GPS»**.

Si no se puede, puede decir que el permiso fue denegado o que no hay señal. El SOS se puede enviar igualmente sin ubicación.

### 17.5 Llamar al contacto

Si la ficha tiene teléfono de emergencia, aparece un botón rojo parecido a:

**«Llamar a contacto (+34 …)»**

Tócalo para llamar a ese contacto. No es el 112 salvo que ese sea el número guardado.

### 17.6 Enviar por WhatsApp

1. Revisa persona y datos.
2. Si quieres, incluye ubicación GPS.
3. Toca **«Enviar alerta SOS por WhatsApp»**.
4. Se abre WhatsApp con el texto preparado.
5. Elige contacto o confirma el envío en WhatsApp.

VEXA prepara el mensaje; el envío final se confirma en WhatsApp.

El texto puede incluir datos médicos e identificativos. Envíalo solo al contacto adecuado.

### 17.7 Copiar datos

Toca **«Copiar datos de emergencia»**. Cuando se copia, el botón cambia a **«Ficha SOS copiada»**. Después puedes pegar el texto donde lo necesites.

### 17.8 Cerrar SOS

Toca la **✕** de arriba a la derecha.

---

## 18. Copia de seguridad completa

La copia completa guarda en **un solo archivo** los datos y documentos de VEXA. Es la forma de recuperar todo si se pierde el móvil o de pasar los datos a otro dispositivo sin sincronización.

Incluye:

- Registros de gastos y citas.
- Categorías creadas.
- Personas.
- Fichas de salud y emergencia.
- Vehículos y sus fichas.
- Datos de Salario/Autónomo.
- Todos los documentos guardados: facturas, informes, recetas, fotos de medicación y fotos de recibos.

El archivo se llama parecido a:

`vexa-copia-completa-2026-12-20.json`

Es un archivo de datos, no un PDF para leer. No lo edites a mano.

> La copia contiene datos sensibles y no va cifrada con contraseña por VEXA. Guárdala en un sitio seguro, como tu correo, tu nube privada o un ordenador de confianza. No la envíes a desconocidos.

### 18.1 Descargar la copia

1. Toca **«Ajustes»**.
2. Baja hasta **«Copia de seguridad»**.
3. Lee si pone la fecha de la última copia o que todavía no has hecho ninguna.
4. Toca **«Descargar copia completa»**.
5. A la derecha puede poner **«Creando…»** mientras trabaja.
6. El archivo se descarga en el móvil u ordenador.
7. Cuando termina, VEXA avisa **«Copia completa descargada»** y dice cuántos documentos incluye.
8. Guarda el archivo fuera del teléfono.

En el móvil, el archivo suele quedar en Descargas o en la carpeta que use el navegador. Si no lo encuentras, revisa las descargas del navegador.

Haz una copia nueva después de meter muchos datos o documentos importantes.

### 18.2 Restaurar una copia

Restaurar reemplaza todo lo que hay ahora en ese dispositivo por lo que trae la copia.

Antes de restaurar, si el dispositivo actual tiene datos que quieres conservar, descarga primero una copia de ese estado.

Pasos:

1. Toca **«Ajustes»**.
2. Baja hasta **«Copia de seguridad»**.
3. Toca **«Restaurar copia completa»**.
4. Elige el archivo `.json` de la copia.
5. VEXA muestra un resumen con fecha, número de registros y documentos, y avisa de que se reemplaza todo.
6. Si estás seguro, toca **«Restaurar y reemplazar»**.
7. Si no, toca **«Cancelar»**.
8. Al terminar, aparece **«Copia restaurada»**.

También acepta exportaciones antiguas de VEXA sin documentos, aunque en ese caso los documentos no vuelven.

Si el archivo no es una copia válida, puede decir **«Este archivo no es una copia de VEXA.»** o **«La copia está dañada o incompleta.»**

### 18.3 Pasar VEXA a otro móvil con archivo

1. En el móvil viejo: **Ajustes → Copia de seguridad → «Descargar copia completa»**.
2. Envía o guarda el archivo en un sitio seguro accesible desde el móvil nuevo.
3. En el móvil nuevo, abre VEXA y entra.
4. Ve a **Ajustes → Copia de seguridad → «Restaurar copia completa»**.
5. Elige el archivo.
6. Toca **«Restaurar y reemplazar»**.
7. Comprueba registros, salario y documentos.

---

## 19. Sincronización en la nube

La sincronización es opcional. Sirve para guardar la copia completa en un proyecto propio de Supabase y bajarla en otro dispositivo con la misma cuenta.

Sin sincronización, VEXA sigue funcionando en local y sin conexión.

### 19.1 Qué hace falta antes

Para activarla hace falta tener preparado un proyecto de Supabase con la tabla y permisos de VEXA. En la instalación ya preparada por la persona administradora, esos datos se pegan una sola vez en cada dispositivo:

- **«URL del proyecto Supabase»**
- **«Clave pública (anon)»**
- **«Correo de tu cuenta VEXA»**
- **«Contraseña»**

No compartas tu contraseña por chat ni la escribas en este manual. La clave pública no sustituye a la contraseña: cada cuenta solo puede acceder a su propia copia si el proyecto está bien configurado.

Si no tienes esos datos o no sabes qué pegar, pide ayuda a quien te preparó VEXA antes de tocar esta sección.

### 19.2 Crear cuenta o iniciar sesión

1. Toca **«Ajustes»**.
2. Baja hasta **«Sincronización en la nube»**.
3. Pega la **«URL del proyecto Supabase»**.
4. Pega la **«Clave pública (anon)»**.
5. Escribe el **«Correo de tu cuenta VEXA»**.
6. Escribe la **«Contraseña»**.
7. Si es la primera vez y aún no tienes cuenta, toca **«Crear cuenta»**.
8. Si ya tienes cuenta, toca **«Iniciar sesión»**.

Si falta algún dato, VEXA avisa: **«Faltan datos»**.

Al crear la cuenta, puede hacer falta confirmar el correo. Si VEXA dice que falta confirmar, revisa tu bandeja de entrada, confirma y después vuelve a **«Iniciar sesión»**.

Cuando conecta, aparece **«Sincronización conectada»** y en Ajustes se verá **«Conectado como [correo]»**.

### 19.2.1 Si olvidaste tu clave

1. Ve a **Ajustes → Sincronización en la nube**.
2. Escribe el **«Correo de tu cuenta VEXA»**.
3. Toca el botón grande **«🔑 ¿Olvidaste tu clave?»**, debajo de «Iniciar sesión» y «Crear cuenta».
4. Te llegará un correo. Pulsa su enlace: se abrirá VEXA en la pantalla **«🔑 Crear clave nueva»**.
5. Escribe la clave nueva dos veces, iguales. Junto a cada casilla tienes el botón grande **«👁️ Ver»** para comprobar lo que escribes (toca **«🙈 Ocultar»** para taparla otra vez); el mismo botón está junto a **«Contraseña»** en **Ajustes → Sincronización en la nube**. Después toca **«💾 Guardar clave nueva»**.
6. Cuando diga **«✅ Clave nueva guardada»**, vuelve a **Ajustes → Sincronización en la nube** y entra con tu correo y la clave nueva tocando **«Iniciar sesión»**.

Usa siempre el enlace del correo **más reciente**: si pides otro correo, los enlaces anteriores dejan de valer y VEXA avisará de que el enlace ha caducado. En ese caso, pide otro con el botón **«🔑 ¿Olvidaste tu clave?»**.

### 19.3 Subir la copia a la nube

Con la sincronización conectada:

1. Ve a **Ajustes → Sincronización en la nube**.
2. Toca **«Subir copia a la nube ahora»**.
3. A la derecha puede poner **«Subiendo…»**.
4. Al terminar, avisa **«Copia subida»** y cuántos documentos incluye.
5. Se actualiza la fecha de **«Última sincronización»**.

Subir reemplaza la copia anterior de esa cuenta en la nube.

### 19.4 Sincronización automática

La fila **«Sincronización automática»** indica **«Activada»** o **«Desactivada»**. Tócala para cambiarla.

Si está activada y hay conexión, unos segundos después del último cambio VEXA sube sola la copia completa.

Si está desactivada, solo sube cuando tocas **«Subir copia a la nube ahora»**.

### 19.5 Bajar la copia en otro dispositivo

En el dispositivo que debe recibir los datos:

1. Abre VEXA y entra.
2. Ve a **Ajustes → Sincronización en la nube**.
3. Conecta la misma cuenta con URL, clave pública, correo y contraseña.
4. Toca **«Bajar copia de la nube»**.
5. Lee el aviso: se reemplazarán los datos de este dispositivo.
6. Toca **«Bajar y reemplazar»** si estás seguro, o **«Cancelar»**.
7. Al terminar, avisa **«Copia descargada»**.

Si todavía no hay copia subida con esa cuenta, VEXA lo indica y hay que subir primero desde el dispositivo que tenga los datos.

### 19.6 Desconectar

Toca **«Desconectar sincronización»**.

Esto quita la sesión/configuración de sincronización de ese dispositivo. No borra los datos locales de VEXA ni elimina la copia ya guardada en la nube ni la cuenta.

### 19.7 Cómo evitar perder cambios entre dos dispositivos

La sincronización guarda **una copia completa por cuenta**, no mezcla cambios hechos a la vez en dos móviles.

Regla sencilla:

1. Antes de cambiar de dispositivo, sube la copia desde el que acabas de usar.
2. En el otro, baja la copia antes de empezar a modificar.
3. Evita editar en los dos a la vez sin subir/bajar entre medias.
4. Si dudas, descarga también una copia completa en archivo como respaldo.

La última subida es la que queda en la nube.

---

## 20. Privacidad y seguridad

### 20.1 Dónde están los datos

- Sin sincronización: en el navegador/dispositivo, mediante almacenamiento local e IndexedDB.
- Con sincronización: también en tu proyecto de Supabase, en la copia de tu cuenta.
- En la copia descargada: dentro del archivo `.json` que guardes.

VEXA indica en **Ajustes → Mis datos → «Política de privacidad»** si los datos están solo en local o también en Supabase por haber activado sincronización.

### 20.2 Pantalla de entrada

La pantalla inicial actual no es una protección real: no comprueba correo, passkey ni código. Quien tenga el móvil desbloqueado y abra VEXA puede ver los datos locales.

Protege el teléfono con PIN, patrón, huella o reconocimiento facial del propio sistema.

### 20.3 Datos sensibles

Ten especial cuidado con:

- Fichas de salud.
- DNI/NIE y tarjeta sanitaria.
- Dirección y teléfonos.
- Fotos de recetas o medicación.
- Copias completas descargadas.
- Informes de salud en PDF.
- Mensajes SOS de WhatsApp.

Comparte solo lo necesario y con la persona adecuada.

### 20.4 Eliminar mi cuenta y mis datos

En **Ajustes → Mis datos** está:

**«Eliminar mi cuenta y mis datos»**

1. Tócalo solo si quieres borrar todo lo local.
2. Lee el aviso **«Eliminar datos»**.
3. Toca **«Eliminar todo»** para confirmar o **«Cancelar»** para salir.

Se borran registros, fichas médicas, vehículos, salario/autónomo y documentos guardados en ese dispositivo y vuelve a la pantalla de entrada. La prueba **no** vuelve a empezar y, si activaste VEXA Pro, tu activación se conserva en ese dispositivo.

No borra automáticamente:

- Archivos de copia que ya descargaste.
- La copia guardada en la nube.
- La cuenta de sincronización.
- Eventos `.ics` ya guardados en el calendario del móvil.
- PDF o documentos descargados/compartidos fuera de VEXA.

Antes de borrar, descarga una copia completa si puede que necesites los datos.

---

## 21. Ejemplos completos

### 21.1 Apuntar la factura de la luz con foto

1. **Inicio → +**.
2. Toca **«Gasto / Factura»**.
3. Toca **«Escanear factura con cámara»**.
4. Encuadra la factura y toca el botón redondo de cámara.
5. Toca **«Usar foto»**.
6. Espera el escaneo.
7. Revisa **«Concepto»**, **«Categoría»**, **«Importe (€)»** y **«Fecha(s) de vencimiento»**.
8. En **«Asignar a persona»**, elige quién la paga o **«Toda la familia»**.
9. Toca **«Guardar»**.
10. Si quieres aviso, toca **«Activar alarma en mi móvil con fecha…»**, abre el `.ics` y guárdalo en el calendario.
11. Toca **«Continuar»**.
12. Cuando la pagues, abre el registro y toca **«Marcar como pagado»**.

### 21.2 Apuntar una cita médica

1. **Inicio → +**.
2. Toca **«Cita / Recordatorio»**.
3. En **«Concepto»**, escribe `Cita con el médico`.
4. En **«Categoría»**, elige **«Salud»**.
5. En **«Etiqueta de salud (opcional)»**, elige **«Revisión médica»** si corresponde.
6. Marca el día en el calendario.
7. Pon la **«Hora»**.
8. En **«Lugar o nota (opcional)»**, escribe el centro de salud.
9. Elige la persona.
10. Toca **«Guardar»**.
11. Activa la alarma `.ics` si quieres que el móvil avise 1 día y 1 hora antes.
12. Después de la cita, si sigue pendiente, ábrela y toca **«Marcar como realizada»**.

### 21.3 Apuntar una revisión del coche y el próximo aviso

1. **Registros → «+ Nuevo registro»**.
2. Toca **«Gasto / Factura»**.
3. Concepto: `Cambio de aceite y filtros`.
4. Categoría: **«Vehículos»**.
5. Importe y fecha de la intervención.
6. En **«Vehículo (coche o moto)»**, elige tu coche.
7. En **«Kilómetros en la intervención»**, escribe los km.
8. En **«Tipo de intervención»**, elige **«Cambio de aceite»**.
9. En **«Taller / Proveedor (opcional)»**, escribe el taller.
10. En **«Próxima revisión recomendada (opcional)»**, pon **«Fecha límite»** y **«Kilómetros objetivo»**.
11. Adjunta la factura con **«Escanear factura con cámara»** o **«Elegir foto de galería o PDF»** si aún no lo hiciste.
12. Toca **«Guardar»**.

VEXA guarda la intervención y crea un recordatorio de próxima revisión para la fecha límite.

### 21.4 Controlar el salario de una persona

1. **Salario → Persona** y elige la persona.
2. Toca **«💶 Salario»**.
3. Escribe el salario del mes.
4. Añade gastos fijos con **«+ Nuevo gasto fijo»**: alquiler, luz, agua, teléfono.
5. En luz o agua, toca **«📷 Hacer foto»** y guarda el recibo.
6. Añade compras a cuotas con **«+ Nueva cuota de compra»**.
7. Añade una reserva con **«+ Nueva reserva»**.
8. Mira la tarjeta **«Te queda para gastar este mes»**.
9. Toca **«📋 Ver registro completo»** para revisar todo junto.
10. Cada mes, al pagar una cuota, toca **«✅ Ya pagué una cuota…»**.

### 21.5 Estimar el año de un negocio de eventos

1. **Salario → Persona** y elige tu nombre o el del negocio.
2. Toca **«🎪 Autónomo / negocio»**.
3. Por cada evento esperado, toca **«+ Nuevo ingreso»**.
4. Escribe nombre, tipo **«Evento»**, fecha, importe previsto y gastos del evento.
5. Añade ventas y facturas igual, cambiando el **«Tipo»**.
6. Revisa gastos fijos, cuotas y reservas mensuales.
7. Mira **«Estimación por mes»** para ver meses flojos y fuertes.
8. Mira **«Estimación del año»**.
9. Cuando un evento termine, escribe el **«Importe real»**. Si quieres que la estimación use esa cifra, actualiza también el **«Importe previsto»**.

### 21.6 Preparar la ficha SOS de un familiar

1. **Ajustes → Personas y mascotas**.
2. Toca **«Persona»**, escribe su nombre y toca **«Añadir»**.
3. Abre **«Ficha de salud y emergencia»**.
4. Rellena nombre completo, grupo sanguíneo, alergias, afecciones, medicación y teléfono de emergencia.
5. Añade foto de la caja o receta con **«Foto caja/receta»**.
6. Vuelve a Inicio y toca **«SOS»**.
7. Elige a esa persona y comprueba que los datos se ven bien.
8. No envíes el WhatsApp de prueba a un contacto de emergencia sin avisarle antes.

### 21.7 Hacer copia y pasar a otro móvil

1. En el móvil actual: **Ajustes → Copia de seguridad → «Descargar copia completa»**.
2. Guarda el archivo `.json` fuera del móvil.
3. En el móvil nuevo, abre VEXA y entra.
4. **Ajustes → Copia de seguridad → «Restaurar copia completa»**.
5. Elige el archivo y toca **«Restaurar y reemplazar»**.
6. Comprueba Inicio, Registros, Salario y algún documento.

---

## 22. Problemas frecuentes

### No puedo entrar

- Marca **«Confirmo que soy mayor de 18 años y acepto los términos de uso.»**
- Después toca **«Entrar con passkey»**.
- En la versión actual, correo y código no se comprueban.

### No veo el botón +

El botón redondo **+** solo está en **Inicio**, abajo a la derecha encima de la barra inferior. En **Registros**, usa **«+ Nuevo registro»** al final.

### La cámara no se abre o no pide permiso

1. Comprueba que estás en **«Gasto / Factura»** o en la ficha correcta.
2. Si la prueba terminó, la cámara de registros está cerrada.
3. Acepta el permiso de cámara del navegador/móvil.
4. Prueba **«Usar cámara nativa del móvil»**.
5. O usa **«Elegir foto de galería o PDF»** y elige una foto ya hecha.
6. En Salario, **«📷 Hacer foto»** abre directamente la cámara del sistema.

### La factura escaneada tiene datos mal

El escáner es una ayuda, no una garantía. Corrige concepto, importe, fecha, categoría, taller y kilómetros antes de tocar **«Guardar»**. Haz la foto con más luz y sin reflejos si el texto se lee mal.

### El PDF no rellena los datos

Es normal en la versión actual: el PDF queda adjunto, pero los datos se escriben a mano. La lectura automática es solo para fotos de gasto.

### No suena ninguna alarma

VEXA no avisa sola con la aplicación cerrada. Hay que:

1. Abrir el registro.
2. Tocar **«Activar alarma en mi móvil con fecha…»**.
3. Abrir el archivo `.ics` descargado.
4. Guardarlo en el calendario del móvil.
5. Comprobar que el calendario del teléfono tiene los avisos activados.

### Guardé un gasto con importe o fecha equivocados

La ficha actual no permite editar esos campos. Elimina el registro con **«Eliminar registro»** y créalo de nuevo bien. Si tenía documentos, vuelve a adjuntarlos.

### Un gasto pagado sigue en pendientes

Ábrelo y toca **«Marcar como pagado»**. Si está en historial por error, toca **«Volver a pendiente»** solo cuando deba volver a pendientes.

### Una cita pasada sigue pendiente

Puede haberse vuelto a marcar como pendiente manualmente. Ábrela y toca **«Marcar como realizada»**.

### No encuentro un registro

1. Ve a **Registros**.
2. Toca **«Todos»**.
3. Borra la búsqueda.
4. Elige **«Todas las personas»** y **«Todos los vehículos»**.
5. En categorías toca **«Todos»**.
6. Revisa tanto **«Pendientes»** como **«Historial»**.
7. Prueba buscar una palabra del concepto, persona, vehículo o taller.

### El total de Inicio parece demasiado alto

Puede incluir gastos pendientes de fechas futuras y de otro año. Revisa Registros, marca como pagados los que ya estén pagados y elimina duplicados o ejemplos que no necesites.

### En Salario no aparece una persona

Añádela en la propia pestaña Salario con **«Otra persona (nombre)» → «+ Añadir»**, o en **Ajustes → Personas y mascotas**. **«Toda la familia»** y la mascota base no aparecen como persona de salario salvo que se añadan como nombre extra.

### El resto del salario sale negativo

La suma de gastos fijos, cuotas y reservas supera el salario apuntado. Revisa importes, cuotas que ya terminaron y reservas. Si una cuota terminó, deja **«Cuotas que quedan»** en 0 o quítala.

### La estimación de autónomo sale muy negativa

Revisa:

- Ingresos con fecha de otro año: no cuentan en la estimación actual.
- Meses sin ingresos: igualmente restan gastos fijos/cuotas/reservas.
- Cuotas: en el año restan 12 veces la cuota mensual actual.
- Importe real: no cambia la estimación; actualiza también el previsto si quieres reflejarlo.
- Gastos asociados de cada evento/venta/factura.

### La foto del recibo no se ve

1. Comprueba que estás en el gasto fijo o cuota correcto.
2. Toca la miniatura para ampliarla.
3. Si cambiaste de dispositivo sin copia/sincronización, la foto no estará.
4. Vuelve a añadirla con **«📷 Hacer foto»** o **«🖼️ Elegir de la galería»**.

### No puedo adjuntar documentos nuevos

Probablemente terminó la prueba de 15 días y no has activado VEXA Pro. En registros, cámara y subida de documentos quedan cerradas. Puedes consultar/descargar los existentes, crear citas sin adjuntos y activar tu clave en **Ajustes → 🔑 Activar VEXA Pro**. La foto de recibo de Salario y la de caja/receta en Ajustes siguen disponibles en la versión revisada.

### La copia no se descarga o no la encuentro

- Revisa la carpeta Descargas del móvil/ordenador.
- Mira las descargas recientes del navegador.
- El nombre empieza por `vexa-copia-completa-` y termina en `.json`.
- Vuelve a tocar **«Descargar copia completa»** si hizo falta.

### Al restaurar dice que la copia no es válida

Elige el archivo `.json` descargado desde VEXA, sin renombrar su contenido ni editarlo. Si el archivo está dañado, usa otra copia anterior.

### La sincronización no conecta

Comprueba:

- URL del proyecto Supabase sin espacios.
- Clave pública (anon) completa.
- Correo y contraseña correctos.
- Confirmación del correo si acabas de crear la cuenta.
- Conexión a internet.
- Que el proyecto Supabase sigue activo y preparado para VEXA.

Si sigue fallando, no borres datos. Descarga primero una copia completa en archivo y pide ayuda a quien configuró Supabase.

### En el otro móvil no aparecen los cambios

La sincronización no mezcla cambios automáticamente entre dos aparatos. Sube desde el móvil que tiene los datos con **«Subir copia a la nube ahora»** y después baja en el otro con **«Bajar copia de la nube» → «Bajar y reemplazar»**. Comprueba también que ambos usan la misma cuenta y que la automática está activada si esperabas subida sola.

### Aparece «Sin conexión · Datos locales activos»

Puedes seguir trabajando en local. Cuando vuelva internet, si la sincronización automática está activada, el siguiente cambio debería subir la copia; para estar seguro, sube a mano desde Ajustes.

### Cambié de móvil y VEXA está vacía

Los datos locales no pasan solos. Restaura la copia completa descargada o conecta la misma cuenta de sincronización y baja la copia de la nube.

---

## 23. Limitaciones de la versión actual

Para usar VEXA sin sorpresas, ten en cuenta:

1. **Acceso inicial de demostración:** correo, passkey y código no se comprueban de verdad.
2. **Sin avisos push propios:** las alarmas dependen del archivo `.ics` guardado en el calendario del móvil.
3. **Prueba de 15 días:** al terminar se cierran cámara/escáner y nuevas facturas/documentos en registros hasta activar VEXA Pro con la clave de compra en Ajustes. La activación es por dispositivo y la clave no viaja en la copia de seguridad.
4. **Edición limitada de registros:** no se puede cambiar concepto, importe, fecha, hora o categoría desde la ficha.
5. **OCR solo en fotos de gasto:** no lee PDF ni fotos de citas; puede equivocarse y hay que revisar.
6. **Repeticiones:** mensual crea 12 conjuntos en total y anual crea el actual más el del año siguiente; documentos solo en el primero.
7. **Salario sin historial mensual:** guarda la situación actual por persona, no una foto distinta de cada mes pasado.
8. **Autónomo estimado:** usa importes previstos del año actual y supone gastos fijos/cuotas/reservas iguales los 12 meses.
9. **Importe real de autónomo:** se guarda y muestra neto real, pero no alimenta la estimación.
10. **Sincronización por copia completa:** no fusiona cambios simultáneos; la última subida gana.
11. **Copia sin contraseña:** el archivo `.json` contiene datos sensibles y debe guardarse en sitio seguro.
12. **Botones de seguridad:** Passkey, 2 pasos, huella y dispositivos son de momento informativos o «próximamente». La activación de VEXA Pro con clave sí funciona.
13. **Borrados directos en Salario/Ajustes:** quitar gasto, cuota, reserva, ingreso, foto de recibo, persona o vehículo no pide confirmación.
14. **Totales de registros redondeados:** en Inicio, Calendario y Registros los importes de gastos se muestran en euros sin céntimos; en Salario sí se muestran con céntimos.

---

## 24. Índice rápido de botones

### Barra inferior

- **«Inicio»**
- **«Calendario»**
- **«Registros»**
- **«Salario»**
- **«Ajustes»**
- **«📖 Manual»** — pestaña de ayuda dentro de la aplicación.

### Inicio y nuevo registro

- **«SOS»**
- **+** — nuevo registro.
- **«← Cancelar»**
- **«Gasto / Factura»**
- **«Cita / Recordatorio»**
- **«Escanear factura con cámara»**
- **«Adjuntar foto de informe o receta»**
- **«Elegir foto de galería o PDF»**
- **«➕ Nueva categoría…»**
- **«➕ Escribir nombre…»**
- **«➕ Añadir coche o moto…»**
- **«Añadir»**
- **«Guardar»**
- **«Activar alarma en mi móvil con fecha…»**
- **«Continuar»**

### Cámara

- **«Repetir»**
- **«Usar foto»**
- **«Usar cámara nativa del móvil»**
- **«Abrir cámara del dispositivo»**

### Ficha de registro

- **«← Volver»**
- **«Cambiar»** / **«Añadir»** / **«Cerrar»**
- **«Abrir»**
- **«Quitar»**
- **«Hacer foto»**
- **«Elegir archivo»**
- **«Descargar»**
- **«Compartir»**
- **«Marcar como pagado»**
- **«Marcar como realizada»**
- **«Volver a marcar como pendiente»**
- **«Eliminar registro»**

### Calendario

- **«Mes»**
- **«Año»**
- **‹** — mes/año anterior.
- **›** — mes/año siguiente.

### Registros e historial

- **«Todos»**
- **«Gastos»**
- **«Citas»**
- **«Todas las personas»**
- **«Todos los vehículos»**
- **«Categoría»**
- **«Por mes»**
- **«Persona»**
- **«Vehículo»**
- **«Pendientes (número)»**
- **«Historial (número)»**
- **«Guardar PDF»**
- **«Informe de salud (PDF / Imprimir)»**
- **«Libro de mantenimiento (PDF / Imprimir)»**
- **«Informe»**
- **«Libro»**
- **«← Volver a Registros»**
- **«Cronológico (recientes)»**
- **«Por categoría»**
- **«Limpiar filtros»**
- **«Volver a pendiente»**
- **«+ Nuevo registro»**
- **«Imprimir / Guardar PDF»**

### Salario y autónomo

- **«+ Añadir»** — otra persona.
- **«💶 Salario»**
- **«🎪 Autónomo / negocio»**
- **«📋 Ver registro completo»**
- **«+ Nuevo ingreso»**
- **«🗑️ Quitar este ingreso»**
- **«+ Nuevo gasto fijo»**
- **«🗑️ Quitar este gasto»**
- **«+ Nueva cuota de compra»**
- **«✅ Ya pagué una cuota (quedan …)»**
- **«🗑️ Quitar esta cuota»**
- **«+ Nueva reserva»**
- **«🗑️ Quitar esta reserva»**
- **«📷 Hacer foto»**
- **«🖼️ Elegir de la galería»**
- **«🗑️ Quitar foto del recibo»**
- **«✕ Cerrar»** — cerrar foto ampliada.
- **«Por tipo»**
- **«Por fecha»**
- **«‹ Volver a Salario»**

### Ajustes, salud y vehículos

- **«🔑 Activar con mi clave»** (en Ajustes, cuadro «🔑 Activar VEXA Pro»)
- **«Instalar Vexa en el móvil»** / **«Instalar en iPhone / iPad»** / **«Cómo instalar la app»**
- **«Persona»**
- **«Mascota»**
- **«Añadir»**
- **«SOS»**
- **«Quitar»**
- **«Ficha de salud y emergencia»**
- **«Foto caja/receta»**
- **«Archivo / PDF»**
- **«Abrir»**
- **«Añadir vehículo»**
- **«Ficha del vehículo»**
- **«Passkey»**
- **«Verificación en 2 pasos»**
- **«Bloqueo con huella»**
- **«Dispositivos y sesiones»**
- **«Política de privacidad»**
- **«Eliminar mi cuenta y mis datos»**

### Copia y sincronización

- **«Descargar copia completa»**
- **«Restaurar copia completa»**
- **«Restaurar y reemplazar»**
- **«Cancelar»**
- **«Iniciar sesión»**
- **«Crear cuenta»**
- **«Subir copia a la nube ahora»**
- **«Bajar copia de la nube»**
- **«Bajar y reemplazar»**
- **«Sincronización automática»**
- **«Desconectar sincronización»**

### SOS

- **«Incluir mi ubicación GPS en el aviso»**
- **«Actualizar ubicación GPS»**
- **«Llamar a contacto (…)»**
- **«Enviar alerta SOS por WhatsApp»**
- **«Copiar datos de emergencia»**
- **«Ficha SOS copiada»**

---

## 25. Glosario sencillo

- **Adjunto:** foto o PDF guardado dentro de un registro o ficha.
- **Cita / Recordatorio:** algo que ocurre un día y hora; no suma como gasto.
- **Copia completa:** archivo único con todos los datos y documentos de VEXA.
- **Cuota:** pago mensual de una compra a plazos.
- **Documento:** foto o PDF guardado en VEXA.
- **Estimación:** cálculo aproximado con los importes previstos; no es una garantía.
- **Gasto fijo:** gasto que se repite cada mes.
- **Historial:** gastos ya pagados y citas ya realizadas o pasadas.
- **Importe previsto:** lo que un autónomo cree que va a ingresar.
- **Importe real:** lo que ingresó de verdad.
- **OCR / escáner:** lectura automática del texto de una foto.
- **PDF:** archivo que se puede imprimir o guardar como documento.
- **Pendiente:** gasto aún no pagado o cita aún no realizada.
- **Recibo:** justificante de un gasto, por ejemplo luz o agua.
- **Registro:** cada gasto, factura, cita o recordatorio guardado.
- **Reserva:** dinero apartado cada mes para un pago futuro.
- **Resto para gastar:** salario menos gastos fijos, cuotas y reservas.
- **Sincronización:** guardar la copia en la nube y bajarla en otro dispositivo.
- **.ics:** archivo de calendario que el móvil puede abrir para crear un evento con avisos.

---

### Resumen para empezar en 5 minutos

1. Entra marcando la casilla de mayor de 18 años y tocando **«Entrar con passkey»**.
2. En **Ajustes**, añade personas/mascotas y vehículos si los necesitas.
3. En **Inicio**, toca **+** y crea tu primer gasto o cita.
4. Si es factura, hazle foto con **«Escanear factura con cámara»** y revisa los datos.
5. Al guardar, activa la alarma `.ics` si quieres aviso del móvil.
6. En **Salario**, pon salario o ingresos de autónomo, gastos fijos, cuotas y reservas.
7. Añade fotos de recibos a luz, agua o compras a cuotas.
8. En **Ajustes → Copia de seguridad**, toca **«Descargar copia completa»** y guarda el archivo fuera del móvil.
