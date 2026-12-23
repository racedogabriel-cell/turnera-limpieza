class Util {

  static hora(valor) {

    if (valor instanceof Date) {

      return Utilities.formatDate(
        valor,
        Session.getScriptTimeZone(),
        "HH:mm"
      );

    }

    return valor.toString();

  }

  static minutos(hora) {

    const partes = hora.split(":");

    return parseInt(partes[0], 10) * 60 +
           parseInt(partes[1], 10);

  }

  static diferencia(inicio, fin) {

    return this.minutos(fin) - this.minutos(inicio);

  }

  static sumarMinutos(hora, minutos) {

    let total = this.minutos(hora) + minutos;

    const h = Math.floor(total / 60);
    const m = total % 60;

    return (
      String(h).padStart(2, "0") +
      ":" +
      String(m).padStart(2, "0")
    );

  }

  static fechaCorta(valor, zona) {

    const partes = this.partesFecha(valor, zona);
    if (!partes)
      return "";

    return partes.diaSemana + " " + partes.dia;

  }

  static fechaLarga(valor, zona) {

    const partes = this.partesFecha(valor, zona);
    if (!partes)
      return "";

    return partes.diaSemana + " " + partes.dia + " de " + partes.mes;

  }

  static partesFecha(valor, zona) {

    if (!(valor instanceof Date) || isNaN(valor.getTime()))
      return null;

    const iso = Utilities.formatDate(valor, zona, "yyyy-MM-dd");
    const trozos = iso.split("-");
    const local = new Date(
      parseInt(trozos[0], 10),
      parseInt(trozos[1], 10) - 1,
      parseInt(trozos[2], 10)
    );

    const dias = [
      "Domingo",
      "Lunes",
      "Martes",
      "Miércoles",
      "Jueves",
      "Viernes",
      "Sábado"
    ];

    const meses = [
      "enero",
      "febrero",
      "marzo",
      "abril",
      "mayo",
      "junio",
      "julio",
      "agosto",
      "septiembre",
      "octubre",
      "noviembre",
      "diciembre"
    ];

    return {
      iso: iso,
      dia: local.getDate(),
      diaSemana: dias[local.getDay()],
      mes: meses[local.getMonth()]
    };

  }

}