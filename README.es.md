# Sezzle Calculator

> [Read in English](README.md)

Una calculadora full-stack: un frontend en React + TypeScript que se comunica con una API
REST en Go. El backend es la única fuente de verdad para cada cálculo y usa aritmética
decimal exacta, así que `0.1 + 0.2` da `0.3` y no `0.30000000000000004`.

## Funcionalidades

- Suma, resta, multiplicación y división
- Aritmética decimal exacta ([shopspring/decimal](https://github.com/shopspring/decimal))
- Validación y manejo de errores en ambas capas (números inválidos, campos faltantes, división por cero)
- Respuestas JSON con un formato de error consistente
- Interfaz responsive y accesible (navegación con teclado, avisos para lectores de pantalla)
- Tests unitarios con informe de cobertura en backend y frontend

## Estructura del proyecto

```
.
├── backend/                    API REST en Go
│   ├── cmd/server/             Punto de entrada: arranca el servidor HTTP
│   └── internal/
│       ├── calculator/         Lógica de cálculo (sin HTTP ni JSON)
│       └── api/                Handlers HTTP: entra JSON, sale JSON
└── frontend/                   React + TypeScript (Vite)
    └── src/
        ├── api/client.ts       El único archivo que sabe que existe un backend
        ├── lib/validation.ts   Validaciones puras del lado del cliente
        ├── hooks/useCalculator.ts  Estado y comportamiento de la pantalla
        └── components/         Componentes visuales
```

## Requisitos

- Go 1.27+
- Node.js 22+ y npm

## Cómo correrlo en local

Levanta el backend y el frontend en dos terminales.

**1. Backend** (corre en http://localhost:8080):

```bash
cd backend
go run ./cmd/server
```

El puerto se puede cambiar con la variable de entorno `PORT`.

**2. Frontend** (corre en http://localhost:5173):

```bash
cd frontend
npm install
npm run dev
```

Abre http://localhost:5173. En desarrollo, Vite reenvía toda petición a `/api` hacia el
backend, así que no hay que configurar CORS.

## Cómo correr los tests

**Backend:**

```bash
cd backend
go test ./... -cover
```

Para un informe de cobertura en HTML:

```bash
go test ./... -coverprofile=coverage.out
go tool cover -html=coverage.out
```

**Frontend:**

```bash
cd frontend
npm test            # corre una vez
npm run coverage    # con cobertura; informe HTML en frontend/coverage/index.html
```

| Capa     | Paquete / carpeta              | Cobertura |
| -------- | ------------------------------ | --------- |
| Backend  | `internal/calculator`          | 100%      |
| Backend  | `internal/api`                 | 94.6%     |
| Frontend | toda la lógica y componentes   | 100%      |

`cmd/server/main.go` y `App.tsx` no se testean a propósito: solo conectan piezas y no tienen
lógica.

## API

### `POST /api/v1/calculate`

**Petición**

json
{ "operation": "divide", "a": "10", "b": "4" }
```

- operation: una de `add`, `subtract`, `multiply`, `divide`
- a, b: números enviados como texto, para no perder precisión al leer el JSON

**Éxito — `200 OK`**

json
{ "result": "2.5" }

**Error — `400 Bad Request`**

json
{ "error": "division by zero is not allowed" }


| Situación                           | Status | error                            |
| ----------------------------------- | ------ | ----------------------------------- |
| División por cero                   | 400    | `division by zero is not allowed`   |
| Operación desconocida               | 400    | `unknown operation "modulo"`        |
| Falta un número                     | 400    | `field "b" is required`             |
| No es un número                     | 400    | `field "a" must be a valid number`  |
| JSON mal formado o campo desconocido | 400   | `invalid JSON body`                 |
| Método distinto de POST             | 405    | —                                   |

### Ejemplos con curl

bash
# 10 / 4 = 2.5
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"divide","a":"10","b":"4"}'

# Decimales exactos: 0.1 + 0.2 = 0.3
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"add","a":"0.1","b":"0.2"}'

# División por cero -> 400
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"divide","a":"10","b":"0"}'

> Windows PowerShell: PowerShell altera las comillas dentro de `-d`. Lo más simple es
> guardar el JSON en un archivo y enviarlo con `curl.exe ... -d "@body.json"`.

## Decisiones de diseño

**El backend es la única fuente de verdad.** El frontend valida la entrada para dar respuesta
inmediata, pero nunca calcula. Cualquier otro cliente (app móvil, script) obtiene exactamente
los mismos resultados, y el backend vuelve a validar todo porque no puede confiar en sus
clientes.

**Aritmética decimal exacta.** El punto flotante binario no puede representar valores como
`0.1` de forma exacta. En un contexto financiero, un error de redondeo es un bug real, por eso
el backend usa `shopspring/decimal`. Los números viajan como texto en el JSON porque, si no,
JavaScript los convertiría a punto flotante antes de llegar al servidor. Las divisiones
infinitas (por ejemplo `10 / 3`) se cortan en 16 decimales, el valor por defecto de la librería.

**Backend en capas.** `internal/calculator` es lógica pura, sin HTTP ni JSON, y por eso es muy
fácil de testear. `internal/api` solo traduce HTTP a llamadas a la calculadora, y los errores de
la calculadora a códigos HTTP, usando errores centinela (`ErrDivisionByZero`) con `errors.Is` en
vez de comparar textos. `cmd/server` solo arranca el servidor.

**Solo la librería estándar para HTTP.** Desde Go 1.22, `net/http` permite rutas por método
(`"POST /api/v1/calculate"`), que además responden `405` a otros métodos. Un framework sumaría
una dependencia sin beneficio para un solo endpoint. El handler limita el tamaño del cuerpo y
rechaza campos JSON desconocidos, y el servidor define timeouts de lectura y escritura.

**Un solo endpoint versionado.** Un único `POST /api/v1/calculate` con un campo `operation`
mantiene la API pequeña. Agregar una operación es un `case` más en la calculadora. El prefijo
`v1` permite cambios incompatibles en el futuro sin romper a los clientes actuales.

**La misma separación en el frontend.** `api/client.ts` habla con el servidor y verifica la
forma de la respuesta en tiempo de ejecución (TypeScript no puede verificar lo que llega por la
red). `lib/validation.ts` tiene reglas puras, `useCalculator` coordina y los componentes solo
dibujan.

**Interfaz.** Un formulario (dos números + operación) corresponde uno a uno con la API y es
cómodo para pegar montos. El diseño es sobrio a propósito: paleta de papel y tinta con un solo
color de acento, íconos de [Lucide](https://lucide.dev) y cifras tabulares para que los dígitos
queden alineados como en un libro contable. Los campos usan `type="text"` con
`inputMode="decimal"`: el celular muestra el teclado numérico, pero el navegador no reformatea
el valor como puede hacerlo `type="number"`.

**Tests.** Los tests de Go son *table-driven*; los handlers HTTP se prueban con `httptest`, sin
levantar un servidor. Los tests del frontend usan Vitest (comparte la configuración de Vite) y
Testing Library, que busca elementos por etiqueta y rol como lo haría un usuario, así que los
tests sobreviven a cambios visuales.

**Sin Docker.** Era opcional; preferí invertir ese tiempo en tests y documentación.

## Cómo usé la IA

Construí este proyecto con Claude como compañero de programación y tutor. Quería entender cada
decisión, no solo obtener código que funcione, así que pedí explicaciones en cada paso y tomé
yo las decisiones clave. Escribí a mano la lógica central de cálculo (`internal/calculator`);
para el resto, la IA generó cada parte, me la explicó, y yo la revisé, la ejecuté y la commiteé
paso a paso. El historial de commits refleja ese orden.

Prompts principales (resumidos):

1. "Ayúdame a diseñar una calculadora con frontend en React + TypeScript y backend REST en Go.
   Quiero aprender: explícame cada paso y el porqué." → arquitectura en capas, un endpoint,
   backend como fuente de verdad.
2. "Usemos una librería decimal." → `shopspring/decimal`, números como texto en el JSON.
3. "Guíame mientras escribo la función `Calculate`." → la escribí con un esqueleto y pistas;
   pedí explicación cuando me trabé.
4. "Escribe tests table-driven para la calculadora."
5. "Crea la capa HTTP solo con `net/http`, errores en JSON y tests."
6. "No quiero Docker a menos que sea realmente necesario." → descartado.
7. "Conecta el frontend con la API." → proxy de Vite y cliente tipado.
8. "Crea un hook `useCalculator` y validaciones separadas de los componentes."
9. "Quiero una interfaz que no se sienta hecha por IA, con librerías que usan diseñadores,
   como Lucide."
10. "Agrega tests del frontend con cobertura." → Vitest + Testing Library.
11. "Escribe el README."
