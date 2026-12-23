class Turnos {

  static leer(ss, hojaNombre) {

    const hoja = ss.getSheetByName(hojaNombre);

    if (!hoja)
      return [];

    const datos = hoja.getDataRange().getValues();

    const lista = [];

    for (let i = 1; i < datos.length; i++) {

      if (!datos[i][0])
        continue;

      const inicio = Util.hora(datos[i][0]);
      const fin = Util.hora(datos[i][1]);

      lista.push({

        inicio: inicio,

        fin: fin,

        duracion: Util.diferencia(inicio, fin),

        voluntario1: datos[i][2]
          ? {
              nombre: datos[i][2],
              congregacion: datos[i][3]
            }
          : null,

        voluntario2: datos[i][4]
          ? {
              nombre: datos[i][4],
              congregacion: datos[i][5]
            }
          : null,

        puesto: String(datos[i][6] || "").trim()

      });

    }

    return lista;

  }

}