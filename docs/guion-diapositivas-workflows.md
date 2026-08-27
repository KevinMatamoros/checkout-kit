# Guion de exposición — Automatizando la vida de un cambio
### Edición enfocada en workflows · 17 diapositivas · 30 minutos

> Esta es la variante **centrada en Actions** del taller. Cubre los mismos once temas, pero
> la mitad del reloj se va a las paradas 04 y 05. La versión balanceada está en
> [`guion-diapositivas.md`](guion-diapositivas.md).
>
> - El texto en **citas (`>`)** es narración lista para leer casi literal. Ajústala a tu tono.
> - Los **⭐ momentos clave** son las cinco diapositivas que deben quedar grabadas. Si te quedas
>   sin tiempo, recorta cualquier otra antes que esas.
> - **La diapositiva 12 (la demo en vivo) es donde se te va el tiempo si un runner se encola.**
>   Ten el release anterior abierto en otra pestaña.
> - Las **notas del orador dentro del `.pptx` están en español** y traen las mismas
>   acotaciones, por si prefieres leerlas desde el modo presentador.

---

## Estructura

| Bloque | Diapositivas | Tiempo |
|---|---|---|
| Apertura — dónde está el trabajo manual | 1–2 | 2 min |
| Deshacer — la rampa de entrada | 3–4 | 4 min |
| Fusionar, y volver el CI una compuerta | 5 | 3 min |
| El tag como disparador | 6 | 3 min |
| **Actions: anatomía, triggers, runs legibles** | **7–9** | **6 min** |
| **La cadena, y verla correr** | **10–12** | **5 min** |
| Secretos y secret scanning | 13–14 | 3 min |
| Cuatro automatizaciones para mañana | 15 | 2 min |
| Dónde se documenta todo esto | 16 | 1 min |
| Cierre | 17 | 1 min |

**Total:** 30 min. Q&A fuera del reloj.

**Qué cambió respecto a la edición balanceada:** el bloque de deshacer perdió 4 minutos y el
de documentar 1; Actions ganó 3 y la cadena de automatización ganó 5. Fusionar ahora se
argumenta desde *volver el CI obligatorio*, no desde la estética de la historia.

---

## La columna vertebral

Cada diapositiva debe estar respondiendo la misma pregunta de fondo: **¿qué parte de esto
debería seguir haciendo una persona?**

Las diapositivas 1 a 6 construyen algo que vale la pena automatizar. De la 7 a la 15 lo
automatizan. Si un bloque empieza a sentirse como un tutorial de Git, te desviaste: regrésalo
al workflow.

---

## Diapositiva 1 · Portada

> "Levanten la mano: ¿quién tiene hoy un workflow de Actions corriendo en su repo principal?
> *(pausa)* ¿Y quién ha abierto alguna vez la pestaña Settings de ese repo? *(pausa)*"
>
> "Esa diferencia entre las dos manos es este taller."
>
> "Vamos a seguir un solo cambio desde tu editor hasta un release publicado. En el camino
> quiero que vayan notando cuánto de esto no debería estar haciéndolo una persona. Todo lo
> que van a ver está corriendo ahora mismo en un repositorio real que pueden clonar antes de
> irse."

**Hacer:** 20 segundos para presentarte. Preguntas al final.

---

## Diapositiva 2 · Dónde está el trabajo manual

Las seis paradas, cada una etiquetada **A MANO** o **AUTOMÁTICO**.

> "Seis paradas en la vida de un cambio. Cuatro dicen a mano y dos dicen automático — y al
> terminar el día tres de las manuales van a haber encogido."
>
> "Deshacer, fusionar y etiquetar son la rampa de entrada. Necesitas historia limpia y tags
> honestos antes de que automatizar valga algo. Pero el premio está en las paradas 04 y 05, y
> ahí es donde se va la mitad de nuestro tiempo."

---

## Diapositiva 3 · reset ⭐ *(rampa — no te detengas)*

**Hacer:** escribe `git reset --soft HEAD~3` en vivo sobre `feature/loyalty-discount`.

> "Tres commits que dicen `wip`, `wip 2 forgot the label`, `ok now`. El código está bien —
> los tests pasan. El problema es la *historia*. Soft-reset, un commit, diez segundos."

**Preguntar:** *"¿Quién había usado `--soft` antes?"* Normalmente muy pocas manos.

---

## Diapositiva 4 · revert y reflog ⭐

**Hacer:** rompe la línea del impuesto en `src/cart.js`, commitea, corre los tests, revierte.

> "Dos tests se ponen rojos, y el segundo es el interesante: en una orden totalmente
> descontada el cliente ahora paga impuesto sobre algo que le salió gratis. Un operando mal,
> dos formas distintas de estar mal."
>
> "`revert` no borra nada. La historia conserva el error *y* su corrección — que es
> exactamente por qué es la única opción segura en una rama que otros ya bajaron."

**La regla, dicha una vez y clara:** lo privado se reescribe; lo público se corrige agregando.

---

## Diapositiva 5 · Fusionar, y el ajuste que importa

> "Tres botones, tres historias distintas. Mi recomendación y la asumo: equipo de producto
> con PRs de uno a tres días, squash."
>
> "Pero la línea que importa hoy es el segundo checkbox. **Tu CI puede ser perfecto y seguir
> siendo decoración.** Hasta que actives *Require status checks to pass*, cualquiera puede
> mergear en rojo. Ese ruleset es lo que convierte un workflow de reporte en compuerta."

**Hacer:** muéstralo en vivo. Son tres checkboxes.

---

## Diapositiva 6 · El tag como disparador

> "Reencuadren el tag. No es papeleo: es el **evento que arranca el release**."
>
> "Por eso usamos `npm version` y no `git tag` a mano: bumpea `package.json` y etiqueta en un
> solo paso, así los dos no se pueden desincronizar. Eso es lo que le permite al workflow
> verificar que coinciden."
>
> "Y: `git push` no sube tus tags. Etiquetas, pusheas, te vas por un café, y el tag sigue en
> tu laptop."

---

## ⭐ Diapositiva 7 · Anatomía

> "Tres niveles, ni uno más: workflow, jobs, steps. **Los jobs corren en paralelo, cada uno
> en su propia máquina limpia**, y no ven el sistema de archivos del otro. Los steps corren
> en secuencia dentro de una máquina y la comparten."
>
> "Dos palabras y ya pueden leer cualquier workflow del mundo: **`uses` es una acción que
> alguien ya escribió, `run` es un comando de shell.** Todo lo demás es configuración."

**Hacer:** señala físicamente cada nivel. Después la matriz — esas dos líneas producen dos
jobs, y se ven las dos cajas corriendo lado a lado en la pestaña Actions del repo.

---

## ⭐ Diapositiva 8 · Los cinco triggers

> "Elegir el trigger *es* la decisión de diseño. El resto del archivo es plomería."

Cuéntalos con los dedos. Y aterriza en el último:

> "`workflow_dispatch` es lo más infravalorado de Actions. Todo equipo tiene un script que
> solo una persona sabe correr. Ponlo detrás de un dispatch y se vuelve un botón auditable,
> con registro de quién lo pulsó y qué pasó."

---

## ⭐ Diapositiva 9 · Haz que la corrida se explique sola

El slide que casi todas las charlas de Actions se saltan, y el que decide la adopción.

> "La pestaña Actions es donde tu equipo se va a encontrar con tu workflow. Si cada paso se
> titula con un comando de shell crudo y la corrida se llama 'Release', nadie aprende nada de
> ahí: solo ve rojo o verde."
>
> "Nombra cada paso. Usa `run-name` para que la lista de corridas se pueda leer. Y escribe un
> job summary: es markdown que agregas a `$GITHUB_STEP_SUMMARY`, y se renderiza arriba de la
> página del run."

**Hacer:** abre cualquier run de `checkout-kit`. Cada paso tiene nombre, y el resumen explica
el trigger, la ref, la versión de Node y para qué servía cada guardarraíl.

---

## ⭐ Diapositiva 10 · La cadena — **esta es la charla**

> "Cuatro archivos de configuración pequeños que se pasan la posta. Abres un PR que toca
> `src/` — el labeler lo etiqueta `feature`. Haces squash-merge, así el título del PR se
> vuelve el mensaje del commit. Empujas un tag. El workflow de release lee todos los PRs
> mergeados desde el último tag, los agrupa por etiqueta y publica las notas."
>
> *(pausa)*
>
> "Nadie escribió un changelog. Nadie se acordó de hacerlo."
>
> "Así se ve automatizar lo repetitivo de verdad. No un workflow brillante: piezas pequeñas
> que componen."

**Hacer:** muestra los cuatro archivos, y después el release `v1.0.0` real construido por esto.

---

## Diapositiva 11 · release.yml línea por línea

Los dos detalles que cuestan media hora si nadie te los dice:

> "**`fetch-depth: 0`** — checkout trae un solo commit por defecto. Las notas generadas
> caminan hacia atrás hasta el tag anterior. Sin eso, tus notas salen vacías y no tienes idea
> de por qué. Es la razón número uno de notas de release en blanco."
>
> "**`contents: write`** — sin eso el token es de solo lectura y `gh release create` falla."

Y después el punto de diseño:

> "Dos guardarraíles: los tests deben pasar, y el tag debe coincidir con `package.json`. Esos
> chequeos viven en el workflow, no en un runbook que nadie lee a las seis de la tarde de un
> viernes."

---

## Diapositiva 12 · Verlo pasar ⏱

**Hacer:** corre los dos comandos, cambia a la pestaña Actions y **cállate**.

Narra solo los hitos: arrancó solo · corriendo los tests · verificando el tag · ahí está el
release, con notas que nadie escribió.

> **Red de seguridad:** ten el release anterior abierto en otra pestaña. Si el runner se
> encola, cámbiate a ella. Nunca dejes que la cola de GitHub se coma tus últimos cinco minutos.

---

## Diapositiva 13 · Secretos

> "`GITHUB_TOKEN` es el interesante: siempre existe, se crea al arrancar el job y se destruye
> al terminar. Este repo tiene un pipeline de release completo con **cero secretos guardados.**"
>
> "Y la que cuesta una tarde: los secrets **no** llegan a workflows disparados por PRs desde
> forks. Es a propósito, no es un bug — si no, cualquiera podría abrir un PR que imprima tus
> tokens."

---

## ⭐ Diapositiva 14 · Secret scanning — cuenta la historia

*(pausa, cambia el tono)*

> "El primer push de este repositorio fue **rechazado**. El contenido bloqueado era el string
> de ejemplo dentro de nuestra propia demo de secret scanning. La herramienta se disparó con
> el material escrito para enseñarla."
>
> "Nada se filtró — los commits nunca llegaron a GitHub. Pero aquí está la decisión que
> importó. El mensaje de rechazo ofrece una URL que desbloquea el push. No la usamos. La
> historia nunca se había empujado, así que era privada, así que la reescribimos. Esa es la
> regla del primer bloque, aplicada bajo presión."
>
> "Y después la que hay que guardarse: **rota primero, limpia después.** Borrar el commit no
> invalida el token. Asume que fue clonado, forkeado, cacheado o indexado."

**Hacer:** apúntalos al postmortem completo en la wiki del repo.

---

## Diapositiva 15 · Cuatro para mañana

> "Ninguna de estas necesita que escribas YAML desde cero. Dependabot es un solo archivo de
> configuración — abrió cuatro PRs en este repo en menos de un minuto de hacerse público."

Cierra el bloque con el ruleset:

> "Y un ajuste. Todo lo que construimos hoy es opcional hasta que *Require status checks to
> pass* esté activo."

---

## Diapositiva 16 · Dónde se documenta

Un minuto. La regla, aplicada al material de hoy:

> "Lo que describe al código va en `/docs`, para que se revise en el mismo PR — por eso el
> índice de workflows vive junto a los workflows. El proceso y el contexto van en la wiki: el
> runbook de release, el postmortem del incidente."

Y la advertencia que no es opcional:

> "Un gist marcado como *secret* **no es privado**. Es un enlace no listado. Cualquiera con la
> URL lo abre — sin cuenta, sin sesión."

---

## Diapositiva 17 · Cierre

> "Tres frases y los dejo ir."
>
> "Uno: lo privado se reescribe, lo público se corrige agregando."
> "Dos: un workflow solo es una compuerta cuando el ruleset lo dice. Todo lo demás es un reporte."
> "Tres: si lo hacen dos veces a mano, es un workflow."
>
> *(pausa)*
>
> "Lo que me gustaría que se lleven no es ningún workflow en particular. Es que **cuatro
> archivos de configuración pequeños, ninguno de ellos brillante, encadenados producen un
> release que se documenta solo.** Ese es todo el truco."

**Hacer:** comparte el link del repo **antes** de abrir Q&A.

---

## 🎤 Q&A — preguntas que van a caer

| Pregunta | Respuesta corta |
|---|---|
| *"¿Actions cuesta?"* | Gratis e ilimitado en repos públicos; minutos incluidos por plan en privados, y se cobra el excedente. |
| *"¿Cómo pruebo un workflow sin hacer 20 commits?"* | `act` en local, o `workflow_dispatch` en una rama de pruebas. |
| *"¿Puedo reusar un workflow entre repos?"* | Sí — reusable workflows (`workflow_call`) y composite actions. Empieza copiando; extrae cuando tengas tres. |
| *"¿Cómo paso datos entre jobs?"* | Outputs de job para valores chicos, `actions/upload-artifact` para archivos. Los jobs no comparten nada más. |
| *"¿Por qué mi workflow programado no corrió a las 06:00?"* | Cron corre solo en la rama por defecto, y GitHub encola bajo carga. Significa "a las 06:00 o después". |
| *"¿Cómo revierto un merge?"* | `git revert -m 1 <sha>`. Si luego re-mergeas, Git la considera integrada — hay que revertir el revert. |
| *"¿Puedo exigir aprobación humana antes de un deploy?"* | Un environment con required reviewers. El job se pausa hasta que alguien le dé clic. |
