# Git Beyond the Basics II — GitHub de punta a punta
### Guía del facilitador · 30 minutos · Nivel intermedio-avanzado

> **Cómo usar esta guía.** Es tu material de estudio *y* tu guion. Cada bloque trae: el concepto, los comandos exactos, el error común que verás en tu equipo y la frase de transición al siguiente bloque.
> El símbolo `$` marca un comando de terminal. Los recuadros **TIP** son atajos; **CUIDADO** señala operaciones que rompen historia compartida o filtran credenciales.

---

## La idea que sostiene el workshop

No son 11 temas sueltos. Son **una sola historia: el ciclo de vida de un cambio**, y cada tema es una estación de esa ruta.

```
        DESHACER          FUSIONAR         ETIQUETAR       PUBLICAR       AUTOMATIZAR     DOCUMENTAR
   checkout · reset  →  merge/squash/  →   tag anotado  →  Release   →   Actions +    →   Wiki + Gist
   revert · reflog       rebase-merge       + SemVer       en GitHub     secrets/scan
```

Si el público se lleva **una sola cosa**, que sea esto:

> **Lo local se corrige reescribiendo (`reset`). Lo compartido se corrige agregando (`revert`). Lo repetitivo no se corrige: se automatiza (`Actions`).**

---

## Objetivos de aprendizaje

Al terminar, los participantes podrán:

1. Deshacer con precisión: elegir entre `checkout/switch`, `reset --soft/--mixed/--hard` y `revert` según si la historia es privada o compartida, y rescatar trabajo con `reflog`.
2. Elegir conscientemente una estrategia de fusión (merge commit, squash, rebase-merge) y configurarla en GitHub para que el equipo no improvise.
3. Etiquetar versiones con tags anotados + SemVer y convertir un tag en un GitHub Release con notas generadas automáticamente.
4. Leer y escribir un workflow de GitHub Actions: triggers, jobs, steps, secrets.
5. Proteger credenciales con secret scanning y push protection, y saber qué hacer cuando un secreto ya se filtró.
6. Distinguir dónde vive cada tipo de documentación: `/docs`, Wiki o Gist.

---

## Agenda y tiempos

| # | Bloque | Tiempo | Temas cubiertos |
|---|--------|--------|-----------------|
| 0 | Apertura y el mapa del cambio | 2 min | — |
| 1 | Deshacer sin miedo **+ reto** | 8 min | `checkout`, `switch`, `reset`, `revert`, `reflog` |
| 2 | Fusionar: elegir una estrategia | 4 min | merge commit · squash · rebase-merge |
| 3 | Etiquetar y publicar | 4 min | `tag`, SemVer, GitHub Releases |
| 4 | Automatizar: Actions y secretos | 8 min | workflows, triggers, secrets, secret scanning |
| 5 | Documentar: Wiki y Gist | 2 min | Wiki, Gist |
| 6 | Do's & Don'ts, cierre y Q&A | 2 min | — |

> **NOTA — si el tiempo se te va.** El corazón son los **bloques 1 y 4**. Recorta primero el bloque 5 (2 min, es informativo), luego el reto del bloque 1. Nunca recortes `revert` ni `secrets`: son los dos que evitan incidentes reales.

---

## Preparación previa (15 min antes)

- [ ] Terminal con fuente grande (≥ 18pt) y prompt corto. `export PS1="$ "`.
- [ ] Repo de demos clonado: `git clone https://github.com/KevinMatamoros/checkout-kit.git`. Los comandos exactos de cada bloque están en [`../WORKSHOP.md`](../WORKSHOP.md).
- [ ] Pestañas abiertas en el navegador: un repo de GitHub tuyo en **Settings → General → Pull Requests**, la pestaña **Actions**, **Releases** y **Settings → Secrets and variables**.
- [ ] `git config --global alias.lg "log --oneline --graph --all --decorate"` — lo usarás 10 veces.
- [ ] Si vas a demostrar `gh`, verifica `gh auth status`.

---

# Bloque 0 · Apertura y el mapa del cambio (2 min)

**Pregunta de arranque (levantando la mano):**
*"¿Quién ha hecho `git reset --hard` y ha sentido ese silencio de dos segundos justo después?"*

**El encuadre:**

> "Hoy no vamos a ver comandos sueltos. Vamos a seguir a **un cambio** desde que lo escribes hasta que llega a producción documentado. En esa ruta hay seis estaciones, y en cada una hay una decisión que la mayoría de los equipos toma por costumbre en vez de por criterio. Eso es lo que vamos a arreglar."

Muestra el mapa (las seis estaciones). Marca que **GitHub no es "el lugar donde se sube el código"**: es el motor de integración, versionado, automatización y conocimiento del equipo.

---

# Bloque 1 · Deshacer sin miedo (8 min)

## 1.1 · Las tres áreas (30 s, imprescindible)

Todo comando de "deshacer" se entiende cuando sabes **qué área toca**:

```
 working directory   →   staging (index)   →   repositorio (commits)
   tus archivos            git add             git commit
```

Y hay una cuarta pieza: **HEAD**, el puntero de "dónde estoy".

## 1.2 · `checkout` está sobrecargado — usa `switch` y `restore`

`git checkout` hacía dos trabajos distintos, y esa es la razón de la mitad de la confusión. Desde Git 2.23 están separados:

```bash
$ git switch feature-x            # cambiar de rama (antes: checkout feature-x)
$ git switch -c nueva-rama        # crear y cambiar    (antes: checkout -b)
$ git switch -                    # volver a la rama anterior

$ git restore app.js              # descartar cambios del working directory
$ git restore --staged app.js     # sacar del staging, conservar el cambio
$ git restore --source=HEAD~2 app.js   # traer el archivo como estaba hace 2 commits
```

**Detached HEAD** — el estado que asusta sin razón:

```bash
$ git switch --detach a1b2c3d     # HEAD apunta a un commit, no a una rama
$ git switch -                    # salir; o git switch -c rescate para conservar
```

> **TIP** Detached HEAD no es un error. Es "estoy mirando el pasado". Solo es peligroso si haces commits ahí y te vas sin crear una rama — y ni así los pierdes: están en el `reflog`.

## 1.3 · `reset` — mover la rama hacia atrás

`reset` mueve el puntero de la rama. Lo que cambia entre modos es **hasta dónde arrastra** las otras áreas:

| Modo | Mueve HEAD | Toca staging | Toca tus archivos | Para qué sirve |
|------|:---:|:---:|:---:|---|
| `--soft` | Sí | No | No | Rehacer los últimos N commits: todo queda staged |
| `--mixed` *(default)* | Sí | Sí | No | Deshacer commits y volver a armarlos desde cero |
| `--hard` | Sí | Sí | **Sí** | Borrón y cuenta nueva — **destructivo** |

El uso estrella, **squash local sin rebase interactivo**:

```bash
$ git reset --soft HEAD~3         # los 3 commits desaparecen, sus cambios quedan staged
$ git commit -m "feat(auth): add refresh-token rotation"
```

Y el "unstage" de toda la vida:

```bash
$ git reset app.js                # = git restore --staged app.js
```

> **CUIDADO** `reset --hard` descarta cambios **no commiteados sin red de seguridad** — el reflog salva commits, no un working directory sucio. Antes de un `--hard` dudoso: `git stash -u`.

## 1.4 · `revert` — deshacer hacia adelante

`revert` **no borra nada**: crea un commit nuevo cuyo contenido es el inverso del original. La historia queda intacta, y por eso es la única opción segura en `main`.

```bash
$ git revert a1b2c3d                    # commit inverso, abre editor
$ git revert --no-edit a1b2c3d          # sin editor
$ git revert -n a1b2c3d^..e4f5g6h       # revertir un rango, un solo commit al final
$ git commit -m "revert: rollback del release 2.3.0"

$ git revert -m 1 <sha-del-merge>       # revertir un MERGE: -m 1 = conservar main
```

> **TIP** `-m 1` significa "el padre número 1 es el que quiero conservar", y el padre 1 de un merge commit siempre es la rama a la que se fusionó. Es la pregunta de entrevista más común sobre revert.

### La regla de oro del bloque

> **`reset` reescribe → solo para historia que nadie más tiene.**
> **`revert` agrega → para todo lo que ya está en `main`.**

Si dudas de en cuál estás: `git branch -r --contains <sha>`. Si el commit está en un remoto, es público.

## 1.5 · `reflog` — la red de seguridad (45 s)

`reflog` registra **cada movimiento de HEAD** de los últimos ~90 días, incluso de commits que ya no están en ninguna rama.

```bash
$ git reflog
a1b2c3d HEAD@{0}: reset: moving to HEAD~3
9f8e7d6 HEAD@{1}: commit: feat: pantalla de perfil     ← "perdido"
...
$ git reset --hard HEAD@{1}       # recuperado
```

> **Frase para el público:** *"En Git, si alguna vez estuvo commiteado, casi nunca está perdido. Está desreferenciado, que es muy distinto."*

## ⚡ Reto de 2 minutos — "arregla el desastre"

En el repo sandbox (`/tmp/git-demo`) ya hay 3 commits de más y un commit malo en `main`.

1. Junta los últimos 3 commits de `feature-x` en uno solo con un buen mensaje. *(Respuesta: `git reset --soft HEAD~3 && git commit`)*
2. En `main`, deshaz el commit `"fix: subir timeout a 300s"` **sin reescribir historia**. *(Respuesta: `git revert <sha>`)*
3. Recupera con `reflog` el commit que aplastaste en el paso 1.

**Debrief (30 s):** *"¿Alguien usó reset en el paso 2? ¿Por qué habría sido un problema si esa rama ya estuviera en el remoto?"*

**Transición:**
> "Bien. Ya sabemos arreglar lo nuestro. Ahora el momento en que lo nuestro se mezcla con lo de todos: el merge."

---

# Bloque 2 · Fusionar: elegir una estrategia (4 min)

## 2.1 · Los tres botones del PR

GitHub te ofrece tres formas de cerrar un Pull Request. **No son estéticas: cambian qué puedes hacer después.**

| Estrategia | Qué produce en `main` | Ganas | Pierdes |
|---|---|---|---|
| **Merge commit** (`--no-ff`) | Todos los commits + un commit de merge | Historia fiel, el PR es visible en el grafo | Ruido; `git log` de `main` mezcla WIP |
| **Squash and merge** | **1 commit por PR** | `main` legible, `revert` de un PR = 1 comando | Se pierde el detalle intra-PR |
| **Rebase and merge** | Cada commit del PR, reescrito, sin merge commit | Historia lineal *y* granular | Exige que **cada** commit del PR sea bueno; los SHAs cambian |

Visualmente:

```
merge commit      squash            rebase-merge
   *  merge         * PR#42            * c3'
  /|                *                  * c2'
 * | c2             *                  * c1'
 * | c1             *                  *
  \|                                    
   *                *                  
```

## 2.2 · Fast-forward: por qué a veces "no pasa nada"

Si `main` no avanzó desde que ramificaste, `git merge` solo **mueve el puntero**: no hay commit de merge y la rama desaparece del grafo.

```bash
$ git merge feature-x             # fast-forward si es posible
$ git merge --no-ff feature-x     # fuerza el commit de merge: el PR queda visible
$ git merge --squash feature-x    # trae los cambios al staging, tú haces el commit
```

## 2.3 · Configúralo una vez, en Settings

El error de equipo más común es que cada quien elige un botón distinto y `main` termina con las tres formas mezcladas.

**Settings → General → Pull Requests:**
- Deja habilitado **solo** el botón que el equipo acordó.
- Activa *Automatically delete head branches*.
- En **Rules / Rulesets**: *Require linear history* si elegiste squash o rebase.

## 2.4 · Recomendación práctica

- **Equipo de producto, PRs de 1–3 días → Squash.** `main` se lee como un changelog y revertir un feature es un solo `git revert`.
- **Librería / repo con auditoría por commit → Merge commit.** Necesitas el historial completo del razonamiento.
- **Rebase-merge** solo si el equipo ya tiene disciplina de commits atómicos. Si no, produce lo peor de ambos mundos.

> **TIP** `git config --global merge.conflictstyle zdiff3` — muestra también el ancestro común en los conflictos. Es el cambio de una línea que más reduce el tiempo de resolución.

**Transición:**
> "El cambio ya está en main. Ahora hay que ponerle nombre: esto es la versión 2.4.0."

---

# Bloque 3 · Etiquetar y publicar (4 min)

## 3.1 · Tag ligero vs. anotado

```bash
$ git tag v1.2.0                             # LIGERO: solo un puntero, sin metadatos
$ git tag -a v1.2.0 -m "Release 1.2.0"       # ANOTADO: objeto propio con autor,
                                             # fecha, mensaje — y firmable con -s
```

> **Usa siempre anotados para releases.** Un tag ligero no te dice quién ni cuándo etiquetó, y `git describe` lo ignora por defecto.

## 3.2 · Los tags NO viajan con `git push`

Es el tropiezo número uno:

```bash
$ git push origin v1.2.0          # empujar UN tag
$ git push --follow-tags          # empuja commits + tags anotados que apuntan a ellos
$ git tag -d v1.2.0                          # borrar local
$ git push origin --delete v1.2.0            # borrar remoto
$ git tag -a v1.2.0 <sha>                    # etiquetar un commit del pasado
$ git describe --tags                        # v1.2.0-14-gabc1234 → versionar builds
```

> **CUIDADO** Mover un tag ya publicado es la operación más antisocial de Git: quien ya lo bajó conserva el viejo y no se entera. Si te equivocaste, publica `v1.2.1`.

## 3.3 · SemVer en 20 segundos

```
   MAJOR . MINOR . PATCH
     │       │       └── corrige un bug, compatible
     │       └────────── agrega funcionalidad, compatible
     └────────────────── rompe compatibilidad
```

## 3.4 · GitHub Releases = tag + notas + binarios

Un Release es un tag **con presentación**: notas de versión, artefactos adjuntos, marcado como pre-release, y un feed que la gente puede seguir.

Lo que casi nadie usa y debería: **Generate release notes**. GitHub recorre los PRs mergeados desde el tag anterior y arma las notas solo.

```bash
$ gh release create v1.2.0 --generate-notes
$ gh release create v1.2.0 --generate-notes --title "1.2.0 — Perfiles" ./dist/app.zip
$ gh release create v1.3.0-rc.1 --prerelease --generate-notes
```

Y se configura por labels con `.github/release.yml`:

```yaml
changelog:
  categories:
    - title: 🚀 Nuevas funcionalidades
      labels: [feature, enhancement]
    - title: 🐛 Correcciones
      labels: [bug, fix]
    - title: 🔒 Seguridad
      labels: [security]
  exclude:
    labels: [chore, ci]
```

> **El vínculo con el bloque 2:** las notas automáticas salen de los **títulos de los PRs**. Si haces squash, el título del PR *es* el commit. Squash + Conventional Commits + release notes automáticas es la combinación que hace que el changelog se escriba solo.

**Transición:**
> "¿Y quién crea ese release? Nadie. Lo crea el tag."

---

# Bloque 4 · Automatizar: Actions y secretos (8 min)

## 4.1 · Anatomía de un workflow (2 min)

Un archivo YAML en `.github/workflows/`. Tres niveles y nada más:

```
workflow   →   jobs        →   steps
(el .yml)      (paralelos,     (secuenciales,
                VM propia)      misma VM)
```

```yaml
name: CI

on:                              # ── CUÁNDO
  pull_request:
  push:
    branches: [main]

jobs:                            # ── QUÉ
  test:
    runs-on: ubuntu-latest       # ── DÓNDE (VM limpia, cada vez)
    steps:
      - uses: actions/checkout@v4          # `uses` = acción reutilizable
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: npm
      - run: npm ci                        # `run` = shell
      - run: npm test
```

Los cuatro triggers que cubren el 90% de los casos:

| Trigger | Cuándo dispara | Uso típico |
|---|---|---|
| `pull_request` | Se abre/actualiza un PR | Tests, lint — el gate de calidad |
| `push: branches: [main]` | Merge a main | Deploy a staging |
| `push: tags: ['v*']` | Se publica un tag | **Release** |
| `workflow_dispatch` | Botón manual en la UI | Deploy a prod, jobs de mantenimiento |
| `schedule: cron` | Horario | Reportes, limpieza, chequeos de dependencias |

> **TIP** `workflow_dispatch` es el más infravalorado: convierte cualquier script que hoy corre "el que sepa, desde su laptop" en un botón auditable que cualquiera del equipo puede pulsar.

## 4.2 · El workflow que cierra el círculo (2 min)

Este es el momento en que el workshop se une. **El tag del bloque 3 dispara el release del bloque 3, sin que nadie entre a la UI:**

```yaml
name: Release

on:
  push:
    tags: ['v*']

permissions:
  contents: write                # necesario para crear el release

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0         # necesario para las notas: trae el historial
      - run: gh release create "$GITHUB_REF_NAME" --generate-notes
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

**Demuéstralo en vivo:** `git tag -a v0.1.0 -m "primer release" && git push origin v0.1.0` → cambia a la pestaña Actions → el release aparece solo.

## 4.3 · Secrets (1.5 min)

**Settings → Secrets and variables → Actions.**

- **Secrets**: cifrados, se acceden con `${{ secrets.NOMBRE }}`, y GitHub los **enmascara en los logs** (aparecen como `***`).
- **Variables**: lo mismo pero sin cifrar, para config no sensible (`${{ vars.API_URL }}`).
- **`GITHUB_TOKEN`**: existe siempre, se crea al inicio del job y **muere al terminar**. No lo crees tú.
- Alcances: repositorio · **environment** (con reglas de aprobación) · organización.

> **CUIDADO** Los secrets **no** se exponen a workflows disparados por PRs desde forks — es a propósito. Si tu CI de forks "no encuentra el secret", el diseño está mal, no el secret.

## 4.4 · Secret scanning y push protection (2 min)

El escenario real: alguien commitea una API key.

**GitHub tiene dos capas:**

1. **Push protection** — bloquea el `git push` en el momento, antes de que el secreto entre al repo. Detecta patrones de proveedores conocidos (AWS, Stripe, npm, OpenAI, Slack…). Es la capa que quieres.
2. **Secret scanning** — escanea lo ya existente y alerta en **Security → Secret scanning alerts**; con partners verificados, GitHub incluso **notifica al proveedor** para que revoque el token.

Actívalo en **Settings → Code security**. Está disponible sin costo para repos públicos, y para privados dentro de GitHub Advanced Security.

### Lo que hay que hacer si un secreto ya se filtró

> **La regla que salva incidentes: ROTA PRIMERO, LIMPIA DESPUÉS.**

1. **Revoca/rota la credencial** en el proveedor. Ahora mismo.
2. Recién entonces limpia el historial (`git filter-repo`, o el asistente de GitHub).
3. Fuerza a que todos vuelvan a clonar.

**Por qué en ese orden:** borrar el commit **no invalida el token**. El repo pudo estar clonado, forkeado, indexado o cacheado. Un secreto que estuvo público debe considerarse comprometido para siempre, aunque el commit ya no exista.

**Prevención local:** un hook de `pre-commit` con `gitleaks` o `detect-secrets` — atrapa el secreto antes incluso de que salga de tu máquina.

## 4.5 · Automatizaciones que valen la pena el primer día (30 s)

Menciónalas rápido, son los quick wins:

- **`dependabot.yml`** — PRs automáticos de actualización de dependencias y alertas de vulnerabilidades.
- **`actions/labeler`** — etiqueta PRs según qué carpetas tocan.
- **`actions/stale`** — cierra issues y PRs abandonados.
- **`CODEOWNERS`** — asigna reviewers automáticamente por ruta de archivo.
- **Branch rulesets** — "no se puede mergear si CI está en rojo": el guardián real de la calidad.

**Transición:**
> "Ya tenemos el cambio integrado, versionado, publicado y automatizado. Falta lo que el equipo va a necesitar dentro de seis meses: el contexto."

---

# Bloque 5 · Documentar: Wiki y Gist (2 min)

## 5.1 · Wiki — el repo git que no sabías que tenías

La Wiki de GitHub **es un repositorio Git independiente**:

```bash
$ git clone https://github.com/usuario/repo.wiki.git
```

Se edita desde el navegador o desde tu editor, tiene historial y diffs. Pero **no vive con el código**: no entra en PRs, no se revisa junto al cambio, no se ramifica con él.

### La regla para decidir dónde va cada cosa

| Dónde | Qué va ahí | Por qué |
|---|---|---|
| **`/docs` en el repo** | ADRs, contratos de API, guía de contribución, arquitectura | Cambia **junto al código**; debe revisarse en el mismo PR |
| **Wiki** | Onboarding, runbooks, procesos, decisiones de equipo, FAQ | Cambia a **otro ritmo**; lo edita gente que no abre PRs |
| **`README.md`** | Qué es, cómo se levanta, dónde está lo demás | Es la portada |

> **La señal de alarma:** si tu Wiki tiene documentación de API, va a quedar desactualizada. Lo que describe al código tiene que versionar con el código.

## 5.2 · Gist — snippets con Git detrás

Un Gist es un mini-repositorio: tiene historial, se clona, se comenta y se embebe.

```bash
$ gh gist create script.sh --public -d "Script de rollback"
$ gh gist create --filename log.txt -   # desde stdin, ideal para pegar logs
$ gh gist list
```

Usos reales: adjuntar un log largo a un ticket sin ensuciarlo, compartir un snippet de configuración, embeber ejemplos dentro de la Wiki.

> **CUIDADO — el malentendido más peligroso de GitHub.** Un gist **"secret" no es privado**: no aparece en búsquedas ni en tu perfil, pero **cualquiera con la URL lo ve**, sin necesidad de sesión. Nunca pongas credenciales, datos de clientes ni volcados de base de datos en un gist "secreto".

---

# Bloque 6 · Cierre (2 min)

## Do's & Don'ts

| ✅ Haz | ❌ Evita |
|---|---|
| `revert` en ramas compartidas | `reset --hard` + `push --force` en `main` |
| `switch` / `restore` en vez de `checkout` | Improvisar la estrategia de merge PR por PR |
| Tags **anotados** + SemVer | Mover un tag ya publicado |
| `--follow-tags` al publicar | Asumir que `git push` sube los tags |
| Secrets en Settings, referenciados con `${{ secrets.X }}` | Credenciales en el `.yml`, en un `.env` commiteado o en un gist |
| Rotar la credencial **antes** de limpiar el historial | Creer que borrar el commit invalidó el token |
| `/docs` para lo que describe el código | Documentar la API en la Wiki |

## El resumen en tres frases

1. **Lo privado se reescribe, lo público se corrige agregando.**
2. **Una estrategia de merge, decidida una vez y forzada en Settings.**
3. **Si lo haces dos veces a mano, es un workflow.**

## Cierre

> "Todo lo que vimos hoy son 30 líneas de YAML y cinco casillas en Settings. La diferencia entre un equipo que pelea con Git y uno que no, casi nunca es cuánto Git saben: es cuántas de esas decisiones dejaron escritas en vez de en la costumbre de cada quien."

## Para llevarse

- El cheatsheet ([`../CHEATSHEET.md`](../CHEATSHEET.md)) — una página, imprimible.
- El repo completo: `git clone https://github.com/KevinMatamoros/checkout-kit.git` — clónalo, rómpelo, lee la pestaña Actions.
- Los workflows listos para copiar, documentados en [`../.github/README.md`](../.github/README.md).

## Preguntas de Q&A que van a caer (y su respuesta corta)

- **"¿`revert` de un merge?"** → `git revert -m 1 <sha>`. Y ojo: si luego re-mergeas la rama, Git la considera ya integrada — hay que revertir el revert.
- **"¿`rebase` o `merge`?"** → Rebase para *tu* rama antes del PR; merge/squash para integrar a main. Nunca rebase de algo que ya compartiste.
- **"¿Actions cuesta?"** → Gratis e ilimitado en repos públicos; minutos incluidos por plan en privados, y se cobra el excedente.
- **"¿Cómo pruebo un workflow sin hacer 20 commits?"** → `act` en local, o `workflow_dispatch` con una rama de pruebas.
- **"¿Puedo proteger main sin ser admin de la org?"** → Necesitas permisos de admin del repo; los rulesets a nivel org solo un owner.
