class Programa {

  static obtenerDias() {

    const ss = SpreadsheetApp.openById(
      "1oP46sUqwBglybTt2GOQX5ZxsWND0RVTBFPzsotgbOWc"
    );

    const hojas = ss.getSheets();

    const dias = [];

    let numeroDia = 1;

    hojas.forEach(h => {

      const nombre = h.getName();

      if (!nombre.startsWith("Programa"))
        return;

      const sufijo = nombre.replace("Programa", "").trim();

      const fecha = this.leerFecha(ss, h, numeroDia);

      dias.push({

        id: numeroDia,

        nombre: fecha.corta,

        fecha: fecha.larga,

        c1: fecha.visible,

        programa: this.leerPrograma(ss, nombre),

        turnos: Turnos.leer(ss, "Turnos " + sufijo)

      });

      numeroDia++;

    });

    return dias;

  }

  static leerFecha(ss, hoja, numeroDia) {

    const respaldo = "Día " + numeroDia;

    if (!hoja) {

      return {
        corta: respaldo,
        larga: respaldo,
        visible: ""
      };

    }

    const celda = hoja.getRange("C1");
    const valor = celda.getValue();
    const visible = String(celda.getDisplayValue() || "").trim();
    const zona = ss.getSpreadsheetTimeZone();
    const corta = Util.fechaCorta(valor, zona);
    const larga = Util.fechaLarga(valor, zona);

    return {
      corta: corta || visible || respaldo,
      larga: larga || visible || respaldo,
      visible: visible
    };

  }

  static leerPrograma(ss, hojaNombre) {

  const hoja = ss.getSheetByName(hojaNombre);

  if (!hoja)
    return [];

  const datos = hoja.getDataRange().getValues();

  const lista = [];

  for (let i = 1; i < datos.length; i++) {

    if (!datos[i][0])
      continue;

    const inicio = Util.hora(datos[i][0]);

    let fin;
    let duracion;

    if (i < datos.length - 1 && datos[i + 1][0]) {

      fin = Util.hora(datos[i + 1][0]);
      duracion = Util.diferencia(inicio, fin);

    } else {

      // Último evento: siempre dura 5 minutos
      duracion = 5;
      fin = Util.sumarMinutos(inicio, duracion);

    }

    lista.push({

      inicio: inicio,

      fin: fin,

      duracion: duracion,

      evento: datos[i][1]

    });

  }

  return lista;

}

  static leerTitulo() {

    const ss = SpreadsheetApp.openById(
      "1oP46sUqwBglybTt2GOQX5ZxsWND0RVTBFPzsotgbOWc"
    );

    for (let i = 1; i <= 3; i++) {

      const hoja = ss.getSheetByName("Programa (Dia " + i + ")");

      if (!hoja)
        continue;

      const titulo = String(hoja.getRange("D1").getDisplayValue() || "").trim();

      if (titulo)
        return titulo;

    }

    return "";

  }

  static guardarDias(dias, titulo) {

    if (!dias || !dias.length)
      throw new Error("No hay días para grabar");

    if (dias.length !== 1 && dias.length !== 3)
      throw new Error("Solo se pueden grabar programas de 1 o 3 días");

    const ss = SpreadsheetApp.openById(
      "1oP46sUqwBglybTt2GOQX5ZxsWND0RVTBFPzsotgbOWc"
    );

    const textoTitulo = String(titulo || "").trim();

    for (let i = 1; i <= 3; i++) {

      const hoja = ss.getSheetByName("Programa (Dia " + i + ")");

      if (i <= dias.length) {

        if (!hoja)
          throw new Error("Falta la hoja Programa (Dia " + i + ")");

        this.escribirPrograma(hoja, dias[i - 1].programa || []);

        if (textoTitulo)
          hoja.getRange("D1").setValue(textoTitulo);

      } else if (hoja) {

        this.escribirPrograma(hoja, []);
        hoja.getRange("D1").clearContent();

      }

    }

    SpreadsheetApp.flush();

    return dias.length;

  }

  static escribirPrograma(hoja, programa) {

    const ultima = Math.max(hoja.getLastRow(), 1);

    if (ultima >= 2)
      hoja.getRange(2, 1, ultima - 1, 2).clearContent();

    if (!programa || !programa.length)
      return;

    const filas = programa.map(evento => [
      String(evento.inicio || "").trim(),
      String(evento.evento || "").trim()
    ]).filter(fila => fila[0] && fila[1]);

    if (!filas.length)
      throw new Error("El programa no tiene horarios para grabar");

    hoja.getRange(2, 1, filas.length, 2).setValues(filas);

  }

}