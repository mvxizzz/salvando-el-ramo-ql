# Salvando el ramo Q L: diseño

Fecha: 2026-12-14. Autor: Maximiliano Mella (ayudante de Bases de Datos, UDD). Estado: listo para aprobación (revisado por un constructor).

## 1. Intención y por qué

Una página web gratuita para que los estudiantes de Bases de Datos repasen cada clase y ejerciten de forma guiada.

Es un gesto, no un portafolio. Maximiliano cursó el ramo y nunca tuvo material hecho con cariño. Lo que más le costó fue el **modelamiento entidad-relación**: leer un enunciado, extraer entidades, atributos y relaciones, y dibujarlo bien. No existía nada para practicarlo; se preparó solo con IA. La página tiene que ser lo que a él le faltó.

Su tesis, que la página transmite: el 70 % del ramo es comprensión lectora y lógica. Las consultas son "inglés y saber cómo llegar a los datos".

Esta versión es un prototipo para el profesor del ramo. Si le da la ayudantía, el profesor decide después con qué método seguir. Plazo: unos 3 meses (marzo 2027).

## 2. Quién lo usa y cuándo

- Estudiantes de Ingeniería Civil Informática, segundo año. Casi todos ya programan (Python).
- Dispositivos: notebook y celular.
- Momento principal: estudiar para certámenes y controles. Secundario: repasar la clase de la semana.
- Lo que deben sentir tras 20 minutos: que les sirvió, que aprendieron y ejercitaron.

## 3. Objetivos, no objetivos y anti-objetivos

**Objetivos**
- Cubrir el ramo completo, en el orden de la calendarización, con teoría resumida y ejercicios guiados.
- Hacer del modelamiento ER el punto más cuidado: el ejercicio estrella "Del enunciado al modelo".
- Funcionar bien en celular y sin conexión después de la primera visita.
- Sonar a Maximiliano, no a un sistema.

**No objetivos (v1)**
- Ejecutar SQL. El ramo usa MySQL y no hay MySQL confiable en el navegador. Queda preparado para agregar un editor (sql.js) después.
- Dibujar diagramas ER a mano libre.
- Cuentas, servidores, bases de datos alojadas, analítica.
- Ocultar soluciones de verdad: el candado es visual y un estudiante curioso lo salta. Aceptado.

**Anti-objetivos (aunque funcione, sería un fracaso si...)**
- Se ve "vibecodeada" o "sin cariño": genérica, intercambiable, panel de sistema gris.
- Copia láminas o ejercicios del profesor. Todo el contenido es original.
- Tiene ejercicios con respuestas incorrectas: destruye la confianza de inmediato.

## 4. Restricciones

- 100 % gratis y estático. Sin servidor, sin cuentas, sin analítica.
- Progreso solo en el navegador del estudiante.
- Español. Sintaxis **MySQL 8** en todo el SQL (`DELIMITER`, `DECLARE ... CURSOR`, `CREATE TRIGGER ... FOR EACH ROW`). No se menciona T-SQL, aunque la calendarización use esa palabra.
- Notación ER: **pata de gallo con tablas PK/FK**, la misma del ejercicio de ayudantía de Maximiliano.
- Maximiliano trabaja en Windows (PowerShell).
- Los materiales en `C:\UDD\Weas X\BD` sirven solo para conocer el alcance y el orden. No se copia nada de ellos.

## 5. Enfoques considerados

| Enfoque | A favor | En contra |
|---|---|---|
| **A. Astro + Markdown + datos YAML (elegido)** | Teoría como HTML liviano. Ejercicios validados con esquema: un error rompe la compilación. Interactividad solo en "islas". Un editor SQL futuro es otra isla. | Hay que aprender Astro (curva baja). |
| B. Vite + React SPA | Modelo mental simple. | Todo es JS, más pesado en celular, sin validación de contenido por defecto. |
| C. HTML/JS sin build | Cero herramientas. | 12 módulos duplicados, sin validación, se desordena rápido. |

Descartados de entrada: Docusaurus, VitePress y Quarto. Tienen cara de sitio de documentación y pelean con los ejercicios interactivos.

**Por qué A:** con más de 120 ejercicios, lo que más va a fallar es el contenido, no el código. La validación con esquema y los chequeos automáticos son la red de seguridad. Maximiliano eligió A.

Despliegue: **GitHub Pages** vía GitHub Actions. Gratis, el repositorio se puede traspasar al profesor y cada push publica.

Repositorio: `mvxizzz/salvando-el-ramo-ql`, URL `https://mvxizzz.github.io/salvando-el-ramo-ql/`. El prefijo de ruta vive en una sola variable de configuración. Si el repositorio se renombra, basta cambiar esa variable. El progreso de los estudiantes no se pierde, porque `localStorage` depende del dominio (`mvxizzz.github.io`) y no de la ruta. La URL anterior sí deja de funcionar.

## 6. Lo decidido

### 6.1 Contenido y orden (12 módulos)

Sigue la calendarización del ramo. Los números de semana son los del plan 2025-2; las fechas reales salen de `calendario.yaml`.

| Unidad | Módulo | Semana |
|---|---|---|
| I. Introducción | 1. Qué es una base de datos (SGBD, relacional vs no relacional) | 1 |
| II. Modelamiento | 2. Modelo entidad-relación (del enunciado al modelo) | 2-3 |
| | 3. Normalización (1FN a 5FN, con BCNF) | 4-5 |
| III. SQL nivel I | 4. DDL: crear, alterar y borrar (BD, tablas, relaciones, índices, usuarios) | 8 |
| | 5. DML: INSERT, UPDATE, DELETE | 9 |
| | 6. Consultas con SELECT (filtros, orden, conjuntos) | 9 |
| | 7. Subconsultas | 9-10 |
| | 8. Funciones agregadas y GROUP BY / HAVING | 10 |
| | 9. Upserts, vistas y permisos (DCL: GRANT) | 10 |
| IV. SQL nivel II | 10. Cursores | 12 |
| | 11. Triggers | 12-13 |
| | 12. Variables, control de flujo, funciones y procedimientos | 14-16 |

Los certámenes aparecen en el mapa como hitos, sin módulo.

Cursores, triggers y procedimientos reciben **más andamiaje** (más ejercicios de lectura de código, pasos más pequeños). Ahí es donde más se pierden los estudiantes.

### 6.2 Desbloqueo por fecha

- Fechas en `calendario.yaml`. Cada semestre se cambia solo ese archivo.
- El mapa muestra el ramo completo. Los módulos futuros aparecen bloqueados con su fecha de apertura ("Se abre el lun 22-09").
- Un módulo abierto no se vuelve a cerrar.
- `?vista=completa` en la URL abre todo (para el profesor y para revisar).
- La fecha se evalúa en el navegador del estudiante, con la zona horaria de Chile (`America/Santiago`) y apertura a las 00:00 del día indicado.

### 6.3 Tipos de ejercicio

1. **Opción múltiple** (una o varias correctas).
2. **Completar** una sentencia SQL (huecos con opciones o texto corto normalizado).
3. **Ordenar** las líneas de una sentencia o los pasos de un proceso. En celular, con botones subir y bajar además de arrastrar.
4. **Predecir el resultado** de una consulta sobre tablas que se muestran.
5. **Del enunciado al modelo (ejercicio estrella, módulo 2):**
   1. El estudiante lee un caso corto y original.
   2. Toca palabras o frases y las marca como entidad, atributo o relación.
   3. La página compara con la solución y explica cada diferencia.
   4. Elige la PK de cada entidad y la cardinalidad de cada relación.
   5. Ve el diagrama de pata de gallo armado desde sus propias marcas, al lado del diagrama esperado.
6. **Elegir PK y cardinalidades** sobre un modelo dado (variante corta del anterior).
7. **Normalización paso a paso:** dada una tabla, identificar dependencias y elegir la descomposición correcta en cada forma normal.

Todo tipo de ejercicio se define como dato. El renderizador está separado del contenido, así que un tipo futuro `sql-editor` es solo un componente y un esquema nuevos.

### 6.4 Ayuda guiada

- Hasta 2 pistas por ejercicio, pedidas por el estudiante.
- Solución visible después de 2 intentos fallidos.
- Explicación siempre, también si acierta.
- Cada distractor tiene **su propia explicación**: por qué alguien elegiría esa respuesta y qué confunde (por ejemplo, `<` vs `<=`, `AND` vs `OR`, `ORDER BY` sin `DESC`).
- Los ejercicios de un módulo se resuelven en cualquier orden.

### 6.5 Avance y repaso

- Un módulo queda "dominado" con 80 % de aciertos al primer intento.
- **Mis errores:** reúne los ejercicios fallados de todos los módulos.
- **Modo certamen** (propuesto por Claude, sin objeción): el estudiante elige módulos abiertos y practica una mezcla aleatoria. Sin pistas hasta terminar.

### 6.6 Datos guardados

- `localStorage`, con clave versionada. Solo respuestas, aciertos, intentos y fechas. Ningún dato personal.
- Botones: exportar progreso (archivo JSON), importar y borrar todo (con confirmación).
- Si `localStorage` no está disponible (modo privado estricto), la página funciona igual y avisa que el progreso no se guardará.

### 6.7 Base de datos de ejemplo

- Los módulos de SQL (4 a 12) usan **una sola BD ficticia y original** de 5 a 6 tablas, para que el estudiante no aprenda un esquema nuevo cada semana. El dominio exacto queda al constructor; el prototipo de diseño usó una tabla `libro`.
- El módulo 2 (modelamiento) usa **muchos casos cortos y distintos**, porque practicar la lectura de enunciados variados es el objetivo.

### 6.8 Voz

- Mezcla de tú y ustedes. Un poco de humor. Sin chilenismos.
- Cada módulo abre con una nota corta de Maximiliano en primera persona ("aquí me costó...").
- Notas al margen: "esto cae siempre", "error típico", "si llegaste cansado, haz solo los 3 primeros".
- Mensajes de error como un compañero, no como un sistema.
- Frase de Maximiliano para antes del certamen: "Confía en ti y en tu mente: la clave para pasar este ramo no es saber más, sino entender lo que te plantean y responder siempre pensando en la lógica."
- Analogías con Python cuando ayuden.

### 6.9 Aspecto

- Nombre: **Salvando el ramo Q L**.
- Estructura de inicio: **mapa del semestre** por unidades, con la semana actual destacada y los candados con su fecha.
- La maqueta Almanac (`diseno/`) fue **rechazada** por "vibecodeada y sin cariño". Sirve solo como referencia de estructura (mapa como tabla y pantalla de ejercicio), no de estilo.
- Reglas obligatorias: la baseline anti-vibecode de las instrucciones globales (color 70/20/10, sin íconos en cajitas ni emojis, sin serif por defecto, sin glassmorphism, degradados ni sombras decorativas, sin tarjetas anidadas, jerarquía clara, animación solo con propósito).
- El cariño viene de la voz, las notas al margen y el material hecho para este ramo, no de adornos.
- Flujo de diseño: rediseño con Hallmark, auditoría con Impeccable y transiciones con transitions.dev solo donde informen estado.
- Accesibilidad WCAG 2.2 AA: teclado completo, lector de pantalla, contraste, modo oscuro y nunca solo color para correcto/incorrecto.

## 7. Forma de los datos (esbozo)

```
src/content/
  calendario.yaml          # fechas de apertura por módulo, hitos de certámenes
  modulos/<slug>/
    teoria.md              # resumen de la clase + nota de Maximiliano
    ejercicios.yaml        # lista de ejercicios del módulo
  bd-ejemplo/
    esquema.sql            # DDL MySQL de la BD ficticia
    datos.sql              # datos de ejemplo
```

Ejercicio (campos comunes): `id` estable, `tipo`, `enunciado`, `pistas[0..2]`, `explicacion`, `revisado: bool`, más los campos propios del tipo (por ejemplo, `opciones[{texto, correcta, porque}]`).

Progreso: `{ version, ejercicios: { <id>: { intentos, acertadoPrimerIntento, ultimaFecha } } }`. Los `id` nunca se reutilizan, así una edición de contenido no corrompe el progreso guardado.

## 8. Chequeos automáticos (la red de seguridad)

- La compilación falla si un ejercicio no cumple su esquema.
- La compilación lista los ejercicios con `revisado: false`.
- Los ejercicios de "predecir resultado" y "completar" se **verifican ejecutando la consulta** en un script de prueba contra la BD de ejemplo. Se usa MySQL real (por ejemplo, en Docker) si está disponible; si no, SQLite marcando los casos con sintaxis solo de MySQL.
- Linter de diseño (sloplint de Hallmark) y auditoría de accesibilidad en CI.

## 9. Casos raros

- Un estudiante adelanta el reloj o usa `?vista=completa`: ve todo. Aceptado.
- Contenido editado después de que alguien respondió: el progreso se mantiene por `id`; los ejercicios eliminados se ignoran.
- Importar un archivo de progreso corrupto o de otra versión: se rechaza con un mensaje claro, sin borrar el progreso actual.
- Pantallas de 320 px: sin scroll horizontal, salvo dentro de tablas y bloques de código.
- Sin conexión en la primera visita: no carga. Después, los módulos ya visitados funcionan sin red.
- Semestre sin calendario cargado: todo queda abierto y se avisa.

## 10. Criterios de "listo" (propuestos, a aprobar)

1. Los 12 módulos tienen teoría y al menos 10 ejercicios originales cada uno. El módulo 2 tiene además al menos 8 casos de "Del enunciado al modelo".
2. Cada ejercicio tiene al menos 1 pista, una explicación y una explicación por distractor. La compilación lo exige.
3. El 100 % de los ejercicios está marcado `revisado: true` por Maximiliano.
4. Todos los ejercicios de "predecir resultado" y "completar" pasan la verificación automática.
5. Celular: a 360 px no hay scroll horizontal, y cada tipo de ejercicio se completa con el dedo y con teclado.
6. Lighthouse móvil: accesibilidad ≥ 95 y rendimiento ≥ 90 en el mapa y en una pantalla de ejercicio.
7. El progreso sobrevive a recargar, cerrar el navegador y exportar/importar entre dos dispositivos.
8. Cambiar una fecha en `calendario.yaml` abre o cierra el módulo correspondiente. `?vista=completa` abre todo.
9. Después de la primera visita, un módulo ya visitado carga en modo avión.
10. Auditoría de Impeccable sin hallazgos críticos contra la baseline anti-vibecode.
11. Prueba con 3 beta testers de Maximiliano que no vieron la página: cada una dice qué hacer en la primera pantalla y resuelve un caso de modelamiento sin ayuda.
12. Desplegado en GitHub Pages con un enlace público.

## 11. Entregas

| Tanda | Contenido | Termina con |
|---|---|---|
| Mes 1 | Esqueleto completo, rediseño visual aprobado, módulos 1 a 3 (incluido el ejercicio estrella) | Enlace público para mostrar avances |
| Mes 2 | Módulos 4 a 9 | Enlace actualizado |
| Mes 3 | Módulos 10 a 12, modo certamen, pulido, pruebas en celular y con personas | Criterios de la sección 10 cumplidos |

Claude redacta los borradores de contenido; Maximiliano revisa y aprueba cada ejercicio. Ese es el cuello de botella del plan.

**Ritmo de revisión (decidido):** Claude entrega un módulo a la vez. Maximiliano lo revisa en menos de una semana. El siguiente módulo empieza cuando el anterior está aprobado.

## 12. Decisiones de Claude tras la revisión del constructor

Maximiliano puede corregir cualquiera de estas.

- **Verificación con MySQL real.** CI (GitHub Actions) levanta un contenedor MySQL 8 gratuito y ejecuta todos los ejercicios verificables, incluidos cursores, triggers y procedimientos. SQLite no se usa. Localmente, Docker es opcional.
- **"Predecir el resultado" con efectos** (triggers, procedimientos, cursores): el ejercicio muestra las tablas antes, la sentencia que se ejecuta y pregunta por el estado de una tabla después. El dato guarda `antes`, `accion` y `despues`; CI ejecuta `accion` y compara contra `despues`.
- **Diagrama de pata de gallo:** el del estudiante se compara con el esperado **por contenido** (tablas, columnas, PK, FK, cardinalidades), nunca por posición. Soporta 1:1, 1:N y N:M; una N:M se dibuja como tabla intermedia, porque la notación es de tablas. Entidades débiles: sí, como PK compuesta. Herencia: fuera de v1.
- **Respuestas alternativas en "Del enunciado al modelo":** cada solución tiene una versión canónica y una lista de alternativas aceptadas, cada una con su explicación ("también vale si..."). Se califica elemento por elemento: el estudiante ve qué acertó, qué le faltó y qué sobró. "Dominado" cuenta un caso como acertado si llega al 80 % de los elementos.
- **Calendario:** hasta tener la calendarización real se usan fechas provisionales (un semestre que parte en marzo 2027). La demo al profesor se hace con `?vista=completa`.
- **Licencia:** código MIT; contenido CC BY-NC-SA 4.0, con autoría de Maximiliano. Permite que el profesor lo use y lo adapte, pero no que se venda.

## 13. Queda al constructor

- Estructura interna de componentes y nombres de archivos.
- Algoritmo de distribución del diagrama de pata de gallo (las posiciones pueden venir en el dato del ejercicio).
- Dominio y esquema exactos de la BD de ejemplo de SQL.
- Implementación del modo sin conexión (service worker).
- Si la marca de palabras en "Del enunciado al modelo" es por palabra o por frase seleccionable.
