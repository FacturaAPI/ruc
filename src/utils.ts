/** Reglas compartidas para la cédula y el RUC ecuatorianos. */
/** Una cadena de uno o más dígitos ASCII y nada más. */
export const REGEX_DIGITOS = /^\d+$/u;

export const LONGITUD_CEDULA = 10;
export const LONGITUD_RUC = 13;
export const CODIGO_ESTABLECIMIENTO_PRINCIPAL = "001";
/** Identificación que el SRI asigna al consumidor final en los comprobantes electrónicos. */
export const CONSUMIDOR_FINAL = "9999999999999";

/** Pesos alternados sobre los primeros nueve dígitos para el módulo 10. */
const COEFICIENTES_PERSONA_NATURAL = [2, 1, 2, 1, 2, 1, 2, 1, 2] as const;
/** Pesos sobre los primeros ocho dígitos para el módulo 11. */
const COEFICIENTES_ENTIDAD_PUBLICA = [3, 2, 7, 6, 5, 4, 3, 2] as const;

const TERCER_DIGITO_MAXIMO_PERSONA_NATURAL = 5;
const TERCER_DIGITO_ORGANIZACION_PRIVADA = 9;
const TERCER_DIGITO_ENTIDAD_PUBLICA = 6;
const CODIGO_PROVINCIA_EXTRANJEROS = 30;

/** Valor numérico del dígito ASCII en la posición `indice`. */
const digitAt = (valor: string, indice: number): number => valor.charCodeAt(indice) - 48;

/** Suma los productos de cada dígito por su peso, desde el dígito de más a la izquierda. */
const weightedDigitSum = (valor: string, pesos: readonly number[]): number =>
  pesos.reduce((suma, peso, indice) => suma + digitAt(valor, indice) * peso, 0);

/** Cuánto falta para llegar al siguiente múltiplo de `modulo`. */
const moduloComplement = (suma: number, modulo: number): number =>
  (modulo - (suma % modulo)) % modulo;

const isEqual = (a: number, b: number): boolean => a === b;

export function esCodigoProvinciaValido(valor: string): boolean {
  const codigoProvincia = digitAt(valor, 0) * 10 + digitAt(valor, 1);
  return (
    (codigoProvincia >= 1 && codigoProvincia <= 24) ||
    isEqual(codigoProvincia, CODIGO_PROVINCIA_EXTRANJEROS)
  );
}

export function esTipoPersonaNatural(valor: string): boolean {
  return digitAt(valor, 2) <= TERCER_DIGITO_MAXIMO_PERSONA_NATURAL;
}

export function esTipoOrganizacionPrivada(valor: string): boolean {
  return digitAt(valor, 2) === TERCER_DIGITO_ORGANIZACION_PRIVADA;
}

export function esTipoEntidadPublica(valor: string): boolean {
  return digitAt(valor, 2) === TERCER_DIGITO_ENTIDAD_PUBLICA;
}

/** Duplica un dígito sí y otro no y resta 9 a cada producto de dos cifras. */
export function esVerificadorPersonaNaturalValido(valor: string): boolean {
  const suma = COEFICIENTES_PERSONA_NATURAL.reduce((total, peso, indice) => {
    const digitoPonderado = digitAt(valor, indice) * peso;
    return total + (digitoPonderado >= 10 ? digitoPonderado - 9 : digitoPonderado);
  }, 0);
  return isEqual(digitAt(valor, 9), moduloComplement(suma, 10));
}

/** Compara el noveno dígito con el complemento de la suma ponderada. */
export function esVerificadorEntidadPublicaValido(valor: string): boolean {
  const suma = weightedDigitSum(valor, COEFICIENTES_ENTIDAD_PUBLICA);
  return isEqual(digitAt(valor, 8), moduloComplement(suma, 11));
}
