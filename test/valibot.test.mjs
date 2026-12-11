import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { probarCasos } from "./casos.mjs";
import * as esquemas from "@factura-api/ruc/valibot";
import { safeParse } from "valibot";

probarCasos({
  describe,
  test,
  assert,
  nombre: "Valibot",
  obtener: (n) => esquemas[n](),
  validar(esquema, entrada) {
    const resultado = safeParse(esquema, entrada);
    return { valido: resultado.success, valor: resultado.output };
  },
});
