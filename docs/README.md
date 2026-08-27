# Material del taller

> El código, el README y los workflows de este repositorio están en inglés.
> **Esta carpeta está en español**, igual que las notas del orador dentro de los `.pptx`.

## Dos ediciones del mismo taller

Las dos cubren los mismos once temas en 30 minutos. Cambia dónde se va el reloj.

| | Balanceada | **Enfocada en workflows** |
|---|---|---|
| Guion | [`guion-diapositivas.md`](guion-diapositivas.md) | **[`guion-diapositivas-workflows.md`](guion-diapositivas-workflows.md)** |
| Deck | [`../slides/Git-Beyond-the-Basics-II.pptx`](../slides) | **[`../slides/Git-Beyond-the-Basics-II-Workflows.pptx`](../slides)** |
| Deshacer (reset/revert/reflog) | 8 min | 4 min |
| Estrategias de fusión | 4 min | 3 min — desde volver el CI obligatorio |
| Etiquetar y publicar | 4 min | 3 min — el tag como *disparador* |
| **Actions y automatización** | **8 min** | **13 min** |
| Wiki y Gist | 2 min | 1 min |

Elige la **enfocada en workflows** cuando la sala ya sabe `reset` y `revert` y el valor está
en lo que pasa después de un merge. Elige la **balanceada** para una sala de seniority
mezclada, o cuando nadie tiene todavía un pipeline de CI.

## Todo lo demás

| Archivo | Qué es |
|---|---|
| [`guia-facilitador.md`](guia-facilitador.md) | Material de estudio: conceptos, comandos exactos, los errores que verás en tu equipo. Léela primero si vas a dictar el taller. Su agenda sigue la edición balanceada. |
| [`../CHEATSHEET.md`](../CHEATSHEET.md) | Una página para repartir. *(En inglés — dime si la quieres traducida.)* |
| [`../WORKSHOP.md`](../WORKSHOP.md) | El runbook de demos: cada comando, corrido contra este repo. *(En inglés.)* |
| [`../.github/README.md`](../.github/README.md) | Qué hace cada workflow y cómo encadenan. Central en la edición de workflows. *(En inglés.)* |

## Las diapositivas

Los dos `.pptx` están en [`../slides/`](../slides) y **traen notas del orador en español en
cada diapositiva**: la narración, qué demostrar y qué preguntarle a la sala. Abre el panel de
notas antes de presentar.

Los decks se generan, no se editan a mano — mira [`../slides/README.md`](../slides/README.md).

---

## Por qué esto vive en `/docs` y no en la Wiki

La parada 06 del taller, aplicada a sí misma:

- **`/docs`** guarda lo que describe el material y tiene que cambiar *con* él: una edición al
  deck y una a su guion caen en el mismo pull request.
- **La [wiki](https://github.com/KevinMatamoros/checkout-kit/wiki)** guarda el runbook de
  release, el postmortem del incidente, el onboarding y el FAQ: otro ritmo, editado por gente
  que no abre PRs.
- **Un [gist](https://gist.github.com/KevinMatamoros/e2485be71323bef1970840a684facbc6)** es
  para algo efímero que le pasas a alguien una vez.
