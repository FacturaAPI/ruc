import * as v from "valibot";
import {
  CODIGO_ESTABLECIMIENTO_PRINCIPAL,
  CONSUMIDOR_FINAL,
  LONGITUD_CEDULA,
  LONGITUD_RUC,
  esCodigoProvinciaValido,
  esTipoEntidadPublica,
  esTipoOrganizacionPrivada,
  esTipoPersonaNatural,
  esVerificadorEntidadPublicaValido,
  esVerificadorPersonaNaturalValido,
} from "./utils.ts";

/** Crea un esquema de Valibot para la cédula ecuatoriana de una persona natural. */
export const cedula = () =>
  v.pipe(
    v.string(),
    v.trim(),
    v.length(LONGITUD_CEDULA, "La cédula contiene 10 dígitos"),
    v.digits("El número debe contener solo dígitos"),
    v.check(esCodigoProvinciaValido, "Código de provincia inválido"),
    v.check(esTipoPersonaNatural, "Cédula de persona natural inválida"),
    v.check(esVerificadorPersonaNaturalValido, "Dígito verificador de cédula inválido"),
  );

const __baseRuc__ = v.pipe(
  v.string(),
  v.trim(),
  v.length(LONGITUD_RUC, "El RUC contiene 13 dígitos"),
  v.endsWith(CODIGO_ESTABLECIMIENTO_PRINCIPAL, "El RUC termina en 001"),
  v.digits("El número debe contener solo dígitos"),
);

/** Crea un esquema de Valibot para una cédula válida seguida del sufijo `001`. */
export const rucPersona = () =>
  v.pipe(
    __baseRuc__,
    v.check(esTipoPersonaNatural, "RUC de persona natural inválido"),
    v.check(esCodigoProvinciaValido, "Código de provincia inválido"),
    v.check(esVerificadorPersonaNaturalValido, "Dígito verificador del RUC inválido"),
  );

/** Crea un esquema de Valibot para el formato del RUC de una organización privada. */
export const rucOrgPrivada = () =>
  v.pipe(
    __baseRuc__,
    v.check(esTipoOrganizacionPrivada, "RUC de organización privada inválido"),
    v.check(esCodigoProvinciaValido, "Código de provincia inválido"),
  );

/** Crea un esquema de Valibot para el RUC de una entidad pública y verifica el noveno dígito. */
export const rucOrgPublica = () =>
  v.pipe(
    __baseRuc__,
    v.check(esTipoEntidadPublica, "RUC de entidad pública inválido"),
    v.check(esCodigoProvinciaValido, "Código de provincia inválido"),
    v.check(esVerificadorEntidadPublicaValido, "Dígito verificador del RUC inválido"),
  );

/** Acepta una {@link cedula | cédula} o un {@link rucPersona | RUC de persona natural}. */
export const idPersonaNatural = () => v.union([rucPersona(), cedula()]);

/**
 * Acepta un RUC de {@link rucOrgPrivada | organización privada}
 * o de {@link rucOrgPublica | entidad pública}.
 */
export const rcuPersonaJuridica = () => v.union([rucOrgPrivada(), rucOrgPublica()]);

/** Acepta un RUC de persona natural, organización privada o entidad pública. */
export const ruc = () => v.union([rucPersona(), rucOrgPrivada(), rucOrgPublica()]);

/**
 * Crea un esquema de Valibot para la identificación del consumidor final (`9999999999999`).
 *
 * Recorta espacios antes de comparar y devuelve el tipo literal.
 */
export const consumidorFinal = () =>
  v.pipe(v.string(), v.trim(), v.literal(CONSUMIDOR_FINAL, "Consumidor final inválido"));
