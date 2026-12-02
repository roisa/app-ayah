/* Mo Ocean Explorer – the animal database (the Ocean Book reads everything from here).

   To add an animal: add one object to OX.CREATURES. Nothing else needs a new screen.
     id       unique key, also the save key
     world    which ocean world it lives in
     cat      fish | mammal | reptile | mollusk | crustacean | other
     art      a file under art/ (.webp) or the name of a drawing in js/game/art.js
     face     which way the artwork looks: -1 = left, 1 = right, 0 = towards us
     w        how wide it is drawn in the sea, in scene units (the sea is 1000 units tall)
     name, say (one short line Baby Mo says), habitat, diet, size, facts[3], care – each { en, id }

   Every fact was checked against general marine-biology references and kept simple on purpose.
   Please have a science teacher or marine educator read them before a store release. */
(function () {
  const OX = window.OX;
  OX.CATS = ['fish', 'mammal', 'reptile', 'mollusk', 'crustacean', 'other'];

  OX.CREATURES = [
    { id: 'clownfish', world: 'reef', cat: 'fish', art: 'art/creatures/clownfish.webp', face: -1, w: 120,
      name: { en: 'Clownfish', id: 'Ikan Badut' },
      say: { en: 'A little orange fish that lives inside a sea anemone.', id: 'Ikan oranye kecil yang tinggal di dalam anemon laut.' },
      habitat: { en: 'Warm coral reefs, among the arms of a sea anemone', id: 'Terumbu karang yang hangat, di antara lengan anemon laut' },
      diet: { en: 'Tiny sea animals, plankton and algae', id: 'Hewan laut kecil, plankton, dan alga' },
      size: { en: 'About 8–11 cm, as long as your hand', id: 'Sekitar 8–11 cm, sepanjang telapak tanganmu' },
      facts: [
        { en: 'A slippery coat on its skin keeps it safe from the anemone\'s sting.', id: 'Lapisan licin di kulitnya melindunginya dari sengatan anemon.' },
        { en: 'The clownfish and the anemone help each other. The anemone gives a safe home, and the clownfish keeps it clean.', id: 'Ikan badut dan anemon saling menolong. Anemon memberi rumah yang aman, ikan badut menjaganya tetap bersih.' },
        { en: 'The father clownfish guards the eggs and fans them with his fins.', id: 'Ayah ikan badut menjaga telur dan mengipasinya dengan sirip.' }],
      care: { en: 'Clownfish need healthy coral reefs. Keeping the sea clean keeps their home safe.', id: 'Ikan badut butuh terumbu karang yang sehat. Laut yang bersih membuat rumahnya aman.' } },

    { id: 'bluetang', world: 'reef', cat: 'fish', art: 'blueTang', face: -1, w: 130,
      name: { en: 'Blue Tang', id: 'Ikan Botana Biru' },
      say: { en: 'A bright blue fish with a yellow tail.', id: 'Ikan biru cerah dengan ekor kuning.' },
      habitat: { en: 'Coral reefs in the Indian and Pacific Oceans', id: 'Terumbu karang di Samudra Hindia dan Pasifik' },
      diet: { en: 'Plankton and algae', id: 'Plankton dan alga' },
      size: { en: 'Up to about 30 cm, like a ruler', id: 'Hingga sekitar 30 cm, sepanjang penggaris' },
      facts: [
        { en: 'It belongs to the surgeonfish family. A small sharp spine near its tail keeps it safe.', id: 'Ia termasuk keluarga ikan bedah. Duri kecil yang tajam di dekat ekor melindunginya.' },
        { en: 'When it feels unsafe, it hides between the branches of coral.', id: 'Saat merasa tidak aman, ia bersembunyi di sela cabang karang.' },
        { en: 'Baby blue tangs are bright yellow. They turn blue as they grow.', id: 'Anak ikan botana biru berwarna kuning cerah. Warnanya menjadi biru saat tumbuh besar.' }],
      care: { en: 'By nibbling algae, blue tangs help keep coral healthy. They belong on the reef.', id: 'Dengan memakan alga, ikan botana biru membantu karang tetap sehat. Rumahnya adalah terumbu karang.' } },

    { id: 'turtle', world: 'reef', cat: 'reptile', art: 'art/creatures/green-sea-turtle.webp', face: 1, w: 200,
      name: { en: 'Green Sea Turtle', id: 'Penyu Hijau' },
      say: { en: 'A gentle swimmer with a big, strong shell.', id: 'Perenang yang lembut dengan cangkang besar dan kuat.' },
      habitat: { en: 'Warm seas, seagrass meadows and coral reefs', id: 'Laut yang hangat, padang lamun, dan terumbu karang' },
      diet: { en: 'Grown-up green turtles eat mostly seagrass and algae', id: 'Penyu hijau dewasa terutama makan lamun dan alga' },
      size: { en: 'Shell about 1 metre long', id: 'Cangkangnya sekitar 1 meter' },
      facts: [
        { en: 'Sea turtles breathe air. They swim up to the surface to take a breath.', id: 'Penyu bernapas dengan udara. Ia berenang ke permukaan untuk mengambil napas.' },
        { en: 'They can travel very long distances across the ocean.', id: 'Penyu bisa menempuh perjalanan yang sangat jauh di lautan.' },
        { en: 'A mother turtle returns to the beach area where she hatched to lay her eggs.', id: 'Induk penyu kembali ke daerah pantai tempat ia menetas untuk bertelur.' }],
      care: { en: 'Plastic bags and old fishing nets can trap turtles. People protect them by keeping beaches and seas clean.', id: 'Kantong plastik dan jaring bekas bisa menjerat penyu. Kita melindunginya dengan menjaga pantai dan laut tetap bersih.' } },

    { id: 'seahorse', world: 'reef', cat: 'fish', art: 'art/creatures/seahorse.webp', face: -1, w: 105,
      name: { en: 'Seahorse', id: 'Kuda Laut' },
      say: { en: 'A tiny fish that swims standing up.', id: 'Ikan mungil yang berenang sambil berdiri.' },
      habitat: { en: 'Seagrass, coral reefs and mangroves in shallow water', id: 'Padang lamun, terumbu karang, dan hutan bakau di air dangkal' },
      diet: { en: 'Tiny shrimp and plankton, sucked up through its snout', id: 'Udang kecil dan plankton, dihisap lewat moncongnya' },
      size: { en: 'From 2 cm to about 35 cm, depending on the kind', id: 'Dari 2 cm sampai sekitar 35 cm, tergantung jenisnya' },
      facts: [
        { en: 'It curls its tail around seagrass so the water does not carry it away.', id: 'Ia melilitkan ekornya pada lamun agar tidak terbawa arus.' },
        { en: 'The father seahorse carries the eggs in a pouch until the babies are born.', id: 'Ayah kuda laut membawa telur di kantongnya sampai anak-anaknya lahir.' },
        { en: 'Each eye can look a different way at the same time.', id: 'Kedua matanya bisa melihat ke arah berbeda pada waktu yang sama.' }],
      care: { en: 'Seahorses need seagrass meadows. Looking after seagrass looks after them.', id: 'Kuda laut butuh padang lamun. Menjaga lamun berarti menjaga kuda laut.' } },

    { id: 'octopus', world: 'reef', cat: 'mollusk', art: 'art/creatures/octopus.webp', face: 0, w: 170,
      name: { en: 'Octopus', id: 'Gurita' },
      say: { en: 'A clever animal with eight arms.', id: 'Hewan cerdas dengan delapan lengan.' },
      habitat: { en: 'Dens between rocks and coral on the sea floor', id: 'Sarang di sela batu dan karang di dasar laut' },
      diet: { en: 'Crabs, shrimp and shellfish', id: 'Kepiting, udang, dan kerang' },
      size: { en: 'Many reef octopuses have arms up to about 1 metre long', id: 'Banyak gurita karang berlengan hingga sekitar 1 meter' },
      facts: [
        { en: 'An octopus has three hearts and blue blood.', id: 'Gurita punya tiga jantung dan darah berwarna biru.' },
        { en: 'It can change its colour to match rocks and coral. That is called camouflage.', id: 'Ia bisa mengubah warnanya menyerupai batu dan karang. Itu disebut kamuflase.' },
        { en: 'It has no bones, so it can squeeze through very small gaps.', id: 'Ia tidak punya tulang, jadi bisa menyelinap lewat celah yang sangat sempit.' }],
      care: { en: 'Octopuses like quiet dens. Good explorers look and do not disturb.', id: 'Gurita suka sarang yang tenang. Penjelajah yang baik melihat tanpa mengganggu.' } },

    { id: 'stingray', world: 'reef', cat: 'fish', art: 'stingray', face: -1, w: 190,
      name: { en: 'Stingray', id: 'Ikan Pari' },
      say: { en: 'A flat fish that glides like a kite.', id: 'Ikan pipih yang meluncur seperti layang-layang.' },
      habitat: { en: 'Sandy sea floors near reefs', id: 'Dasar laut berpasir di dekat terumbu karang' },
      diet: { en: 'Crabs, shrimp, worms and clams it finds in the sand', id: 'Kepiting, udang, cacing, dan kerang yang ditemukan di pasir' },
      size: { en: 'Blue-spotted rays are about 35 cm wide. Some rays grow much bigger.', id: 'Pari totol biru lebarnya sekitar 35 cm. Beberapa jenis pari jauh lebih besar.' },
      facts: [
        { en: 'Rays are cousins of sharks. Their skeleton is bendy cartilage, like your ears.', id: 'Pari adalah kerabat hiu. Rangkanya dari tulang rawan yang lentur, seperti telingamu.' },
        { en: 'It hides by covering itself with sand.', id: 'Ia bersembunyi dengan menutupi tubuhnya dengan pasir.' },
        { en: 'Its mouth is underneath its body, just right for finding food in the sand.', id: 'Mulutnya ada di bawah tubuh, pas untuk mencari makanan di pasir.' }],
      care: { en: 'A ray has a sting on its tail to protect itself. We give rays space and never step on them.', id: 'Pari punya sengat di ekor untuk melindungi diri. Kita memberinya ruang dan tidak menginjaknya.' } },

    { id: 'jellyfish', world: 'reef', cat: 'other', art: 'art/creatures/jellyfish.webp', face: 0, w: 130,
      name: { en: 'Jellyfish', id: 'Ubur-ubur' },
      say: { en: 'A soft, see-through animal that drifts with the water.', id: 'Hewan lembut dan bening yang hanyut bersama air.' },
      habitat: { en: 'Seas all around the world', id: 'Lautan di seluruh dunia' },
      diet: { en: 'Plankton and very small sea animals', id: 'Plankton dan hewan laut yang sangat kecil' },
      size: { en: 'A moon jellyfish is about as wide as a dinner plate', id: 'Ubur-ubur bulan lebarnya kira-kira sebesar piring makan' },
      facts: [
        { en: 'A jellyfish has no brain, no heart and no bones.', id: 'Ubur-ubur tidak punya otak, jantung, maupun tulang.' },
        { en: 'Its body is mostly water.', id: 'Tubuhnya sebagian besar adalah air.' },
        { en: 'Jellyfish have lived in the sea since long before the dinosaurs.', id: 'Ubur-ubur sudah hidup di laut jauh sebelum zaman dinosaurus.' }],
      care: { en: 'Jellyfish tentacles can sting. We look with our eyes and do not touch.', id: 'Tentakel ubur-ubur bisa menyengat. Kita melihat saja dan tidak menyentuhnya.' } },

    { id: 'starfish', world: 'reef', cat: 'other', art: 'art/creatures/starfish.webp', face: 0, w: 110,
      name: { en: 'Starfish', id: 'Bintang Laut' },
      say: { en: 'A star-shaped animal that walks on tiny feet.', id: 'Hewan berbentuk bintang yang berjalan dengan kaki-kaki mungil.' },
      habitat: { en: 'The sea floor, from rock pools to coral reefs', id: 'Dasar laut, dari kolam batu sampai terumbu karang' },
      diet: { en: 'Clams, mussels and snails', id: 'Kerang, remis, dan siput' },
      size: { en: 'Most are 12–25 cm across', id: 'Kebanyakan lebarnya 12–25 cm' },
      facts: [
        { en: 'A starfish is not a fish. Scientists call it a sea star.', id: 'Bintang laut bukan ikan. Para ilmuwan menyebutnya "sea star".' },
        { en: 'If it loses an arm, it can grow a new one.', id: 'Jika lengannya putus, ia bisa menumbuhkan lengan baru.' },
        { en: 'It walks on hundreds of tiny tube feet under its arms.', id: 'Ia berjalan dengan ratusan kaki tabung mungil di bawah lengannya.' }],
      care: { en: 'Sea stars need to stay in the water to breathe. We leave them where they live.', id: 'Bintang laut perlu tetap di air untuk bernapas. Kita membiarkannya di tempat ia hidup.' } },

    { id: 'hermitcrab', world: 'reef', cat: 'crustacean', art: 'hermitCrab', face: -1, w: 120,
      name: { en: 'Hermit Crab', id: 'Kelomang' },
      say: { en: 'A little crab that carries its house on its back.', id: 'Kepiting kecil yang membawa rumah di punggungnya.' },
      habitat: { en: 'Shores, rock pools and reefs', id: 'Pantai, kolam batu, dan terumbu karang' },
      diet: { en: 'Algae and small bits of food it finds', id: 'Alga dan sisa-sisa makanan kecil yang ditemukannya' },
      size: { en: 'Most are 1–10 cm long', id: 'Kebanyakan panjangnya 1–10 cm' },
      facts: [
        { en: 'Its tummy is soft, so it lives inside an empty snail shell.', id: 'Perutnya lunak, jadi ia tinggal di dalam cangkang siput yang kosong.' },
        { en: 'When it grows, it moves into a bigger shell.', id: 'Saat tumbuh besar, ia pindah ke cangkang yang lebih besar.' },
        { en: 'It tucks itself inside its shell when it wants to feel safe.', id: 'Ia masuk ke dalam cangkangnya saat ingin merasa aman.' }],
      care: { en: 'Empty shells are future homes. Leaving shells on the beach helps hermit crabs.', id: 'Cangkang kosong adalah calon rumah. Membiarkan cangkang di pantai membantu kelomang.' } },

    { id: 'reefshark', world: 'reef', cat: 'fish', art: 'reefShark', face: -1, w: 280,
      name: { en: 'Reef Shark', id: 'Hiu Karang' },
      say: { en: 'A shy shark with black tips on its fins.', id: 'Hiu pemalu dengan ujung sirip berwarna hitam.' },
      habitat: { en: 'Shallow, warm water around coral reefs', id: 'Perairan dangkal dan hangat di sekitar terumbu karang' },
      diet: { en: 'Small fish, squid and shrimp', id: 'Ikan kecil, cumi-cumi, dan udang' },
      size: { en: 'About 1.6 metres long, about as long as a grown-up is tall', id: 'Panjangnya sekitar 1,6 meter, kira-kira setinggi orang dewasa' },
      facts: [
        { en: 'The blacktip reef shark has black tips on its fins, like dipped paintbrushes.', id: 'Hiu karang sirip hitam punya ujung sirip hitam, seperti kuas yang dicelup cat.' },
        { en: 'Like rays, sharks have a skeleton of bendy cartilage.', id: 'Seperti pari, rangka hiu terbuat dari tulang rawan yang lentur.' },
        { en: 'Reef sharks are shy and usually swim away from people.', id: 'Hiu karang itu pemalu dan biasanya berenang menjauh dari manusia.' }],
      care: { en: 'Sharks help keep the reef in balance. Many kinds need protecting.', id: 'Hiu membantu menjaga keseimbangan terumbu karang. Banyak jenisnya perlu dilindungi.' } },
  ];
  OX.creature = (id) => OX.CREATURES.find((c) => c.id === id);
})();
