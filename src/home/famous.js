/**
 * The building that stands for a city on the first page. size: how wide or high it is, in degrees of latitude, turn: so that its front looks to
 * the south, where one looks from. yaw: another side to look from, label: where its name stands, if not below, hides: what would stand before it. The models come from tools/build_miniatures.js
 */
export const FAMOUS = {
  delhi: { size: 1.75, turn: 0, label: 'right', hides: ['jaipur'], name: { en: 'India Gate', hi: 'इंडिया गेट' } },
  jaipur: { size: 1.55, turn: 0, label: 'left', name: { en: 'Hawa Mahal', hi: 'हवा महल' } },
  ahmedabad: { size: 2.2, turn: 0, label: 'left', hides: ['mumbai'], name: { en: 'Jama Masjid', hi: 'जामा मस्जिद' } },
  kolkata: { size: 3.6, turn: 0, yaw: -0.05, name: { en: 'Howrah Bridge', hi: 'हावड़ा ब्रिज' } },
  mumbai: { size: 1.8, turn: 0, label: 'left', name: { en: 'Gateway of India', hi: 'गेटवे ऑफ़ इंडिया' } },
  hyderabad: { size: 1.75, turn: 0, label: 'right', hides: ['bangalore'], name: { en: 'Charminar', hi: 'चारमीनार' } },
  bangalore: { size: 2.2, turn: 0, label: 'right', name: { en: 'Vidhana Soudha', hi: 'विधान सौध' } },
};
