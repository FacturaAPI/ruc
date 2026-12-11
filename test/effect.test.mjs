import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { probarCasos } from "./casos.mjs";
import * as esquemas from "@factura-api/ruc/effect";
import { Schema } from "effect";

probarCasos({
  describe,
  test,
  assert,
  nombre: "Effect",
  obtener: (n) => esquemas[n.replace(/^rcu/, "ruc").replace(/^./, (c) => c.toUpperCase())],
  validar(esquema, entrada) {
    const resultado = Schema.decodeUnknownExit(esquema)(entrada);
    return resultado._tag === "Success"
      ? { valido: true, valor: resultado.value }
      : { valido: false, valor: undefined };
  },
});
