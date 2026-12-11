import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { probarCasos } from "./casos.mjs";
import * as esquemas from "@factura-api/ruc/zod";

probarCasos({
  describe,
  test,
  assert,
  nombre: "Zod",
  obtener: (n) => esquemas[n](),
  validar(esquema, entrada) {
    const resultado = esquema.safeParse(entrada);
    return { valido: resultado.success, valor: resultado.data };
  },
});
