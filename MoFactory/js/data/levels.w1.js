/* Mo Factory – World 1: Happy Fruit Factory. 30 levels, data only.

   Every level has: id, name, learning objectives, the products it needs, its sorting rules or
   customer order, and its rewards. How a level is finished comes from its `type`:

     sort     every product goes down the chute whose rule it matches
     order    put exactly what the customer asked for in the box; the rest goes in the Share Basket
     pattern  finish the pattern on the tray
     produce  take each fruit through the machines (wash, cut, juice, cap), then pack it

   Short product text: "apple", "apple@l" (big; s/m/l), "apple#3" (a crate of 3), "jelly-star-blue".
   A rule is a set of properties that must all match: {color:'red'}, {shape:'star'}, {size:'l'},
   {category:'fruit'}, {n:3}, or several together: {color:'red', size:'l'}.

   `little` holds what changes for ages 3-6. Without it, amounts are made smaller automatically.
   `sum` (order lines) shows the number as a little sum for Big Kids, e.g. 2 + 1.
   Stars never depend on speed: 3 stars = hardly any mistakes (see MF.Rules.stars). */
(function () {
  const MF = window.MF;
  const N = (en, id) => ({ en, id });

  (MF.LEVELS = MF.LEVELS || {}).w1 = [
    /* ---------- 1-5: colours (very easy) ---------- */
    { id: 1, name: N('Red and Yellow', 'Merah dan Kuning'), type: 'sort', skill: 'color', objectives: ['color_recognition', 'object_sorting'],
      machine: 'colorSort', customer: 'stall', slots: 3,
      targets: [{ color: 'red' }, { color: 'yellow' }],
      products: [['apple', 3], ['banana', 3]], little: { products: [['apple', 2], ['banana', 2]] }, rewards: { coins: 10 } },
    { id: 2, name: N('Red and Green', 'Merah dan Hijau'), type: 'sort', skill: 'color', objectives: ['color_recognition', 'object_sorting'],
      customer: 'school', slots: 3,
      targets: [{ color: 'red' }, { color: 'green' }],
      products: [['strawberry', 2], ['apple', 2], ['avocado', 2], ['coconut', 2]], rewards: { coins: 10 } },
    { id: 3, name: N('Three Colours', 'Tiga Warna'), type: 'sort', skill: 'color', objectives: ['color_recognition', 'classification'],
      customer: 'nenek', slots: 4,
      targets: [{ color: 'red' }, { color: 'yellow' }, { color: 'green' }],
      products: [['cherry', 2], ['apple', 1], ['lemon', 2], ['banana', 1], ['avocado', 2], ['coconut', 1]], rewards: { coins: 12 } },
    { id: 4, name: N('New Colours', 'Warna Baru'), type: 'sort', skill: 'color', objectives: ['color_recognition', 'vocabulary'],
      customer: 'stall', slots: 4,
      targets: [{ color: 'yellow' }, { color: 'orange' }, { color: 'purple' }],
      products: [['pineapple', 2], ['banana', 1], ['orange', 2], ['papaya', 1], ['grapes', 2], ['fig', 1]], rewards: { coins: 12 } },
    { id: 5, name: N('Rainbow Order', 'Pesanan Pelangi'), type: 'sort', skill: 'color', objectives: ['color_recognition', 'attention'], boss: true,
      customer: 'masjid', slots: 4,
      targets: [{ color: 'red' }, { color: 'yellow' }, { color: 'green' }, { color: 'purple' }],
      products: [['strawberry', 2], ['pomegranate', 1], ['lemon', 2], ['pineapple', 1], ['avocado', 2], ['coconut', 1], ['grapes', 2], ['mangosteen', 1]], rewards: { coins: 20 } },

    /* ---------- 6-10: shapes (easy) ---------- */
    { id: 6, name: N('Circles and Squares', 'Lingkaran dan Persegi'), type: 'sort', skill: 'shape', objectives: ['shape_recognition', 'object_sorting'],
      machine: 'shapeSort', customer: 'school', slots: 3,
      targets: [{ shape: 'circle' }, { shape: 'square' }],
      products: [['jelly-circle-red', 2], ['jelly-circle-blue', 1], ['jelly-square-yellow', 2], ['jelly-square-green', 1]], rewards: { coins: 12 } },
    { id: 7, name: N('Triangle Time', 'Waktunya Segitiga'), type: 'sort', skill: 'shape', objectives: ['shape_recognition', 'classification'],
      customer: 'neighbours', slots: 4,
      targets: [{ shape: 'circle' }, { shape: 'square' }, { shape: 'triangle' }],
      products: [['jelly-circle-pink', 2], ['jelly-circle-green', 1], ['jelly-square-blue', 2], ['jelly-square-orange', 1], ['jelly-triangle-yellow', 2], ['jelly-triangle-purple', 1]], rewards: { coins: 12 } },
    { id: 8, name: N('Twinkle Stars', 'Bintang Kecil'), type: 'sort', skill: 'shape', objectives: ['shape_recognition', 'vocabulary'],
      customer: 'nenek', slots: 4,
      targets: [{ shape: 'star' }, { shape: 'circle' }, { shape: 'triangle' }],
      products: [['jelly-star-yellow', 2], ['jelly-star-pink', 1], ['jelly-circle-blue', 2], ['jelly-circle-orange', 1], ['jelly-triangle-green', 2], ['jelly-triangle-red', 1]], rewards: { coins: 14 } },
    { id: 9, name: N('One Colour, Many Shapes', 'Satu Warna, Banyak Bentuk'), type: 'sort', skill: 'shape', objectives: ['shape_recognition', 'attention'],
      customer: 'stall', slots: 4,
      targets: [{ shape: 'square' }, { shape: 'star' }, { shape: 'heart' }],
      products: [['jelly-square-orange', 3], ['jelly-star-orange', 3], ['jelly-heart-orange', 3]], rewards: { coins: 14 } },
    { id: 10, name: N('Shape Parade', 'Parade Bentuk'), type: 'sort', skill: 'shape', objectives: ['shape_recognition', 'attention'], boss: true,
      customer: 'masjid', slots: 4,
      targets: [{ shape: 'circle' }, { shape: 'square' }, { shape: 'triangle' }, { shape: 'heart' }],
      products: [['jelly-circle-green', 2], ['jelly-circle-yellow', 1], ['jelly-square-pink', 2], ['jelly-square-purple', 1], ['jelly-triangle-blue', 2], ['jelly-triangle-orange', 1], ['jelly-heart-red', 2], ['jelly-heart-blue', 1]], rewards: { coins: 22 } },

    /* ---------- 11-15: sizes and counting (easy-medium) ---------- */
    { id: 11, name: N('Big and Small', 'Besar dan Kecil'), type: 'sort', skill: 'size', objectives: ['size_comparison', 'vocabulary'],
      machine: 'sizeSort', customer: 'stall', slots: 3,
      targets: [{ size: 'l' }, { size: 's' }],
      products: [['apple@l', 3], ['apple@s', 3]], rewards: { coins: 14 } },
    { id: 12, name: N('Big and Small Mix', 'Campuran Besar Kecil'), type: 'sort', skill: 'size', objectives: ['size_comparison', 'classification'],
      customer: 'school', slots: 4,
      targets: [{ size: 'l' }, { size: 's' }],
      products: [['banana@l', 2], ['pear@l', 2], ['banana@s', 2], ['pear@s', 2]], rewards: { coins: 14 } },
    { id: 13, name: N('Small, Medium, Big', 'Kecil, Sedang, Besar'), type: 'sort', skill: 'size', objectives: ['size_comparison', 'ordering'],
      customer: 'nenek', slots: 4,
      targets: [{ size: 's' }, { size: 'm' }, { size: 'l' }],
      products: [['pineapple@s', 2], ['pineapple@m', 2], ['pineapple@l', 2], ['watermelon@s', 1], ['watermelon@m', 1], ['watermelon@l', 1]],
      little: { products: [['pineapple@s', 2], ['pineapple@m', 2], ['pineapple@l', 2]] }, rewards: { coins: 16 } },
    { id: 14, name: N('Count to Three', 'Hitung Sampai Tiga'), type: 'order', skill: 'count', objectives: ['counting', 'number_recognition'],
      machine: 'pack', customer: 'neighbours', slots: 4,
      order: [{ match: { p: 'apple' }, n: 3 }],
      products: [['apple', 5], ['banana', 2]], little: { products: [['apple', 4], ['banana', 1]] }, rewards: { coins: 16 } },
    { id: 15, name: N('Two and Four', 'Dua dan Empat'), type: 'order', skill: 'count', objectives: ['counting', 'comparing_quantities'], boss: true,
      customer: 'school', slots: 4,
      order: [{ match: { p: 'banana' }, n: 2, sum: [1, 1] }, { match: { p: 'strawberry' }, n: 4, sum: [2, 2] }],
      products: [['banana', 4], ['strawberry', 6]],
      little: { order: [{ match: { p: 'banana' }, n: 2 }, { match: { p: 'strawberry' }, n: 3 }], products: [['banana', 3], ['strawberry', 4]] }, rewards: { coins: 24 } },

    /* ---------- 16-20: categories and numbers (medium) ---------- */
    { id: 16, name: N('Fruit or Vegetable?', 'Buah atau Sayur?'), type: 'sort', skill: 'category', objectives: ['classification', 'vocabulary'],
      customer: 'stall', slots: 4,
      targets: [{ category: 'fruit' }, { category: 'vegetable' }],
      products: [['apple', 1], ['banana', 1], ['grapes', 1], ['orange', 1], ['carrot', 1], ['broccoli', 1], ['corn', 1], ['potato', 1]],
      little: { products: [['apple', 1], ['banana', 1], ['orange', 1], ['carrot', 1], ['broccoli', 1], ['corn', 1]] }, rewards: { coins: 16 } },
    { id: 17, name: N('Garden Mix', 'Campuran Kebun'), type: 'sort', skill: 'category', objectives: ['classification', 'attention'],
      customer: 'nenek', slots: 4,
      targets: [{ category: 'fruit' }, { category: 'vegetable' }],
      products: [['mango', 1], ['pear', 1], ['watermelon', 1], ['kiwi', 1], ['peach', 1], ['eggplant', 1], ['pumpkin', 1], ['peas', 1], ['lettuce', 1], ['chili', 1]],
      little: { products: [['mango', 1], ['pear', 1], ['watermelon', 1], ['peach', 1], ['eggplant', 1], ['pumpkin', 1], ['peas', 1], ['lettuce', 1]] }, rewards: { coins: 18 } },
    { id: 18, name: N('Three Baskets', 'Tiga Keranjang'), type: 'sort', skill: 'category', objectives: ['classification', 'categorization'],
      customer: 'masjid', slots: 4,
      targets: [{ category: 'fruit' }, { category: 'vegetable' }, { category: 'sweet' }],
      products: [['strawberry', 1], ['pineapple', 1], ['cherry', 1], ['carrot', 1], ['zucchini', 1], ['bell-pepper', 1], ['jelly-heart-pink', 1], ['jelly-star-yellow', 1], ['jelly-circle-blue', 1]],
      little: { products: [['strawberry', 1], ['pineapple', 1], ['carrot', 1], ['zucchini', 1], ['jelly-heart-pink', 1], ['jelly-star-yellow', 1]] }, rewards: { coins: 18 } },
    { id: 19, name: N('Number Crates', 'Peti Angka'), type: 'sort', skill: 'number', objectives: ['counting', 'number_recognition'],
      customer: 'school', slots: 3,
      targets: [{ n: 1 }, { n: 2 }, { n: 3 }],
      products: [['apple#1', 2], ['apple#2', 2], ['apple#3', 2]], little: { products: [['apple#1', 2], ['apple#2', 1], ['apple#3', 2]] }, rewards: { coins: 18 } },
    { id: 20, name: N('Count the Crates', 'Hitung Isi Peti'), type: 'sort', skill: 'number', objectives: ['counting', 'sorting_by_number'], boss: true,
      customer: 'stall', slots: 3,
      targets: [{ n: 3 }, { n: 4 }, { n: 5 }],
      products: [['strawberry#3', 1], ['lemon#3', 1], ['orange#3', 1], ['orange#4', 1], ['strawberry#4', 1], ['lemon#4', 1], ['lemon#5', 1], ['orange#5', 1], ['strawberry#5', 1]],
      little: { products: [['strawberry#3', 1], ['lemon#3', 1], ['orange#4', 1], ['strawberry#4', 1], ['lemon#5', 1], ['orange#5', 1]] }, rewards: { coins: 26 } },

    /* ---------- 21-25: two rules at once, patterns (medium-hard) ---------- */
    { id: 21, name: N('Big Red, Small Yellow', 'Merah Besar, Kuning Kecil'), type: 'sort', skill: 'multi', objectives: ['multi_rule_sorting', 'size_comparison'],
      customer: 'neighbours', slots: 4,
      targets: [{ color: 'red', size: 'l' }, { color: 'red', size: 's' }, { color: 'yellow', size: 'l' }, { color: 'yellow', size: 's' }],
      products: [['apple@l', 2], ['strawberry@l', 1], ['apple@s', 1], ['cherry@s', 2], ['banana@l', 2], ['lemon@l', 1], ['lemon@s', 2], ['banana@s', 1]], rewards: { coins: 22 } },
    { id: 22, name: N('Colour and Shape', 'Warna dan Bentuk'), type: 'sort', skill: 'multi', objectives: ['multi_rule_sorting', 'shape_recognition'],
      customer: 'school', slots: 4,
      targets: [{ color: 'red', shape: 'circle' }, { color: 'red', shape: 'square' }, { color: 'blue', shape: 'circle' }, { color: 'blue', shape: 'square' }],
      products: [['jelly-circle-red', 3], ['jelly-square-red', 3], ['jelly-circle-blue', 3], ['jelly-square-blue', 3]], rewards: { coins: 22 } },
    { id: 23, name: N('Garden Colours', 'Warna-warni Kebun'), type: 'sort', skill: 'multi', objectives: ['multi_rule_sorting', 'classification'],
      customer: 'nenek', slots: 4,
      targets: [{ category: 'fruit', color: 'green' }, { category: 'vegetable', color: 'green' }, { category: 'fruit', color: 'orange' }, { category: 'vegetable', color: 'orange' }],
      products: [['avocado', 1], ['coconut', 1], ['broccoli', 1], ['peas', 1], ['zucchini', 1], ['orange', 1], ['papaya', 1], ['mango', 1], ['carrot', 1], ['pumpkin', 1]],
      little: { products: [['avocado', 1], ['coconut', 1], ['broccoli', 1], ['peas', 1], ['orange', 1], ['mango', 1], ['carrot', 1], ['pumpkin', 1]] }, rewards: { coins: 24 } },
    { id: 24, name: N('Pattern Tray', 'Nampan Berpola'), type: 'pattern', skill: 'pattern', objectives: ['pattern_recognition', 'sequencing'],
      customer: 'masjid', slots: 3,
      rounds: [
        { unit: ['apple', 'banana'], show: 4, blanks: 2, extras: ['strawberry'] },
        { unit: ['orange', 'orange', 'grapes'], show: 5, blanks: 3, extras: ['lemon'] },
        { unit: ['strawberry', 'lemon', 'avocado'], show: 4, blanks: 3, extras: ['apple', 'banana'] },
      ],
      little: { rounds: [
        { unit: ['apple', 'banana'], show: 4, blanks: 2, extras: ['strawberry'] },
        { unit: ['orange', 'orange', 'grapes'], show: 5, blanks: 2, extras: ['lemon'] },
      ] }, rewards: { coins: 24 } },
    { id: 25, name: N('The Big Order', 'Pesanan Besar'), type: 'order', skill: 'count', objectives: ['counting', 'basic_addition', 'multi_rule_sorting'], boss: true,
      customer: 'school', slots: 4,
      order: [{ match: { p: 'apple', size: 'l' }, n: 3, sum: [2, 1] }, { match: { p: 'banana', size: 's' }, n: 2, sum: [1, 1] }],
      products: [['apple@l', 4], ['apple@s', 2], ['banana@s', 3], ['banana@l', 2]],
      little: { order: [{ match: { p: 'apple', size: 'l' }, n: 2 }, { match: { p: 'banana', size: 's' }, n: 2 }], products: [['apple@l', 3], ['apple@s', 1], ['banana@s', 2], ['banana@l', 1]] }, rewards: { coins: 28 } },

    /* ---------- 26-30: production lines (advanced) ---------- */
    { id: 26, name: N('Wash and Pack', 'Cuci dan Kemas'), type: 'produce', skill: 'sequence', objectives: ['sequencing', 'cause_and_effect'],
      machine: 'wash', customer: 'neighbours', slots: 3, stations: ['wash'],
      order: [{ make: 'clean', p: 'apple', n: 3 }], little: { order: [{ make: 'clean', p: 'apple', n: 2 }] }, rewards: { coins: 24 } },
    { id: 27, name: N('Fresh Juice', 'Jus Segar'), type: 'produce', skill: 'sequence', objectives: ['sequencing', 'following_instructions'],
      machine: 'juice', customer: 'nenek', slots: 3, stations: ['wash', 'juice'],
      order: [{ make: 'juice', p: 'orange', n: 2 }], rewards: { coins: 26 } },
    { id: 28, name: N('Juice Bottles', 'Botol Jus'), type: 'produce', skill: 'sequence', objectives: ['sequencing', 'counting', 'planning'],
      machine: 'cap', customer: 'school', slots: 3, stations: ['wash', 'juice', 'cap'],
      order: [{ make: 'bottle', p: 'strawberry', n: 3 }], little: { order: [{ make: 'bottle', p: 'strawberry', n: 2 }] }, rewards: { coins: 28 } },
    { id: 29, name: N('Two Flavours', 'Dua Rasa'), type: 'produce', skill: 'sequence', objectives: ['sequencing', 'planning', 'memory'],
      customer: 'stall', slots: 4, stations: ['wash', 'juice', 'cap'],
      order: [{ make: 'bottle', p: 'orange', n: 2 }, { make: 'bottle', p: 'grapes', n: 2 }],
      little: { order: [{ make: 'bottle', p: 'orange', n: 1 }, { make: 'bottle', p: 'grapes', n: 1 }] }, rewards: { coins: 30 } },
    { id: 30, name: N('The Grand Order', 'Pesanan Istimewa'), type: 'produce', skill: 'sequence', objectives: ['sequencing', 'planning', 'problem_solving'], boss: true,
      machine: 'cut', customer: 'masjid', slots: 4, stations: ['wash', 'cut', 'juice', 'cap'],
      order: [{ make: 'bottle', p: 'mango', n: 2 }, { make: 'cut', p: 'watermelon', n: 2 }, { make: 'clean', p: 'apple', n: 1 }],
      little: { order: [{ make: 'bottle', p: 'mango', n: 1 }, { make: 'cut', p: 'watermelon', n: 1 }, { make: 'clean', p: 'apple', n: 1 }] }, rewards: { coins: 50 } },
  ];
})();
