/**
 * Esquemas de Effect para la cédula y el RUC ecuatorianos.
 *
 * Cada documento se expone de dos formas:
 * - un check (`isCedula`, `isRucPersona`, …) que se compone con cualquier esquema de texto:
 *   `Schema.String.check(isCedula)`;
 * - un esquema con marca (`Cedula`, `RucPersona`, …) que recorta espacios, valida y devuelve un
 *   tipo nominal, junto con su tipo homónimo: `type Cedula = typeof Cedula.Type`.
 */
import { Schema, SchemaTransformation } from "effect";
import {
  CODIGO_ESTABLECIMIENTO_PRINCIPAL,
  CONSUMIDOR_FINAL,
  LONGITUD_CEDULA,
  LONGITUD_RUC,
  REGEX_DIGITOS,
  esCodigoProvinciaValido,
  esTipoEntidadPublica,
  esTipoOrganizacionPrivada,
  esTipoPersonaNatural,
  esVerificadorEntidadPublicaValido,
  esVerificadorPersonaNaturalValido,
} from "./utils.ts";

// Checks
// Los checks de forma (longitud, dígitos, sufijo) abortan: las reglas siguientes leen dígitos por
// posición y solo tienen sentido sobre una cadena con la forma correcta.

/**
 * Cédula de una persona natural: 10 dígitos, provincia del 01 al 24 o 30 para extranjeros,
 * tercer dígito del 0 al 5 y décimo dígito verificado con módulo 10.
 */
export const isCedula = Schema.makeFilterGroup<string>(
  [
    Schema.isBetweenLength(LONGITUD_CEDULA, LONGITUD_CEDULA, {
      message: "La cédula contiene 10 dígitos",
    }).abort(),
    Schema.isPattern(REGEX_DIGITOS, { message: "El número debe contener solo dígitos" }).abort(),
    Schema.makeFilter<string>(esCodigoProvinciaValido, { message: "Código de provincia inválido" }),
    Schema.makeFilter<string>(esTipoPersonaNatural, {
      message: "Cédula de persona natural inválida",
    }),
    Schema.makeFilter<string>(esVerificadorPersonaNaturalValido, {
      message: "Dígito verificador de cédula inválido",
    }),
  ],
  { expected: "una cédula ecuatoriana" },
);

/** RUC de una persona natural: una cédula válida seguida de `001`. */
export const isRucPersona = Schema.makeFilterGroup<string>(
  [
    Schema.isBetweenLength(LONGITUD_RUC, LONGITUD_RUC, {
      message: "El RUC contiene 13 dígitos",
    }).abort(),
    Schema.isPattern(REGEX_DIGITOS, { message: "El número debe contener solo dígitos" }).abort(),
    Schema.isEndingWith(CODIGO_ESTABLECIMIENTO_PRINCIPAL, {
      message: "El RUC termina en 001",
    }).abort(),
    Schema.makeFilter<string>(esCodigoProvinciaValido, { message: "Código de provincia inválido" }),
    Schema.makeFilter<string>(esTipoPersonaNatural, { message: "RUC de persona natural inválido" }),
    Schema.makeFilter<string>(esVerificadorPersonaNaturalValido, {
      message: "Dígito verificador del RUC inválido",
    }),
  ],
  { expected: "un RUC de persona natural" },
);

/** RUC de una organización privada: 13 dígitos, provincia válida, un 9 en la tercera posición y `001`. */
export const isRucOrgPrivada = Schema.makeFilterGroup<string>(
  [
    Schema.isBetweenLength(LONGITUD_RUC, LONGITUD_RUC, {
      message: "El RUC contiene 13 dígitos",
    }).abort(),
    Schema.isPattern(REGEX_DIGITOS, { message: "El número debe contener solo dígitos" }).abort(),
    Schema.isEndingWith(CODIGO_ESTABLECIMIENTO_PRINCIPAL, {
      message: "El RUC termina en 001",
    }).abort(),
    Schema.makeFilter<string>(esCodigoProvinciaValido, { message: "Código de provincia inválido" }),
    Schema.makeFilter<string>(esTipoOrganizacionPrivada, {
      message: "RUC de organización privada inválido",
    }),
  ],
  { expected: "un RUC de organización privada" },
);

/**
 * RUC de una entidad pública: 13 dígitos, provincia válida, un 6 en la tercera posición, `001` y
 * noveno dígito verificado con módulo 11.
 */
export const isRucOrgPublica = Schema.makeFilterGroup<string>(
  [
    Schema.isBetweenLength(LONGITUD_RUC, LONGITUD_RUC, {
      message: "El RUC contiene 13 dígitos",
    }).abort(),
    Schema.isPattern(REGEX_DIGITOS, { message: "El número debe contener solo dígitos" }).abort(),
    Schema.isEndingWith(CODIGO_ESTABLECIMIENTO_PRINCIPAL, {
      message: "El RUC termina en 001",
    }).abort(),
    Schema.makeFilter<string>(esCodigoProvinciaValido, { message: "Código de provincia inválido" }),
    Schema.makeFilter<string>(esTipoEntidadPublica, { message: "RUC de entidad pública inválido" }),
    Schema.makeFilter<string>(esVerificadorEntidadPublicaValido, {
      message: "Dígito verificador del RUC inválido",
    }),
  ],
  { expected: "un RUC de entidad pública" },
);

// Esquemas

/** Cédula ecuatoriana. Recorta espacios antes de validar. Ver {@link isCedula}. */
export const Cedula = Schema.Trim.check(isCedula)
  .pipe(Schema.brand("Cedula"))
  .annotate({ identifier: "Cedula", title: "Cédula" });
export type Cedula = typeof Cedula.Type;

/** RUC de persona natural. Recorta espacios antes de validar. Ver {@link isRucPersona}. */
export const RucPersona = Schema.Trim.check(isRucPersona)
  .pipe(Schema.brand("RucPersona"))
  .annotate({ identifier: "RucPersona", title: "RUC de persona natural" });
export type RucPersona = typeof RucPersona.Type;

/** RUC de organización privada. Recorta espacios antes de validar. Ver {@link isRucOrgPrivada}. */
export const RucOrgPrivada = Schema.Trim.check(isRucOrgPrivada)
  .pipe(Schema.brand("RucOrgPrivada"))
  .annotate({ identifier: "RucOrgPrivada", title: "RUC de organización privada" });
export type RucOrgPrivada = typeof RucOrgPrivada.Type;

/** RUC de entidad pública. Recorta espacios antes de validar. Ver {@link isRucOrgPublica}. */
export const RucOrgPublica = Schema.Trim.check(isRucOrgPublica)
  .pipe(Schema.brand("RucOrgPublica"))
  .annotate({ identifier: "RucOrgPublica", title: "RUC de entidad pública" });
export type RucOrgPublica = typeof RucOrgPublica.Type;

/** Identificación de una persona natural: {@link Cedula} o {@link RucPersona}. */
export const IdPersonaNatural = Schema.Union([Cedula, RucPersona], { mode: "oneOf" }).annotate({
  identifier: "IdPersonaNatural",
});
export type IdPersonaNatural = typeof IdPersonaNatural.Type;

/** RUC de persona jurídica: {@link RucOrgPrivada} o {@link RucOrgPublica}. */
export const RucPersonaJuridica = Schema.Union([RucOrgPrivada, RucOrgPublica], {
  mode: "oneOf",
}).annotate({ identifier: "RucPersonaJuridica" });
export type RucPersonaJuridica = typeof RucPersonaJuridica.Type;

/** Cualquier RUC: {@link RucPersona}, {@link RucOrgPrivada} o {@link RucOrgPublica}. */
export const Ruc = Schema.Union([RucPersona, RucOrgPrivada, RucOrgPublica], {
  mode: "oneOf",
}).annotate({ identifier: "Ruc" });
export type Ruc = typeof Ruc.Type;

/**
 * Identificación del consumidor final (`9999999999999`). Recorta espacios antes de comparar y
 * decodifica al tipo literal.
 */
export const ConsumidorFinal = Schema.Trim.pipe(
  Schema.decodeTo(Schema.Literal(CONSUMIDOR_FINAL), SchemaTransformation.passthroughSupertype()),
).annotate({ identifier: "ConsumidorFinal", title: "Consumidor final" });
export type ConsumidorFinal = typeof ConsumidorFinal.Type;
