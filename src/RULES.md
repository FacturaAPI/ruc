# Reglas de validación del RUC

El RUC ecuatoriano tiene 13 dígitos. El **tercer dígito** decide el tipo de contribuyente y,
con él, qué algoritmo se aplica. Todas las reglas están en `utils.ts`.

```
 P P T d d d d d d V  E E E
 1 2 3 4 5 6 7 8 9 10 11 12 13
```

- `PP`: código de provincia (posiciones 1–2).
- `T`: tipo de contribuyente (posición 3).
- `V`: dígito verificador (su posición depende del tipo).
- `EEE`: código de establecimiento (posiciones 11–13).

## Reglas comunes

Se aplican a los tres tipos, en este orden. La primera que falla aborta la validación.

1. **Recorte**: se eliminan los espacios en blanco al inicio y al final antes de validar,
   y el valor devuelto es el recortado.
2. **Longitud**: exactamente 13 caracteres.
3. **Sufijo**: termina en `001` (establecimiento principal).
4. **Solo dígitos**: `[0-9]` ASCII. Se rechazan letras, espacios internos y dígitos
   de ancho completo como `０`.
5. **Provincia**: los dos primeros dígitos forman un número del `01` al `24`, o `30`
   para extranjeros.

La entrada debe ser un `string`; números, arreglos, `null` y `undefined` se rechazan.

## Por tipo (tercer dígito)

| Tercer dígito | Tipo                       | Verificador                       |
| ------------- | -------------------------- | --------------------------------- |
| `0`–`5`       | Persona natural            | Módulo 10, dígito 10              |
| `6`           | Entidad pública            | Módulo 11, dígito 9               |
| `9`           | Organización privada       | No se verifica                    |
| `7`, `8`      | —                          | Rechazado                         |

### Persona natural (`rucPersona`)

Es una cédula válida de 10 dígitos seguida de `001`.

Módulo 10 sobre los primeros 9 dígitos:

1. Multiplica cada dígito por los coeficientes `2 1 2 1 2 1 2 1 2`, de izquierda a derecha.
2. Si un producto es mayor o igual a 10, réstale 9.
3. Suma los resultados.
4. El verificador esperado es `(10 − suma % 10) % 10`.
5. Debe coincidir con el **décimo** dígito.

Ejemplo, cédula `1710034065`:

```
dígitos       1  7  1  0  0  3  4  0  6
coeficientes  2  1  2  1  2  1  2  1  2
productos     2  7  2  0  0  3  8  0 12 → 12 − 9 = 3
suma          2 + 7 + 2 + 0 + 0 + 3 + 8 + 0 + 3 = 25
verificador   (10 − 25 % 10) % 10 = 5   ✔ el décimo dígito es 5
```

### Entidad pública (`rucOrgPublica`)

El tercer dígito es `6`. Módulo 11 sobre los primeros 8 dígitos:

1. Multiplica cada dígito por los coeficientes `3 2 7 6 5 4 3 2`.
2. Suma los productos.
3. El verificador esperado es `(11 − suma % 11) % 11`.
4. Debe coincidir con el **noveno** dígito.

Si el resultado es `10`, el RUC es inválido: ningún dígito puede valer 10.

Ejemplo, `0160000000001`:

```
dígitos       0  1  6  0  0  0  0  0
coeficientes  3  2  7  6  5  4  3  2
productos     0  2 42  0  0  0  0  0
suma          44
verificador   (11 − 44 % 11) % 11 = 0   ✔ el noveno dígito es 0
```

### Organización privada (`rucOrgPrivada`)

El tercer dígito es `9`. Solo se comprueban las reglas comunes: no se valida ningún
dígito verificador, así que cualquier combinación de los dígitos 4–10 es aceptada.

## Unión de tipos

`ruc()` acepta un RUC que cumpla **exactamente uno** de los tres tipos. Como el tercer
dígito los separa, un mismo valor nunca puede cumplir dos a la vez.

| Esquema              | Acepta                                    |
| -------------------- | ----------------------------------------- |
| `idPersonaNatural()` | Cédula o RUC de persona natural           |
| `rcuPersonaJuridica()` | RUC de organización privada o pública   |
| `ruc()`              | RUC de persona natural, privada o pública |

## Consumidor final

`consumidorFinal()` acepta únicamente `9999999999999`, la identificación genérica que el
SRI permite para el comprador no identificado. Recorta espacios antes de comparar y su
tipo de salida es el literal `"9999999999999"`.

No pasa las reglas del RUC (el código de provincia `99` no existe), así que `ruc()` y las
demás uniones lo rechazan. Para aceptarlo hay que combinarlo explícitamente con los
esquemas que correspondan.

## Fuera de alcance

- No se consulta al SRI: un RUC válido según estas reglas puede no estar registrado.
- No se valida que el establecimiento sea distinto de `001`.
