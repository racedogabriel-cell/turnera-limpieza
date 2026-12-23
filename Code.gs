function doGet(e) {
  const accion = e && e.parameter ? String(e.parameter.accion || "") : "";
  if (accion === "programa")
    return Api.programa(e);
  if (accion === "guardar")
    return Api.guardar(e);
  return Api.responder(e);
}

function doPost(e) {
  return Api.guardar(e);
}
