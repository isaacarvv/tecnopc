// Catálogo de productos usado por la página de detalle (producto.html).
// Más adelante este arreglo puede venir de un archivo .json o de una base de datos.
const PRODUCTOS = [
  {
    id: 'laptop-14', nombre: 'Laptop UltraBook 14"', categoria: 'laptops', emoji: '💻',
    precio: 749, anterior: null, etiqueta: null,
    descripcion: 'Ligera, rápida y con batería para toda la jornada. Ideal para estudiar, trabajar y moverte sin cargador.',
    specs: [['CPU', 'Core i5'], ['RAM', '16 GB'], ['SSD', '512 GB'], ['Batería', '12 h'], ['Pantalla', '14" Full HD'], ['Peso', '1,3 kg']]
  },
  {
    id: 'laptop-pro-16', nombre: 'Laptop Pro 16"', categoria: 'laptops', emoji: '💻',
    precio: 1099, anterior: null, etiqueta: 'Nuevo',
    descripcion: 'Pantalla grande 2.5K y potencia de sobra para diseño, edición de video y programación.',
    specs: [['CPU', 'Core i7'], ['RAM', '32 GB'], ['SSD', '1 TB'], ['Pantalla', '16" 2.5K'], ['Batería', '10 h'], ['Peso', '1,9 kg']]
  },
  {
    id: 'pc-oficina', nombre: 'Mini PC Oficina', categoria: 'pcs', emoji: '🖥️',
    precio: 549, anterior: null, etiqueta: 'Nuevo',
    descripcion: 'Un equipo compacto y silencioso que cabe detrás del monitor. Perfecto para oficina y negocio.',
    specs: [['CPU', 'Core i5'], ['RAM', '16 GB'], ['SSD', '512 GB'], ['Formato', 'Mini'], ['Puertos', 'USB-C, HDMI, LAN'], ['Garantía', '2 años']]
  },
  {
    id: 'pc-gamer', nombre: 'PC Gamer RTX Pro', categoria: 'gaming', emoji: '🎮',
    precio: 1299, anterior: 1499, etiqueta: 'Más vendido',
    descripcion: 'Rendimiento para jugar en alta calidad y trabajar con cargas pesadas. Armada y probada por nuestro equipo.',
    specs: [['CPU', 'Ryzen 7'], ['GPU', 'RTX 4060'], ['RAM', '32 GB'], ['SSD', '1 TB'], ['Refrigeración', 'Líquida 240 mm'], ['Garantía', '2 años']]
  },
  {
    id: 'mouse-gamer', nombre: 'Mouse gamer inalámbrico', categoria: 'gaming', emoji: '🖱️',
    precio: 59, anterior: null, etiqueta: 'Nuevo',
    descripcion: 'Preciso, ligero y con una batería que casi no tendrás que cargar.',
    specs: [['Sensor', '26K DPI'], ['Conexión', '2.4G / Bluetooth'], ['Peso', '63 g'], ['Batería', '70 h']]
  },
  {
    id: 'monitor-oled', nombre: 'Monitor OLED 27"', categoria: 'accesorios', emoji: '📺',
    precio: 549, anterior: 649, etiqueta: '-15%',
    descripcion: 'Negros perfectos, colores intensos y respuesta instantánea. Para jugar, crear y disfrutar.',
    specs: [['Panel', 'OLED QHD'], ['Refresco', '240 Hz'], ['Respuesta', '0,03 ms'], ['HDR', 'Sí'], ['Entradas', 'HDMI 2.1, DisplayPort']]
  },
  {
    id: 'teclado-rgb', nombre: 'Teclado mecánico RGB', categoria: 'accesorios', emoji: '⌨️',
    precio: 69, anterior: null, etiqueta: null,
    descripcion: 'Escritura firme y rápida, con iluminación RGB personalizable.',
    specs: [['Switches', 'Rojos'], ['Layout', 'Español'], ['Luces', 'RGB 16M'], ['Conexión', 'USB-C']]
  },
  {
    id: 'auriculares-71', nombre: 'Auriculares 7.1', categoria: 'accesorios', emoji: '🎧',
    precio: 89, anterior: null, etiqueta: 'Nuevo',
    descripcion: 'Sonido envolvente y micrófono con cancelación de ruido para jugar o hacer videollamadas.',
    specs: [['Sonido', 'Envolvente 7.1'], ['Micrófono', 'Con cancelación'], ['Conexión', 'USB / Bluetooth'], ['Batería', '40 h']]
  },
  {
    id: 'ssd-1tb', nombre: 'SSD NVMe 1 TB', categoria: 'accesorios', emoji: '💾',
    precio: 79, anterior: 119, etiqueta: '-34%',
    descripcion: 'Arranca en segundos y carga tus juegos y programas mucho más rápido. Oferta del día.',
    specs: [['Capacidad', '1 TB'], ['Interfaz', 'NVMe PCIe 4.0'], ['Lectura', '7.000 MB/s'], ['Garantía', '5 años']]
  }
];

const NOMBRE_CATEGORIA = { laptops: 'Laptops', pcs: 'PCs', gaming: 'Gaming', accesorios: 'Accesorios' };
