const cedula = "1710034065";
const cedulaExtranjero = "3000000004";
const cedulaTipoMaximo = "2450000001";
const cedulaVerificadorCero = "0100000090";
const rucPersona = `${cedula}001`;
const rucPrivado = "0190000000001";
const rucPublico = "0160000000001";
const rucPublicoVerificadorNoCero = "2461234547001";
const consumidorFinal = "9999999999999";

export const casos = {
  cedula: {
    validos: [cedula, cedulaExtranjero, cedulaTipoMaximo, cedulaVerificadorCero],
    invalidos: [
      "1710034066",
      "0010000008",
      "2500000001",
      "3100000003",
      "0160000006",
      "0180000002",
      "０710034065",
      "171003406x",
      "171003406",
      "17100340650",
      rucPersona,
    ],
  },
  rucPersona: {
    validos: [
      rucPersona,
      `${cedulaExtranjero}001`,
      `${cedulaTipoMaximo}001`,
      `${cedulaVerificadorCero}001`,
    ],
    invalidos: [
      cedula,
      `${cedula}000`,
      `${cedula}002`,
      `0${rucPersona}`,
      "1710034066001",
      "2500000001001",
      rucPrivado,
      rucPublico,
    ],
  },
  rucOrgPrivada: {
    validos: [rucPrivado, "2491234567001", "3090000000001"],
    invalidos: [
      "0190000000002",
      "2590000000001",
      "0090000000001",
      "019000000x001",
      "019000000０001",
      "019000000 001",
      "0180000000001",
      rucPersona,
      rucPublico,
    ],
  },
  rucOrgPublica: {
    validos: [rucPublico, rucPublicoVerificadorNoCero, "3060000040001"],
    invalidos: [
      "0160000010001",
      "2461234574001", // Verificador desplazado a la décima posición.
      "0160000600001", // El módulo 11 exige un verificador de 10 para este prefijo.
      "0160000000002",
      "2560000080001",
      rucPersona,
      rucPrivado,
    ],
  },
  idPersonaNatural: {
    validos: [cedula, rucPersona, cedulaExtranjero, `${cedulaExtranjero}001`],
    invalidos: [rucPrivado, rucPublico, "1710034066", `${cedula}002`],
  },
  rcuPersonaJuridica: {
    validos: [rucPrivado, rucPublico, rucPublicoVerificadorNoCero],
    invalidos: [cedula, rucPersona, "0190000000002", "2461234574001"],
  },
  ruc: {
    validos: [rucPersona, rucPrivado, rucPublico, rucPublicoVerificadorNoCero],
    invalidos: [
      cedula,
      `${cedula}002`,
      "0170000000001",
      "2461234574001",
      "2590000000001",
      consumidorFinal,
    ],
  },
  consumidorFinal: {
    validos: [consumidorFinal],
    invalidos: ["999999999999", "99999999999999", "9999999999998", "9999999999", cedula, rucPersona],
  },
};

const invalidosComunes = ["", " \t\n", null, undefined, 1710034065, [cedula]];

/** Ejecuta los casos compartidos con la función `validar(esquema, entrada)` de cada librería. */
export function probarCasos({ describe, test, assert, nombre, obtener, validar }) {
  describe(nombre, () => {
    for (const [nombreEsquema, { validos, invalidos }] of Object.entries(casos)) {
      test(nombreEsquema, () => {
        const esquema = obtener(nombreEsquema);

        for (const entrada of validos) {
          assert.deepEqual(validar(esquema, entrada), { valido: true, valor: entrada });
          assert.deepEqual(validar(esquema, ` \t${entrada}\n`), { valido: true, valor: entrada });
        }

        for (const entrada of [...invalidos, ...invalidosComunes]) {
          assert.equal(validar(esquema, entrada).valido, false, JSON.stringify(entrada));
        }
      });
    }
  });
}
