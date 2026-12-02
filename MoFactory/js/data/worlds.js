/* Mo Factory – worlds and machines (data only).
   A world's levels live in their own file (js/data/levels.<id>.js) and are loaded only when
   the child opens that world. To add a world: write its level file, add its products to
   products.js, and set `ready: true` here. No engine changes are needed. */
(function () {
  const MF = window.MF;

  MF.WORLDS = [
    { id: 'w1', key: 'happy_fruit_factory', name: { en: 'Happy Fruit Factory', id: 'Pabrik Buah Ceria' }, ready: true, levels: 30, need: 0,
      colors: ['#ffb53d', '#22c08d'], badge: 'fruit', file: 'js/data/levels.w1.js' },
    { id: 'w2', key: 'toy_factory', name: { en: 'Toy Factory', id: 'Pabrik Mainan' }, ready: false, levels: 30, need: 60,
      colors: ['#3fa8ff', '#ff5fa8'], badge: 'toy', file: 'js/data/levels.w2.js' },
    { id: 'w3', key: 'sweet_factory', name: { en: 'Sweet Factory', id: 'Pabrik Kue' }, ready: false, levels: 30, need: 130,
      colors: ['#ff8fc0', '#ffc928'], badge: 'sweet', file: 'js/data/levels.w3.js' },
    { id: 'w4', key: 'robot_factory', name: { en: 'Robot Factory', id: 'Pabrik Robot' }, ready: false, levels: 30, need: 200,
      colors: ['#7c8cf8', '#22c08d'], badge: 'robot', file: 'js/data/levels.w4.js' },
    { id: 'w5', key: 'space_factory', name: { en: 'Space Factory', id: 'Pabrik Antariksa' }, ready: false, levels: 30, need: 270,
      colors: ['#5b4bd6', '#3fa8ff'], badge: 'space', file: 'js/data/levels.w5.js' },
  ];

  /* Machines. `kind`:
       sorter  – a row of chutes, one per sorting rule
       station – takes one item in, works on it, gives a changed item back (from -> to)
       fixed   – part of every factory                                                    */
  MF.MACHINES = {
    belt:      { kind: 'fixed',   name: { en: 'Conveyor Belt', id: 'Ban Berjalan' }, world: 'w1' },
    colorSort: { kind: 'sorter',  name: { en: 'Colour Sorter', id: 'Mesin Pemilah Warna' }, world: 'w1', by: 'color' },
    shapeSort: { kind: 'sorter',  name: { en: 'Shape Sorter', id: 'Mesin Pemilah Bentuk' }, world: 'w1', by: 'shape' },
    sizeSort:  { kind: 'sorter',  name: { en: 'Size Sorter', id: 'Mesin Pemilah Ukuran' }, world: 'w1', by: 'size' },
    wash:      { kind: 'station', name: { en: 'Washing Machine', id: 'Mesin Cuci Buah' }, world: 'w1', from: 'raw', to: 'clean', ms: 1500, sfx: 'wash', color: '#3fa8ff' },
    cut:       { kind: 'station', name: { en: 'Cutting Machine', id: 'Mesin Potong' }, world: 'w1', from: 'clean', to: 'cut', ms: 1300, sfx: 'cut', color: '#ff5fa8' },
    juice:     { kind: 'station', name: { en: 'Juicer', id: 'Mesin Jus' }, world: 'w1', from: 'clean', to: 'juice', ms: 1500, sfx: 'juice', color: '#ff8a1f' },
    cap:       { kind: 'station', name: { en: 'Bottle Capper', id: 'Mesin Tutup Botol' }, world: 'w1', from: 'juice', to: 'bottle', ms: 900, sfx: 'cap', color: '#9b59d0' },
    pack:      { kind: 'fixed',   name: { en: 'Packing Machine', id: 'Mesin Pengemas' }, world: 'w1' },
    truck:     { kind: 'fixed',   name: { en: 'Delivery Truck', id: 'Truk Pengantar' }, world: 'w1' },
    /* Ready in the engine as ordinary stations; first used by the next worlds. */
    mix:       { kind: 'station', name: { en: 'Mixing Machine', id: 'Mesin Pengaduk' }, world: 'w3', from: 'raw', to: 'mixed', ms: 1400, sfx: 'machine', color: '#ffc928' },
    assemble:  { kind: 'station', name: { en: 'Assembly Machine', id: 'Mesin Perakit' }, world: 'w2', from: 'raw', to: 'built', ms: 1400, sfx: 'machine', color: '#22c08d' },
    paint:     { kind: 'station', name: { en: 'Painting Machine', id: 'Mesin Cat' }, world: 'w2', from: 'built', to: 'painted', ms: 1200, sfx: 'machine', color: '#ff5fa8' },
  };

  /* What a finished product needs: the stations it must visit, in order. */
  MF.RECIPES = {
    clean: ['wash'],
    cut: ['wash', 'cut'],
    juice: ['wash', 'juice'],
    bottle: ['wash', 'juice', 'cap'],
  };

  /* Things to buy with coins in "My Factory". Decoration only: no level ever needs them. */
  MF.SHOP = {
    /* belt: a = top surface, b = front face */
    belt: [
      { id: 'classic', price: 0, name: { en: 'Classic', id: 'Klasik' }, a: '#9aa1b5', b: '#454a60' },
      { id: 'mint', price: 40, name: { en: 'Mint', id: 'Mint' }, a: '#8fe6c8', b: '#16916b' },
      { id: 'candy', price: 60, name: { en: 'Candy', id: 'Permen' }, a: '#ffb3d6', b: '#d9438a' },
      { id: 'sky', price: 60, name: { en: 'Sky', id: 'Langit' }, a: '#a9d8ff', b: '#2a7fd0' },
      { id: 'sunny', price: 90, name: { en: 'Sunny', id: 'Cerah' }, a: '#ffe08a', b: '#d98a00' },
    ],
    /* wall: a = lower wall, b = upper wall, f = floor */
    wall: [
      { id: 'blue', price: 0, name: { en: 'Blue Hall', id: 'Aula Biru' }, a: '#cfe6ff', b: '#8fc1f2', f: '#cfd0ea' },
      { id: 'sunny', price: 50, name: { en: 'Sunny Orange', id: 'Oranye Cerah' }, a: '#ffe3ae', b: '#ffbe5c', f: '#f1d2a8' },
      { id: 'garden', price: 50, name: { en: 'Garden', id: 'Taman' }, a: '#d6f5d0', b: '#93dba0', f: '#cfe6c8' },
      { id: 'berry', price: 70, name: { en: 'Berry', id: 'Beri' }, a: '#ffdcec', b: '#ffa9cf', f: '#f0cfe0' },
      { id: 'night', price: 120, name: { en: 'Starry Night', id: 'Malam Berbintang' }, a: '#5a55b8', b: '#34317e', f: '#8a86c4', dark: true },
    ],
    deco: [
      { id: 'plant', price: 30, name: { en: 'Potted Plant', id: 'Tanaman Pot' } },
      { id: 'bunting', price: 45, name: { en: 'Flag Garland', id: 'Bendera Hias' } },
      { id: 'lantern', price: 60, name: { en: 'Lantern', id: 'Lentera' } },
      { id: 'clock', price: 60, name: { en: 'Wall Clock', id: 'Jam Dinding' } },
      { id: 'window', price: 80, name: { en: 'Sunny Window', id: 'Jendela Cerah' } },
      { id: 'crescent', price: 100, name: { en: 'Moon and Star', id: 'Bulan dan Bintang' } },
    ],
  };
})();
