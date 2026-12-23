class Api {

  static responder(e) {

    try {

      const respuesta = {
        ok: true,
        version: "1.0",
        generado: new Date().toISOString(),
        titulo: Programa.leerTitulo(),
        dias: Programa.obtenerDias()
      };

      return ContentService
        .createTextOutput(JSON.stringify(respuesta))
        .setMimeType(ContentService.MimeType.JSON);

    }
    catch (err) {

      return ContentService
        .createTextOutput(JSON.stringify({
          ok: false,
          mensaje: err.toString()
        }))
        .setMimeType(ContentService.MimeType.JSON);

    }

  }

  static guardar(e) {

    try {

      let datos = null;

      if (e && e.postData && e.postData.contents)
        datos = JSON.parse(e.postData.contents);
      else if (e && e.parameter && e.parameter.datos)
        datos = JSON.parse(e.parameter.datos);

      if (!datos || !Array.isArray(datos.dias))
        throw new Error("No llegaron los días del programa");

      const cantidad = Programa.guardarDias(datos.dias, datos.titulo);

      return ContentService
        .createTextOutput(JSON.stringify({
          ok: true,
          dias: cantidad
        }))
        .setMimeType(ContentService.MimeType.JSON);

    }
    catch (err) {

      return ContentService
        .createTextOutput(JSON.stringify({
          ok: false,
          mensaje: err.toString()
        }))
        .setMimeType(ContentService.MimeType.JSON);

    }

  }

  static programa(e) {

    try {

      const pub = String((e && e.parameter && e.parameter.pub) || "").trim();
      const lang = String((e && e.parameter && e.parameter.lang) || "S").trim().toUpperCase();

      if (!/^[A-Za-z0-9_-]{2,40}$/.test(pub) || !/^[A-Za-z]{1,3}$/.test(lang))
        throw new Error("Publicación inválida");

      const metaUrl = "https://b.jw-cdn.org/apis/pub-media/GETPUBMEDIALINKS?output=json&pub=" +
        encodeURIComponent(pub) +
        "&fileformat=RTF&alllangs=0&langwritten=" +
        encodeURIComponent(lang);

      const metaResp = UrlFetchApp.fetch(metaUrl, { muteHttpExceptions: true });
      if (metaResp.getResponseCode() !== 200)
        throw new Error("No se encontró el programa público");

      const meta = JSON.parse(metaResp.getContentText());
      const lista = (((meta.files || {})[lang] || {}).RTF) || [];
      const archivos = [];

      lista.forEach(item => {
        const url = item && item.file && item.file.url;
        const mime = String((item && item.mimetype) || "");
        const titulo = String((item && item.title) || "");
        if (!url || mime.indexOf("zip") >= 0)
          return;
        if (/informaci[oó]n para los asistentes/i.test(titulo))
          return;
        if (!/^https:\/\/[a-z0-9.-]*jw-cdn\.org\//i.test(url))
          return;

        const blob = UrlFetchApp.fetch(url).getBlob();
        archivos.push({
          titulo: titulo,
          rtf: Utilities.base64Encode(blob.getBytes())
        });
      });

      if (!archivos.length)
        throw new Error("No hay programa en RTF");

      return ContentService
        .createTextOutput(JSON.stringify({
          ok: true,
          pub: pub,
          lang: lang,
          titulo: meta.pubName || pub,
          archivos: archivos
        }))
        .setMimeType(ContentService.MimeType.JSON);

    }
    catch (err) {

      return ContentService
        .createTextOutput(JSON.stringify({
          ok: false,
          mensaje: err.toString()
        }))
        .setMimeType(ContentService.MimeType.JSON);

    }

  }

}