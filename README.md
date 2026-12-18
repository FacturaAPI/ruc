# @factura-api/ruc

Esquemas de validación para la cédula y el RUC ecuatorianos, disponibles para
[Zod](https://zod.dev), [Valibot](https://valibot.dev) y [Effect](https://effect.website).

Todos los esquemas recortan los espacios alrededor de la entrada antes de validar y
devuelven el valor recortado.

## Instalación

```sh
pnpm add @factura-api/ruc
```

Instala además la librería que vayas a usar; las tres son dependencias peer opcionales:

| Import                | Peer requerido |
| --------------------- | -------------- |
| `@factura-api/ruc/zod`    | `zod` ^4.5     |
| `@factura-api/ruc/valibot`| `valibot` ^1.5 |
| `@factura-api/ruc/effect` | `effect` ^4    |

## Esquemas

| Zod / Valibot        | Effect               | Acepta                                                  |
| -------------------- | -------------------- | ------------------------------------------------------- |
| `cedula()`           | `Cedula`             | Cédula de persona natural (10 dígitos, módulo 10)       |
| `rucPersona()`       | `RucPersona`         | RUC de persona natural (cédula + `001`)                 |
| `rucOrgPrivada()`    | `RucOrgPrivada`      | RUC de organización privada (13 dígitos)                |
| `rucOrgPublica()`    | `RucOrgPublica`      | RUC de entidad pública (13 dígitos)                     |
| `idPersonaNatural()` | `IdPersonaNatural`   | Cédula o RUC de persona natural                         |
| `rcuPersonaJuridica()` | `RucPersonaJuridica` | RUC de organización privada o pública                 |
| `ruc()`              | `Ruc`                | Cualquier RUC (persona, privada o pública)              |
| `consumidorFinal()`  | `ConsumidorFinal`    | Consumidor final: exactamente `9999999999999`           |

En Zod y Valibot los esquemas son funciones que devuelven el esquema; en Effect son
esquemas con marca (`Cedula`, …) que además exportan su tipo homónimo; `ConsumidorFinal` es un
literal sin marca.

El consumidor final es la identificación genérica que el SRI acepta en facturas a
compradores no identificados. No es un RUC válido (`ruc()` lo rechaza), así que se
combina explícitamente donde corresponda. Su tipo de salida es el literal
`"9999999999999"`:

```ts
// Zod
const comprador = z.union([idPersonaNatural(), rcuPersonaJuridica(), consumidorFinal()]);
// Valibot
const comprador = v.union([idPersonaNatural(), rcuPersonaJuridica(), consumidorFinal()]);
// Effect
const Comprador = Schema.Union([IdPersonaNatural, RucPersonaJuridica, ConsumidorFinal]);
```

## Uso

Los esquemas se componen como cualquier otro campo dentro de objetos más complejos.
Los ejemplos modelan un cliente de factura que puede identificarse con cédula o RUC.

### Zod

```ts
import * as z from "zod";
import { cedula, idPersonaNatural, ruc } from "@factura-api/ruc/zod";

const Cliente = z.object({
  nombre: z.string().min(1),
  identificacion: idPersonaNatural(), // cédula o RUC de persona natural
  email: z.email().optional(),
});

const Factura = z.object({
  emisor: z.object({ ruc: ruc(), razonSocial: z.string() }),
  cliente: Cliente,
  // Una factura puede tener varios responsables, todos con cédula válida.
  autorizados: z.array(cedula()).max(3),
});

type Factura = z.infer<typeof Factura>;

const resultado = Factura.safeParse(entrada);
if (!resultado.success) {
  // Cada issue trae la ruta completa, p. ej. ["cliente", "identificacion"].
  for (const { path, message } of resultado.error.issues) console.log(path.join("."), message);
}
```

### Valibot

```ts
import * as v from "valibot";
import { cedula, idPersonaNatural, ruc } from "@factura-api/ruc/valibot";

const Cliente = v.object({
  nombre: v.pipe(v.string(), v.minLength(1)),
  identificacion: idPersonaNatural(),
  email: v.optional(v.pipe(v.string(), v.email())),
});

const Factura = v.object({
  emisor: v.object({ ruc: ruc(), razonSocial: v.string() }),
  cliente: Cliente,
  autorizados: v.pipe(v.array(cedula()), v.maxLength(3)),
});

type Factura = v.InferOutput<typeof Factura>;

const resultado = v.safeParse(Factura, entrada);
if (!resultado.success) {
  console.log(v.flatten(resultado.issues).nested);
}
```

### Effect

Los esquemas con marca se usan directamente como campos y propagan su tipo nominal:

```ts
import { Schema } from "effect";
import { Cedula, IdPersonaNatural, Ruc, isCedula } from "@factura-api/ruc/effect";

const Cliente = Schema.Struct({
  nombre: Schema.NonEmptyString,
  identificacion: IdPersonaNatural,
  email: Schema.optional(Schema.String),
});

const Factura = Schema.Struct({
  emisor: Schema.Struct({ ruc: Ruc, razonSocial: Schema.String }),
  cliente: Cliente,
  autorizados: Schema.Array(Cedula).check(Schema.isMaxLength(3)),
});

type Factura = typeof Factura.Type; // emisor.ruc: Ruc, autorizados: readonly Cedula[]

const factura = Schema.decodeUnknownSync(Factura)(entrada);
```

Si necesitas un campo de texto sin marca nominal, compón el check directamente:

```ts
const Documento = Schema.Struct({ cedula: Schema.String.check(isCedula) });
```

Checks disponibles: `isCedula`, `isRucPersona`, `isRucOrgPrivada`, `isRucOrgPublica`.

## Pruebas

```sh
pnpm test
```

Los casos compartidos están en `test/casos.mjs` y hay un archivo de test por librería.
