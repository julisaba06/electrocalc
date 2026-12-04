export function notFound(req, res) {
  res.status(404).json({
    success: false,
    mensaje: "Endpoint no encontrado."
  });
}
