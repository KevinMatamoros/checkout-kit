# Guion de exposición — Git Beyond the Basics II: GitHub de punta a punta
### Script diapositiva por diapositiva · 17 slides · 30 min exactos

> **Cómo usar este guion:**
> - El texto en **citas (`>`)** es narración lista para leer casi literal. Ajústala a tu tono.
> - Las **acotaciones** indican qué demostrar, qué preguntar y cuándo pausar.
> - **🎤 Preguntas al público:** úsalas si baja la energía o si vas adelantado.
> - Los **⭐ momentos clave** son las 6 slides que deben quedar grabadas. Si te quedas sin tiempo, recorta cualquier otra antes que estas.
> - **El amortiguador es la slide 7 (el reto).** Si vas atrasado, conviértela en demo tuya de 45 segundos.

---

## Estructura

| Bloque | Slides | Tiempo |
|--------|--------|--------|
| Apertura | 1–2 | 2 min |
| 1 · Deshacer sin miedo | 3–7 | 8 min |
| 2 · Fusionar | 8–9 | 4 min |
| 3 · Etiquetar y publicar | 10–11 | 4 min |
| 4 · Automatizar | 12–15 | 8 min |
| 5 · Documentar | 16 | 2 min |
| Cierre | 17 | 2 min |
| **Q&A** | — | *aparte* |

**Total:** 30 min netos. Deja 5 min de Q&A fuera del reloj.

---

## Diapositiva 1 · Portada
**Apertura**

### Narración

> "Buenos días. Antes de nada, una pregunta con la mano levantada: **¿quién ha hecho `git reset --hard` y ha sentido ese silencio de dos segundos justo después?** *(pausa, mira alrededor)* Perfecto. Todos aquí somos amigos entonces."
>
> "Los próximos 30 minutos **no son un tour de comandos de Git**. Son el seguimiento de **un solo cambio**: desde que lo escribes en tu máquina hasta que llega a producción, versionado, publicado y documentado. Y en esa ruta hay seis decisiones que la mayoría de los equipos toma por costumbre en vez de por criterio."
>
> "Eso es lo que venimos a arreglar hoy."

### Hacer
- Preséntate en 20 segundos. Este workshop es corto: no gastes más.
- Establece el pacto: **preguntas al final**, porque en 30 minutos una interrupción larga se come un bloque entero.

### Transición
> "Este es el mapa."

---

## Diapositiva 2 · El mapa del cambio
**Apertura**

```
   DESHACER        FUSIONAR        ETIQUETAR      PUBLICAR      AUTOMATIZAR    DOCUMENTAR
  checkout · reset  merge/squash/    tag anotado    Release       Actions +      Wiki +
  revert · reflog   rebase-merge     + SemVer       en GitHub     secrets        Gist
```

### Narración

> "Seis estaciones. Y fíjense en algo: solo la primera es *Git*. Las otras cinco son **GitHub**, y ahí está el punto del taller."
>
> "Porque casi todos usamos GitHub como 'el lugar donde subo el código'. Y GitHub es en realidad el motor de integración, de versionado, de automatización y de conocimiento del equipo. Lo que vamos a ver hoy son, literalmente, **30 líneas de YAML y cinco casillas en Settings**. Esa es toda la diferencia entre un equipo que pelea con Git y uno que no."

### 🎤 Preguntas al público
1. *"¿Cuántos de ustedes tienen un workflow de Actions corriendo hoy en su repo principal?"*
2. *"¿Y cuántos han entrado alguna vez a la pestaña Settings de su repo?"* — la brecha entre las dos manos es tu justificación del taller.

### Transición
> "Empecemos por lo más urgente: cuando algo salió mal."

---

## Diapositiva 3 · Las tres áreas · `switch` y `restore`
**Bloque 1**

```
 working directory  →  staging (index)  →  repositorio
     tus archivos         git add            git commit
                    + HEAD = "dónde estoy"
```

```bash
git switch rama            git restore app.js
git switch -c nueva        git restore --staged app.js
git switch -               git restore --source=HEAD~2 app.js
```

### Narración

> "Todo comando de deshacer se vuelve obvio cuando sabes **qué área toca**. Tres áreas y un puntero. Eso es Git."
>
> "Y aquí la primera noticia útil del día: **`git checkout` está roto por diseño**. Hacía dos trabajos completamente distintos —cambiar de rama y restaurar archivos— y esa es la causa de la mitad de la confusión de Git en el mundo. Desde la versión 2.23 están separados en dos comandos: **`switch` para ramas, `restore` para archivos.**"
>
> "Si mañana solo cambian un hábito de este taller, que sea este. `git restore --staged` en vez de `git reset` para sacar del staging. Un comando que dice lo que hace."

### Hacer
- Demo en vivo: `git restore --staged` vs `git restore` sobre el mismo archivo, mostrando `git status` entre medio.
- Menciona **detached HEAD** en 10 segundos: *"no es un error, es 'estoy mirando el pasado'. Se sale con `git switch -`."*

### Transición
> "Eso es para archivos. ¿Y cuando el problema ya es un commit?"

---

## ⭐ Diapositiva 4 · `reset`: los tres modos
**Bloque 1**

| Modo | HEAD | Staging | Archivos |
|---|:-:|:-:|:-:|
| `--soft` | ✔ | — | — |
| `--mixed` *(default)* | ✔ | ✔ | — |
| `--hard` | ✔ | ✔ | ✔ |

### Narración

> "`reset` mueve el puntero de tu rama hacia atrás. Lo único que cambia entre los tres modos es **hasta dónde arrastra a las otras dos áreas**. Léanlo así: soft mueve solo la rama; mixed además limpia el staging; hard además pisa tus archivos."
>
> "El caso estrella, y el que van a usar mañana:" *(escríbelo en vivo)*
>
> ```
> git reset --soft HEAD~3
> git commit -m "feat(perfil): agrega pantalla de perfil"
> ```
>
> "Tenías tres commits que decían `wip`, `wip 2` y `ya sirve`. Los tres desaparecen, **sus cambios quedan en el staging**, y haces un commit decente. Eso es un squash sin tocar rebase interactivo. Diez segundos."
>
> "Y la advertencia: **`--hard` es el único que puede perder trabajo de verdad.** El reflog te salva commits, pero no te salva un working directory sucio. Si tienen dudas antes de un `--hard`: `git stash -u` primero, y duermen tranquilos."

### Hacer
- **Escribe el `reset --soft` en vivo** en el repo sandbox. Muestra `git log --oneline` antes y `git status` después. Este es el momento "ah, claro" del bloque.

### 🎤 Pregunta
*"¿Quién había usado `--soft` alguna vez?"* — normalmente muy pocas manos. Es tu mejor regalo del bloque.

### Transición
> "Perfecto para lo tuyo. Pero, ¿y si ese commit ya está en `main`?"

---

## ⭐ Diapositiva 5 · `revert` y la regla de oro
**Bloque 1**

> ### `reset` reescribe → historia que **nadie más tiene**
> ### `revert` agrega → todo lo que **ya está en `main`**

```bash
git revert <sha>              git revert -m 1 <sha-merge>
```

### Narración

> "`revert` no borra nada. **Crea un commit nuevo cuyo contenido es el inverso del original.** La historia queda intacta, con el error y con su corrección, y por eso es la única opción segura en una rama compartida."
>
> "Alguien va a pensar: 'pero entonces el error queda ahí para siempre, feo'. Sí. Y eso es exactamente lo que quieres: **un `main` que cuenta la verdad**. La alternativa es reescribir la historia bajo los pies de ocho personas que ya la clonaron, y eso no es limpieza, es un incidente."
>
> "Y esta —*(señala la regla de oro)*— es la única regla que necesitan memorizar hoy. ¿Cómo saben en qué lado están? `git branch -r --contains <sha>`. **Si el commit aparece en un remoto, es público. Se revierte.**"
>
> "Un extra que cae en toda entrevista: revertir un *merge* necesita `-m 1`. El `-m 1` significa 'el padre número 1 es el que quiero conservar', y el padre 1 de un merge commit **siempre** es la rama a la que se fusionó. Es decir: `main`."

### Hacer
- Demo: `git revert` sobre el commit `fix: subir timeout a 300s` del sandbox. Muestra el `git log` con los dos commits, el malo y su inverso.

### Transición
> "¿Y si ya hice `reset --hard` sobre algo que necesitaba?"

---

## Diapositiva 6 · `reflog`: la red de seguridad
**Bloque 1**

```bash
$ git reflog
a1b2c3d HEAD@{0}: reset: moving to HEAD~3
9f8e7d6 HEAD@{1}: commit: feat: pantalla de perfil   ← "perdido"

$ git reset --hard HEAD@{1}
```

### Narración

> "El reflog registra **cada movimiento de HEAD** de los últimos noventa días. Incluso de commits que ya no están en ninguna rama y que `git log` no te va a mostrar jamás."
>
> "Guárdense esta frase y regálensela al próximo compañero en pánico: **en Git, si alguna vez estuvo commiteado, casi nunca está perdido. Está desreferenciado, que es muy distinto.**"

### Transición
> "Les toca. Dos minutos."

---

## Diapositiva 7 · ⚡ Reto: arregla el desastre
**Bloque 1 · ESTE ES EL AMORTIGUADOR**

```bash
git clone https://github.com/KevinMatamoros/checkout-kit.git
```

1. Aplasta los 3 commits de `feature-x` en uno con buen mensaje.
2. En `main`, deshaz `"fix: subir timeout a 300s"` **sin reescribir historia**.
3. Recupera con `reflog` lo que aplastaste en el paso 1.

### Hacer
- **Cronómetro visible.** Dos minutos, ni uno más.
- Circula. El error que vas a ver: `reset --hard` en el paso 2. Es el error *pedagógicamente perfecto* — que ocurra.
- **Debrief de 30 s:** *"¿Alguien usó `reset` en el paso 2? Levanten la mano sin vergüenza. Ahora imaginen que esa rama ya estaba en el remoto y tres personas la tenían clonada."*

> **Si vas atrasado:** no lo elimines — hazlo tú en 45 segundos narrando en voz alta. La demostración vale más que la agenda.

### Transición
> "Ya sabemos arreglar lo nuestro. Ahora el momento en que lo nuestro se mezcla con lo de todos."

---

## ⭐ Diapositiva 8 · Los tres botones del PR
**Bloque 2**

| | Produce en `main` | Ganas | Pierdes |
|---|---|---|---|
| **Merge commit** | Commits + merge | Historia fiel | Ruido |
| **Squash** | **1 commit por PR** | `main` legible | Detalle intra-PR |
| **Rebase-merge** | Cada commit, lineal | Lineal + granular | Exige commits buenos |

### Narración

> "GitHub les da tres botones para cerrar un PR. Y la mayoría de la gente pulsa el que está por defecto sin pensarlo. **No son estéticos: cambian lo que pueden hacer después.**"
>
> "**Merge commit** conserva todo: los quince commits del PR más un commit de merge. Historia fiel, pero `git log` de main termina lleno de 'wip' y 'arreglo el test'."
>
> "**Squash** convierte todo el PR en un commit. Main se lee como un changelog, y —esto es lo importante— **revertir una feature completa es un solo `git revert`**. Ahí se conecta con lo que acabamos de ver."
>
> "**Rebase-merge** replica cada commit sobre main sin commit de merge. Lineal y granular, que suena ideal, pero exige que *cada* commit del PR sea bueno. Si el equipo no tiene esa disciplina, produce lo peor de ambos mundos."
>
> "Mi recomendación, y la asumo: **equipo de producto con PRs de uno a tres días, squash.** Librería con auditoría por commit, merge commit. Rebase-merge solo si ya sabías que lo querías."

### Hacer
- Abre un PR real en pantalla y despliega el dropdown del botón de merge. Muchos no saben que ese dropdown existe.

### Transición
> "Pero la decisión no sirve de nada si vive en la cabeza de cada quien."

---

## Diapositiva 9 · Decídelo una vez, en Settings
**Bloque 2**

**Settings → General → Pull Requests**
☑ Deja habilitado **un solo** botón · ☑ *Automatically delete head branches*
**Rules → Rulesets:** *Require linear history* · *Require status checks*

### Narración

> "El error de equipo más común de este bloque no es elegir mal la estrategia. Es **no elegirla**: cada quien pulsa un botón distinto y a los seis meses `main` tiene las tres formas mezcladas y ya nadie puede leer el historial."
>
> "La solución son dos minutos en Settings: **deshabilita los botones que no acordaron**. No es burocracia — es quitarle a la gente una decisión que no debería tener que tomar en cada PR."

### Hacer
- Muéstralo en vivo. Es literalmente tres checkboxes; verlo elimina la excusa.

### Transición
> "El cambio ya está en main. Hora de ponerle nombre."

---

## Diapositiva 10 · Tags: anotados, siempre
**Bloque 3**

```bash
git tag -a v1.2.0 -m "Release 1.2.0"   # ✅ objeto: autor, fecha, mensaje, firmable
git tag v1.2.0                         # ❌ ligero: solo un puntero

git push origin v1.2.0                 # 👈 los tags NO viajan con git push
git push --follow-tags
git describe --tags                    # v1.2.0-14-gabc1234
```

### Narración

> "Dos tipos de tag. El **ligero** es un puntero y nada más: no sabes quién etiquetó ni cuándo. El **anotado** es un objeto de Git con autor, fecha, mensaje y se puede firmar. **Para releases, siempre anotado.** El `-a` es la diferencia."
>
> "Y ahora el tropiezo número uno de todo el ecosistema: **`git push` no sube los tags.** Etiquetas, pusheas, te vas a tomar café, y el tag sigue solo en tu máquina. Se sube explícitamente, o con `--follow-tags`."
>
> "Última advertencia del bloque: **mover un tag ya publicado es la operación más antisocial de Git.** Quien ya lo bajó conserva el viejo y no se entera nunca. Si te equivocaste, publicas `v1.2.1`. Los tags son inmutables por contrato social."

### Hacer
- SemVer en una frase señalando la slide: *"MAJOR rompe, MINOR agrega, PATCH corrige."* No te extiendas, casi todos lo saben.

### Transición
> "Y un tag con presentación es un Release."

---

## Diapositiva 11 · Releases: el changelog que se escribe solo
**Bloque 3**

```bash
gh release create v1.2.0 --generate-notes
gh release create v1.3.0-rc.1 --prerelease --generate-notes
```

`.github/release.yml` → categorías por label

### Narración

> "Un Release es un tag **más presentación**: notas de versión, binarios adjuntos, marca de pre-release, y un feed que la gente puede seguir."
>
> "Y aquí está la función que casi nadie usa y todos deberían: **Generate release notes**. GitHub recorre los PRs mergeados desde el tag anterior y **arma las notas solo**. Con `.github/release.yml` las agrupas por label: features, fixes, seguridad."
>
> "Fíjense en cómo se conecta todo lo de hoy: **las notas salen de los títulos de los PRs.** Si haces squash, el título del PR *es* el commit. Squash + títulos decentes + notas automáticas = **el changelog deja de ser una tarea manual**. Nadie vuelve a escribir un CHANGELOG.md a mano."

### Hacer
- Enseña un Release real con notas generadas. El efecto es inmediato.

### 🎤 Pregunta
*"¿Quién mantiene un CHANGELOG.md a mano hoy?"* — la cara de esas personas es tu mejor transición.

### Transición
> "Y ahora la pregunta buena: **¿quién crea ese release?** Nadie. Lo crea el tag."

---

## ⭐ Diapositiva 12 · Anatomía de un workflow
**Bloque 4**

```
workflow (.yml)  →  jobs (paralelos, VM propia)  →  steps (secuenciales)
```

```yaml
name: CI
on:                                # ── CUÁNDO
  pull_request:
  push: { branches: [main] }
jobs:                              # ── QUÉ
  test:
    runs-on: ubuntu-latest         # ── DÓNDE (VM limpia, cada vez)
    steps:
      - uses: actions/checkout@v4  # uses = acción reutilizable
      - run: npm ci && npm test    # run  = shell
```

### Narración

> "Un workflow es un archivo YAML en `.github/workflows/`. Y tiene **tres niveles, ni uno más**: el workflow, los jobs y los steps. Los jobs corren en paralelo, cada uno en su propia máquina virtual limpia. Los steps corren en secuencia dentro de esa máquina."
>
> "Dos palabras y ya saben leer cualquier workflow del mundo: **`uses` es una acción que alguien ya escribió**, y **`run` es un comando de shell**. Eso es todo. El resto es configuración."
>
> "Y de los triggers, cuatro cubren el noventa por ciento:" *(cuéntalos con los dedos)*
> - "**`pull_request`** — tests y lint. El gate de calidad."
> - "**`push` a main** — deploy a staging."
> - "**`push` de tags** — el release. Volvemos a eso en 30 segundos."
> - "**`workflow_dispatch`** — un botón manual en la interfaz. Y este es el más infravalorado de todos: convierte cualquier script que hoy corre 'el que sepa, desde su laptop' en **un botón auditable que cualquiera del equipo puede pulsar**."
>
> "Y de regalo, cuatro automatizaciones que pueden activar mañana sin escribir nada: **Dependabot** para actualizar dependencias, **CODEOWNERS** para asignar reviewers por carpeta, **labeler** para etiquetar PRs, y **stale** para cerrar lo abandonado."

### Hacer
- Ten el YAML en pantalla y **señala físicamente** cada nivel mientras lo nombras.
- Menciona `concurrency: cancel-in-progress` en una frase: *"cancela ejecuciones viejas del mismo PR — deja de quemar minutos en commits que ya nadie va a mergear."*

### Transición
> "Ahora júntenlo con el bloque anterior."

---

## ⭐ Diapositiva 13 · El círculo se cierra: el tag dispara el release
**Bloque 4**

```yaml
name: Release
on:
  push:
    tags: ['v*']
permissions:
  contents: write
jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - run: gh release create "$GITHUB_REF_NAME" --generate-notes
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### Narración

> "Doce líneas. Léanlas: 'cuando se publique un tag que empiece con v, crea el release con notas automáticas'."
>
> "Y eso significa que **el proceso completo de release de su equipo se reduce a dos comandos**:"
>
> ```
> git tag -a v1.2.0 -m "Release 1.2.0"
> git push origin v1.2.0
> ```
>
> "Nadie entra a la interfaz. Nadie escribe notas. Nadie se olvida de adjuntar el binario. Y lo más importante: **nadie puede hacerlo distinto la próxima vez.**"
>
> "Dos detalles que les van a costar media hora si no los sé decir ahora: **`fetch-depth: 0`**, porque las notas necesitan el historial completo y checkout por defecto trae solo el último commit; y **`permissions: contents: write`**, porque sin eso el token no puede crear el release."

### Hacer
- **Demo en vivo.** Pushea un tag y cambia a la pestaña Actions. Verlo correr solo es el momento más memorable del taller. Ten un tag de repuesto por si el runner tarda.

### Transición
> "Y ahí apareció la palabra `secrets`. Hablemos de eso, porque es donde ocurren los incidentes de verdad."

---

## Diapositiva 14 · Secrets
**Bloque 4**

**Settings → Secrets and variables → Actions**
Alcance: repositorio · **environment** (con aprobación) · organización

```yaml
env:
  API_KEY:      ${{ secrets.API_KEY }}    # cifrado, enmascarado en logs
  API_URL:      ${{ vars.API_URL }}       # variable, no sensible
  GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}  # automático y efímero
```

### Narración

> "Los secrets se guardan cifrados en Settings y se leen con `${{ secrets.NOMBRE }}`. GitHub además **los enmascara en los logs**: si alguien hace un `echo` del token, en la salida sale `asterisco asterisco asterisco`. Es una red, no una excusa."
>
> "Al lado están las **variables**, para configuración que no es sensible. Y el **`GITHUB_TOKEN`**, que existe siempre, se crea al empezar el job y **muere cuando termina**. Ese no lo creas tú."
>
> "Y una que les va a ahorrar una tarde de depuración: **los secrets no llegan a workflows disparados por PRs desde forks.** Es a propósito, no es un bug. Si tu CI de contribuciones externas 'no encuentra el secret', el diseño del workflow está mal, no el secret."

### Transición
> "Ahora el caso feo. Alguien commiteó la API key."

---

## ⭐ Diapositiva 15 · Secret scanning · **Rota primero, limpia después**
**Bloque 4**

**1. Push protection** → bloquea el push *antes* de que entre
**2. Secret scanning** → alerta sobre lo ya existente y avisa al proveedor
*Settings → Code security*

> ## Si un secreto se filtró:
> ### 1. **Rota la credencial.** Ahora. · 2. Limpia el historial · 3. Todos re-clonan

### Narración

> "GitHub tiene dos capas. **Push protection** bloquea el `git push` en el momento, antes de que el secreto exista en el repo: reconoce patrones de proveedores conocidos —AWS, Stripe, npm, Slack, OpenAI—. Esa es la capa que quieren. Y **secret scanning** revisa lo que ya está, alerta en la pestaña Security y, con proveedores partner, **le avisa al proveedor para que revoque el token él mismo**."
>
> *(pausa, cambia el tono)*
>
> "Y ahora lo más importante de los 30 minutos. Cuando un secreto se filtra, la reacción instintiva de todo el mundo es correr a borrar el commit. **Está mal, y en ese orden es peligroso.**"
>
> "**Rota primero. Limpia después.** ¿Por qué? Porque **borrar el commit no invalida el token.** El repo pudo estar clonado, forkeado, indexado por un bot, cacheado por la API de GitHub. Un secreto que estuvo expuesto **está comprometido para siempre**, aunque el commit ya no exista en ninguna parte."
>
> "Si se llevan una sola frase operativa de hoy, que sea esa. Ha salvado más incidentes que cualquier comando de Git."

### Hacer
- Menciona `gitleaks` o `detect-secrets` como hook de `pre-commit`: *"la misma protección, pero antes de que salga de tu máquina."*
- Si tienes un repo de prueba, demuestra push protection bloqueando un push. Es espectacular. Usa una llave falsa con formato válido.

### Transición
> "Nos queda una estación: lo que el equipo va a necesitar dentro de seis meses."

---

## Diapositiva 16 · Wiki · `/docs` · Gist
**Bloque 5**

| **`/docs` en el repo** | **Wiki** | **Gist** |
|---|---|---|
| ADRs, contratos de API, arquitectura | Onboarding, runbooks, procesos, FAQ | Snippets, logs, ejemplos |
| Cambia **con** el código → se revisa en el PR | Cambia a otro ritmo → sin PR | Efímero, compartible |

⚠️ Un gist **"secret" NO es privado**: cualquiera con la URL lo ve.

### Narración

> "Dato que sorprende a casi todos: **la Wiki de GitHub es un repositorio Git independiente.** `git clone` de tu repo, punto `wiki` punto `git`, y la editas desde tu editor con historial y diffs."
>
> "Pero **no vive con el código**: no entra en los PRs, no se revisa junto al cambio. Y de ahí sale la regla para decidir dónde va cada documento: **lo que describe al código va en `/docs`, porque tiene que cambiar en el mismo PR. Lo que es contexto de equipo va en la Wiki.** La señal de alarma es simple: si tu Wiki documenta la API, ya está desactualizada."
>
> "Y **Gist**: un mini-repositorio para snippets. Tiene historial, se clona, se embebe. Sirve para pegar un log largo en un ticket sin ensuciarlo."
>
> "Con una advertencia que **no es opcional**: un gist marcado como *secret* **no es privado**. No sale en búsquedas ni en tu perfil, pero **cualquiera con la URL lo abre, sin sesión, sin cuenta**. Es un enlace no listado, nada más. Nunca pongan ahí credenciales, datos de clientes ni volcados de base de datos."

### Transición
> "Cerremos."

---

## Diapositiva 17 · Do's & Don'ts · Cierre
**Cierre**

| ✅ Haz | ❌ Evita |
|---|---|
| `revert` en ramas compartidas | `reset --hard` + `push --force` en `main` |
| `switch` / `restore` | `checkout` para todo |
| Tags anotados + `--follow-tags` | Mover un tag publicado |
| Una estrategia de merge, en Settings | Improvisar PR por PR |
| Secrets en Settings | Credenciales en el `.yml` o en un `.env` |
| **Rotar antes de limpiar** | Creer que borrar el commit basta |

### Narración

> "Tres frases y los dejo ir."
>
> "**Uno: lo privado se reescribe, lo público se corrige agregando.** Reset contra revert. Es la única regla de Git que necesitan memorizar."
>
> "**Dos: una estrategia de merge, decidida una vez y forzada en Settings.** No es burocracia; es quitarle al equipo una decisión que no debería tomar en cada PR."
>
> "**Tres: si lo hacen dos veces a mano, es un workflow.**"
>
> *(pausa)*
>
> "Y el cierre. Todo lo que vimos hoy son **30 líneas de YAML y cinco casillas en Settings**. La diferencia entre un equipo que pelea con Git y uno que no casi nunca es cuánto Git saben. Es **cuántas de esas decisiones dejaron escritas en vez de en la costumbre de cada quien**."
>
> "Les dejo el cheatsheet, el repo de práctica y los dos workflows listos para copiar. Gracias."

### Hacer
- Comparte el enlace/QR del material **antes** de abrir Q&A, no después: la gente se empieza a ir.

---

## 🎤 Q&A — las preguntas que van a caer

| Pregunta | Respuesta corta |
|---|---|
| *"¿Cómo revierto un merge?"* | `git revert -m 1 <sha>`. Ojo: si luego re-mergeas la rama, Git la da por integrada — hay que revertir el revert. |
| *"¿Rebase o merge?"* | Rebase para **tu** rama antes del PR; merge/squash para integrar a main. Nunca rebase de algo ya compartido. |
| *"¿Actions cuesta?"* | Gratis en repos públicos; minutos incluidos por plan en privados, excedente cobrado. |
| *"¿Cómo pruebo un workflow sin 20 commits?"* | `act` en local, o `workflow_dispatch` en una rama de pruebas. |
| *"¿Puedo proteger `main` sin ser admin?"* | Necesitas admin del repo; los rulesets de organización, un owner. |
| *"¿`git filter-repo` o `filter-branch`?"* | `filter-repo`. `filter-branch` está desaconsejado por el propio Git. |
