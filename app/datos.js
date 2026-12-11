// Datos de ejemplo: cámbialos aquí.
export const contacto = {
  whatsapp: '525500000000',
  instagram: 'https://instagram.com/',
  facebook: 'https://facebook.com/',
  tiktok: 'https://tiktok.com/',
  direccion: 'Colonia Roma Norte, Ciudad de México',
  lat: 19.4170,
  lon: -99.1620,
  horario: 'Lunes a sábado, de 11:00 a 20:00'
};

export const foto = (id, w, h) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=75&auto=format`;

export const ambiente = {
  perchero: '1490481651871-ab68de25d43d',
  telasRosas: '1558769132-cb1aea458c5e',
  doblados: '1556905055-8f358a7a47b2',
  perchasVerdes: '1523381210434-271e8be1f52b',
  blazers: '1551488831-00ddcb6c6bd3',
  rayasTurquesa: '1509631179647-0177331693ae',
  gafasAmarillo: '1469334031218-e382a71b716b',
  abrigoVino: '1483985988355-763728e1935b',
  faldaPlisada: '1577900232427-18219b9166a0'
};

const sup = (pecho, largo, manga) => ({ pecho, largo, manga });
const pan = (cintura, cadera, largo) => ({ cintura, cadera, largo });
const ves = (pecho, cintura, largo) => ({ pecho, cintura, largo });

export const productos = [
  { id: 1, nombre: 'Poncho de punto', tipo: 'Tejidos', color: 'Crudo', precio: 890, peso: 620, foto: '1434389677669-e08b4cac3105',
    medidas: { S: { ancho: 74, largo: 66 }, M: { ancho: 78, largo: 69 }, L: { ancho: 82, largo: 72 } } },
  { id: 2, nombre: 'Bomber ladrillo', tipo: 'Abrigos', color: 'Coral', precio: 1290, antes: 1690, peso: 780, foto: '1591047139829-d91aecb6caea',
    medidas: { S: sup(54, 60, 61), M: sup(57, 62, 63), L: sup(60, 64, 65) } },
  { id: 3, nombre: 'Camisa de mezclilla', tipo: 'Camisas', color: 'Azul', precio: 690, peso: 340, foto: '1596755094514-f87e34085b2c',
    medidas: { S: sup(52, 68, 59), M: sup(55, 70, 61), L: sup(58, 72, 63) } },
  { id: 4, nombre: 'Sudadera blanca', tipo: 'Tejidos', color: 'Blanco', precio: 590, antes: 790, peso: 520, foto: '1620799140408-edc6dcb6d633',
    medidas: { S: sup(55, 63, 60), M: sup(58, 65, 62), L: sup(61, 67, 64) } },
  { id: 5, nombre: 'Jogger rosa', tipo: 'Pantalones', color: 'Rosa', precio: 640, peso: 410, foto: '1594633312681-425c7b97ccd1',
    medidas: { S: pan(70, 94, 98), M: pan(74, 98, 100), L: pan(78, 102, 102) } },
  { id: 6, nombre: 'Abrigo camel', tipo: 'Abrigos', color: 'Camel', precio: 2490, antes: 2990, peso: 1650, foto: '1539533018447-63fcce2678e3',
    medidas: { S: sup(56, 98, 62), M: sup(59, 100, 64), L: sup(62, 102, 66) } },
  { id: 7, nombre: 'Chamarra verde', tipo: 'Abrigos', color: 'Verde', precio: 1590, peso: 1100, foto: '1544022613-e87ca75a784a',
    medidas: { S: sup(56, 64, 62), M: sup(59, 66, 64), L: sup(62, 68, 66) } },
  { id: 8, nombre: 'Camisa blanca', tipo: 'Camisas', color: 'Blanco', precio: 720, peso: 260, foto: '1603252109303-2751441dd157',
    medidas: { S: sup(50, 66, 58), M: sup(53, 68, 60), L: sup(56, 70, 62) } },
  { id: 9, nombre: 'Playera celeste', tipo: 'Playeras', color: 'Azul', precio: 320, peso: 160, foto: '1564584217132-2271feaeb3c5',
    medidas: { S: sup(48, 64, 20), M: sup(51, 66, 21), L: sup(54, 68, 22) } },
  { id: 10, nombre: 'Vestido de mezclilla', tipo: 'Vestidos', color: 'Azul', precio: 980, antes: 1290, peso: 480, foto: '1591369822096-ffd140ec948f',
    medidas: { S: ves(46, 38, 96), M: ves(49, 41, 98), L: ves(52, 44, 100) } },
  { id: 11, nombre: 'Vestido rojo', tipo: 'Vestidos', color: 'Rojo', precio: 1150, peso: 390, foto: '1572804013309-59a88b7e92f1',
    medidas: { S: ves(45, 36, 104), M: ves(48, 39, 106), L: ves(51, 42, 108) } },
  { id: 12, nombre: 'Chamarra de piel', tipo: 'Abrigos', color: 'Negro', precio: 3200, peso: 2100, foto: '1551028719-00167b16eac5',
    medidas: { S: sup(53, 56, 60), M: sup(56, 58, 62), L: sup(59, 60, 64) } }
];
