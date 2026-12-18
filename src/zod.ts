/** Esquemas Zod para la cédula y el RUC ecuatorianos. */
import * as z from "zod";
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

/**
 * Crea un esquema Zod para la cédula ecuatoriana de una persona natural.
 *
 * Requiere 10 dígitos, un código de provincia del 01 al 24 o el código 30
 * para extranjeros y un tercer dígito del 0 al 5. Comprueba el décimo
 * dígito con el algoritmo de módulo 10.
 */
export const cedula = () =>
  z
    .string()
    .check(
      z.trim(),
      z.length(LONGITUD_CEDULA, " La cédula contiene 10 digitos"),
      z.regex(REGEX_DIGITOS, "Número debe ser solo digitos"),
      z.refine(esCodigoProvinciaValido, "Código de provincia inválido"),
      z.refine(esTipoPersonaNatural, "Cédula de Persona Natural"),
      z.refine(esVerificadorPersonaNaturalValido, "Cédula de Persona Natural inválida"),
    );

const __baseRuc__ = z
  .string()
  .check(
    z.trim(),
    z.length(LONGITUD_RUC, "El RUC contiene 13 digitos"),
    z.endsWith(CODIGO_ESTABLECIMIENTO_PRINCIPAL, "El RUC termina en 001"),
    z.regex(REGEX_DIGITOS, "Número debe ser solo digitos"),
  );

/**
 * Crea un esquema Zod para el RUC ecuatoriano de una persona natural.
 *
 * Requiere una cédula válida seguida del código de establecimiento `001`.
 */
export const rucPersona = () =>
  __baseRuc__.check(
    z.refine(esTipoPersonaNatural, "RUC de Persona Natural inválido"),
    z.refine(esCodigoProvinciaValido, "Código de provincia inválido"),
    z.refine(esVerificadorPersonaNaturalValido, "RUC de Persona Natural inválida"),
  );

/**
 * Crea un esquema Zod para el RUC ecuatoriano de una organización privada.
 *
 * La validación se limita a 13 dígitos, un código de provincia del 01 al 24
 * o el código 30 para extranjeros, un 9 en la tercera posición y el sufijo `001`.
 */
export const rucOrgPrivada = () =>
  __baseRuc__.check(
    z.refine(esTipoOrganizacionPrivada, "RUC de Empresa inválido"),
    z.refine(esCodigoProvinciaValido, "Código de provincia inválido"),
  );

/**
 * Crea un esquema Zod para el RUC ecuatoriano de una entidad pública.
 *
 * Requiere 13 dígitos, un código de provincia del 01 al 24 o el código 30
 * para extranjeros, un 6 en la tercera posición y el sufijo `001`.
 * Comprueba el noveno dígito con el algoritmo de módulo 11.
 */
export const rucOrgPublica = () =>
  __baseRuc__.check(
    z.refine(esTipoEntidadPublica, "RUC de Organización Pública inválido"),
    z.refine(esCodigoProvinciaValido, "Código de provincia inválido"),
    z.refine(esVerificadorEntidadPublicaValido, "Código de Organización Pública inválido"),
  );

/** Crea un esquema Zod que acepta una {@link cedula | cédula} o un {@link rucPersona | RUC de persona natural}. */
export const idPersonaNatural = () => z.xor([rucPersona(), cedula()]);

/**
 * Crea un esquema Zod que acepta un RUC de {@link rucOrgPrivada | organización privada}
 * o de {@link rucOrgPublica | entidad pública}.
 */
export const rcuPersonaJuridica = () => z.xor([rucOrgPrivada(), rucOrgPublica()]);

/**
 * Crea un esquema Zod que acepta un RUC de {@link rucPersona | persona natural},
 * de {@link rucOrgPrivada | organización privada} o de {@link rucOrgPublica | entidad pública}.
 */
export const ruc = () => z.xor([rucPersona(), rucOrgPrivada(), rucOrgPublica()]);

/**
 * Crea un esquema Zod para la identificación del consumidor final (`9999999999999`).
 *
 * Recorta espacios antes de comparar y devuelve el tipo literal.
 */
export const consumidorFinal = () =>
  z.string().trim().pipe(z.literal(CONSUMIDOR_FINAL, "Consumidor final inválido"));
