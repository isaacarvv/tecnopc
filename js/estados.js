// Estados de un pedido y a cuáles se puede pasar desde cada uno.
// Lo importan el panel (para mostrar los botones) y el servidor (para validar el cambio).
export const TRANSICIONES = {
  pendiente: ['cancelado'],
  pagado: ['enviado', 'cancelado'],
  enviado: ['entregado', 'pagado', 'cancelado'],
  entregado: ['enviado'],
  cancelado: []
};
// Estados en los que el cliente ya pagó
export const PAGADOS = ['pagado', 'enviado', 'entregado'];
