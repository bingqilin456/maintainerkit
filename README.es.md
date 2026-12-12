# MaintainerKit

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

Convierte una issue o un pull request de GitHub en un informe de triaje de solo lectura con enlaces al código, los commits y CI. La salida solo está disponible en chino e inglés. El comando nunca escribe en el repositorio, publica comentarios, cambia etiquetas, aprueba o fusiona pull requests, ni ejecuta el código reportado.

## Pruébalo con un solo comando

Requiere Node.js 20.12+ y npm.

Usa [gh-triage-brief](https://www.npmjs.com/package/gh-triage-brief). El paquete `maintainerkit` de npm pertenece a otro proyecto.

El primer comando es una comprobación de evidencia sin credenciales. Lee datos públicos de GitHub e imprime un paquete de evidencia; no llama a un modelo.

```sh
npx --yes --registry=https://registry.npmjs.org/ gh-triage-brief@0.2.6 'amannn/action-semantic-pull-request#295' --evidence-only --lang en
```

La opción `--registry` hace que `npx` use el registro oficial de npm en lugar de un espejo configurado que podría estar desactualizado.

`--evidence-only` también lee GitHub, por lo que los límites anónimos de GitHub pueden bloquear una ejecución en vivo.

El segundo comando genera un informe completo de triaje con modelo. Configure primero tanto `GITHUB_TOKEN` como `OPENAI_API_KEY`. El comando de GitHub Release que aparece a continuación sigue disponible como entrada alternativa.

```sh
npm exec --yes --package=https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.6/maintainerkit-0.2.6.tgz -- maintainerkit 'amannn/action-semantic-pull-request#295' --lang en
```

Su primera ejecución descarga el tarball público de v0.2.6 desde GitHub y lo almacena en caché con npm; no se necesita un checkout ni una instalación global. La salida se muestrea y es acotada; no es un escaneo completo del repositorio ni una verificación independiente.

Reemplace solo el destino entre comillas por una URL completa de issue o PR, como `https://github.com/amannn/action-semantic-pull-request/issues/294` o `https://github.com/amannn/action-semantic-pull-request/pull/295/files`. Se aceptan los sufijos `/files`, `/commits` y `/checks`, las cadenas de consulta y los fragmentos.

Para usar la entrada npm con el informe completo, configure ambas variables de entorno y quite `--evidence-only` del primer comando.

### ¿Ya lo probaste?

- **Me ayudó:** indique qué evidencia o campo del informe resultó útil.
- **No lo entendí:** señale el comando, campo o texto que resultó confuso.
- **No pude ejecutarlo:** incluya el destino público, el comando ejecutado y la salida de error sin secretos.

Use la [plantilla de comentarios para mantenedores](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md). No incluya tokens de acceso, repositorios privados ni otros datos privados. Para realizar una primera prueba guiada y conocer el límite de datos, consulte la [guía piloto para mantenedores](https://github.com/bingqilin456/maintainerkit/blob/main/docs/adoption/maintainer-pilot.md).

## Ejemplo de evidencia

Los siguientes ejemplos provienen de autopruebas realizadas por el autor. Muestran la salida observada, no una adopción independiente, un respaldo ni una verificación de corrección.

La v0.2.6 comprueba hasta tres enlaces completos a commits del mismo repositorio en el cuerpo y los comentarios de la issue como referencias, no como correcciones confirmadas.

- **[DebateForge #42](https://github.com/bingqilin456/DebateForge/issues/42):** en el mismo commit, [`ebf4aa0`](https://github.com/bingqilin456/DebateForge/commit/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482), el recuento de evidencia de código bajó de 22 en v0.2.4 a 7 en v0.2.5. Aquí hay un enlace fijado a un commit de cada una de las tres rutas citadas en la issue: [`theme.css`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/styles/theme.css) (a nivel de archivo), [`DojoView.vue`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/views/DojoView.vue#L713) y [`App.vue`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/App.vue#L385). Ninguna ejecución registró un límite de recopilación. La muestra más pequeña no demuestra que los siete enlaces sean correctos o pertinentes.
- **PR #295:** esta es una observación del autor de v0.1.0. El [registro público](https://github.com/amannn/action-semantic-pull-request/pull/295) asocia el PR con 2 archivos modificados, incluido [`src/parseConfig.js`](https://github.com/amannn/action-semantic-pull-request/blob/1337dc5030fa93125957053c3bddd98be5056de3/src/parseConfig.js) fijado, 1 commit en [`1337dc5`](https://github.com/amannn/action-semantic-pull-request/commit/1337dc5030fa93125957053c3bddd98be5056de3) y la issue vinculada [`#294`](https://github.com/amannn/action-semantic-pull-request/issues/294). El extracto registró 0 registros de CI y ningún límite de recopilación; eso no significa que el PR no se haya probado o que sea correcto.

Consulte el [extracto completo del PR #295](docs/validation/public-cases.md#credential-free-pr-295-evidence-excerpt) o los [detalles públicos de validación](docs/validation/public-cases.md). Si falta un enlace de evidencia o no resulta útil, informe ese enlace, sin datos privados, mediante la [plantilla de comentarios](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md) del repositorio.

## Autenticación y límites

`GITHUB_TOKEN` es opcional para ejecuciones públicas con `--evidence-only`, pero se recomienda. El acceso anónimo a la API de GitHub está limitado a 60 solicitudes por hora, y normalmente el cupo se comparte con todos los usuarios detrás de la misma dirección IP. Ese límite puede impedir una ejecución en vivo incluso cuando el paquete se descargó correctamente. Use un token de solo lectura para disponer de los límites autenticados.

El endpoint de búsqueda de código autenticado de GitHub no puede usarse de forma anónima. Por lo tanto, una ejecución sin token no tiene cobertura de búsqueda de código, y cualquier límite de recopilación resultante debe figurar en el paquete de evidencia.

En v0.2.5, cuando una issue cita rutas de código fuente del repositorio verificadas en el árbol permitido, los candidatos de código se limitan a esos archivos nombrados y se omite la búsqueda genérica de código. Las hojas de estilo y los archivos Markdown verificados siguen siendo evidencia solo a nivel de archivo, por lo que todavía se aplican el mecanismo alternativo de palabras clave de ruta y la búsqueda de código autenticada. Sin una ruta de origen explícita verificada, ese mecanismo alternativo se mantiene.

Un informe completo de IA todavía requiere tanto `GITHUB_TOKEN` como `OPENAI_API_KEY`. `--evidence-only` nunca llama al modelo.

## Ejecutar desde el código fuente

Use Node.js 24 para el código fuente de TypeScript y sus pruebas integradas de TypeScript. Ejecute los comandos desde la raíz del repositorio. Configure estas variables de entorno o cree un archivo `.env` local:

```dotenv
# Optional for public evidence-only; recommended for authenticated limits.
GITHUB_TOKEN=your_read_only_github_token
# Required only for a full AI report.
OPENAI_API_KEY=your_model_api_key
# Optional for a compatible provider:
# OPENAI_BASE_URL=https://your-provider.example/v1
# OPENAI_MODEL=your_structured_output_model
```

```sh
npx tsx triage.ts 'octocat/Hello-World#7'
```

El destino posicional es obligatorio. Puede ser `owner/repo#123` o una URL completa de issue o PR de GitHub, como `https://github.com/octocat/Hello-World/issues/7` o `https://github.com/octocat/Hello-World/pull/8`. Las URL de pull request pueden incluir `/files`, `/commits` o `/checks`; se aceptan barras finales, parámetros de consulta y fragmentos. MaintainerKit detecta automáticamente issues y pull requests a partir de GitHub. El chino es el valor predeterminado por compatibilidad con versiones anteriores. Use `--lang en` para encabezados, textos alternativos e instrucciones del modelo en inglés.

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --lang en
npx tsx triage.ts 'octocat/Hello-World#7' --format json
npx tsx triage.ts 'octocat/Hello-World#7' --out report.md
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --format json --out report.json
npx tsx triage.ts 'octocat/Hello-World#8'
npx tsx triage.ts 'https://github.com/octocat/Hello-World/issues/7' --lang en
npx tsx triage.ts 'https://github.com/octocat/Hello-World/pull/8/files' --evidence-only
```

### Configuración del modelo y la salida

El informe completo usa un endpoint `/chat/completions` compatible con OpenAI. `OPENAI_BASE_URL` tiene como valor predeterminado `https://api.openai.com/v1`, `OPENAI_MODEL` tiene como valor predeterminado `gpt-4o-mini` y `OPENAI_API_KEY` se envía como credencial bearer. Configure las dos variables opcionales para usar un proveedor compatible y un modelo que admita el JSON Schema estricto solicitado.

El modelo debe devolver el informe como JSON que coincida con el esquema de MaintainerKit. Los campos de respuesta o los ID de evidencia no válidos activan como máximo un reintento de formato.

`--format md|json` controla solo el formato de salida de la CLI y tiene como valor predeterminado `md`. Markdown es el informe de triaje legible por humanos. JSON incluye el mismo informe además del paquete de evidencia y los ID de evidencia de fusión observados, con un `formatVersion` estable para scripts. `--out <file>` escribe el formato seleccionado en un archivo en lugar de la salida estándar.

El triaje de pull requests también registra el estado de borrador o fusionado, las ramas base y head y su SHA, los recuentos de líneas y archivos, los archivos modificados con extractos de parches, los commits del pull request, las issues referenciadas del mismo repositorio y las ejecuciones de comprobaciones de CI, además de los estados del commit head. Los archivos modificados usan la URL de blob fijada que devuelve GitHub. Por lo tanto, los archivos eliminados apuntan a su versión anterior; si GitHub no devuelve una URL de blob fijada verificada, el enlace recurre a la página Files del pull request. Los enlaces a archivos no siempre se reescriben al SHA head.

## Ayuda y versión

`--help` y `--version` no leen `.env`, no requieren credenciales ni contactan con GitHub. Ambos finalizan con el estado 0.

```sh
npx tsx triage.ts --help
npx tsx triage.ts -h
npx tsx triage.ts --version
npx tsx triage.ts -v
```

## Instalación persistente opcional

El comando de primera ejecución no instala MaintainerKit de forma permanente. Instale el tarball público de v0.2.6 solo si desea tener un comando `maintainerkit` disponible de forma continua:

```sh
npm install --global https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.6/maintainerkit-0.2.6.tgz
maintainerkit --help
maintainerkit --version
```

Esto instala el binario JavaScript empaquetado del recurso de la versión y no depende de una publicación en el registro de npm. El entorno de ejecución empaquetado admite Node.js 20.12+.

## Inspeccionar la evidencia sin un modelo

`--evidence-only` recopila la evidencia de GitHub pero nunca llama al endpoint compatible con OpenAI. Produce un paquete portátil que contiene los metadatos de la issue o del pull request, los comentarios de la discusión, los enlaces y extractos de cada elemento de evidencia recopilado, y cualquier límite de recopilación.

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --evidence-only
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --evidence-only --format json
npx tsx triage.ts 'https://github.com/octocat/Hello-World/issues/7' --evidence-only
```

El paquete Markdown está diseñado para pegarse en Codex o ChatGPT y obtener una segunda opinión. El paquete JSON está diseñado para inspección o para herramientas. Los ID de evidencia coinciden con los índices basados en cero usados en los informes completos de triaje. `--format` y `--evidence-only` pueden aparecer en cualquier orden.

Los informes van a la salida estándar de forma predeterminada. `--out <file>` escribe en su lugar el formato Markdown o JSON seleccionado en el disco, incluido un salto de línea final. La primera ejecución de npx puede solicitar la instalación de tsx. El modelo predeterminado es gpt-4o-mini. Usted paga a su proveedor de modelos por las solicitudes. No se requiere ningún servicio alojado.

Con `--lang en`, todas las etiquetas, anotaciones de evidencia, errores y notas de límites de recopilación generados por MaintainerKit están en inglés. El texto de las issues o pull requests proporcionado por el usuario, los comentarios, las etiquetas, los mensajes de commit y el código permanecen en su idioma original.

## Ejecutar las pruebas

Las pruebas del código fuente usan Node.js 24 para la compatibilidad integrada con TypeScript. El entorno de ejecución empaquetado admite Node.js 20.12+, pero esa versión mínima anterior no es el entorno admitido para las pruebas del código fuente. Ni el código fuente ni el paquete tienen dependencias de ejecución.

```sh
npm test
node --check triage.ts
node --test triage.test.ts
```

CI ejecuta los dos últimos comandos en cada push y pull request. Consulte los [casos públicos de validación](docs/validation/public-cases.md) para conocer las comprobaciones de issues y pull requests realizadas por el autor.

## Qué significa el informe

- **Categoría y exhaustividad del contexto:** para las issues, una evaluación del modelo sobre el entorno, los pasos, el comportamiento esperado y el comportamiento observado; para los pull requests, la motivación, el resumen de cambios, la evidencia de validación y los riesgos. No es una probabilidad de que el informe sea correcto.
- **Posibles duplicados:** seleccionados entre un máximo de otras 50 issues recientes. No es una búsqueda en todo el historial de issues.
- **Pull requests:** se usa el mismo esquema de informe para la exhaustividad del contexto de cambios, las issues referenciadas, los archivos modificados, los commits y CI en el SHA head. Una marca verde no demuestra que el cambio sea correcto.
- **Evidencia:** para las issues, líneas de archivos coincidentes por palabras clave con enlaces fijados a commits, commits candidatos del historial reciente, la cronología de la issue o los PR fusionados referenciados allí, y las comprobaciones y estados en los commits vinculados o en los head de los PR con referencias cruzadas. Los archivos de hojas de estilo o Markdown citados explícitamente en el árbol permitido pueden conservarse como evidencia de archivo fijada a commits cuando no se selecciona ninguna coincidencia de línea; esa conservación no es una búsqueda genérica de código y no establece por sí misma la pertinencia. Si no se verifica ninguna coincidencia de símbolo específica, no se inventa ninguna línea. Es posible que falten fuentes opcionales de PR mientras queda evidencia parcial; los límites de recopilación revelan las fallas de la API.
- **Siguiente paso:** una acción sugerida y una respuesta editable. No se envía nada al autor del reporte.

**Privacidad y límites:** en el modo de triaje normal, el texto seleccionado de la issue o del pull request y los extractos de hasta ocho comentarios de la cronología, los títulos y extractos de los candidatos, los mensajes de commit, los nombres de las comprobaciones y los fragmentos de código se envían al endpoint de modelo configurado. Use solo repositorios que pueda compartir con ese proveedor. `--evidence-only` omite esa solicitud al modelo, pero sigue leyendo GitHub y puede escribir los datos devueltos en stdout o en `--out`; las ejecuciones públicas pueden funcionar de forma anónima dentro del límite de frecuencia compartido de GitHub, mientras que las ejecuciones autenticadas pueden usar la búsqueda de código. El modelo puede seleccionar evidencia irrelevante; inspeccione los enlaces antes de actuar. “未找到” y “None” significan que no se seleccionó ningún elemento de apoyo entre la evidencia muestreada, no una prueba de ausencia. Las fallas opcionales de la API se indican por separado.
