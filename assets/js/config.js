export const ASSETS = {
  characters: {
    doraemonWave: "assets/images/characters/doraemon-wave.png",
    doraemonCake: "assets/images/characters/doraemon-cake.png",
    doraemonHat: "assets/images/characters/doraemon-hat.png",
    doraemonPocket: "assets/images/characters/doraemon-pocket.png",
    sindi: "assets/images/characters/sindi-character.png",
  },
  backgrounds: {
    world: "assets/images/backgrounds/bg-world.jpg",
  },
  audio: {
    bgm: "assets/audio/bgm.mp3",
    bgmClosing: "assets/audio/bgm-closing.mp3",
  },
};

export const SCENES = [
  { id: "scene-opening", title: "Welcome" },
  { id: "scene-birthday", title: "Birthday" },
  { id: "scene-letters", title: "Letters" },
  { id: "scene-gallery", title: "Memories" },
  { id: "scene-game", title: "Gadget Hunt" },
  { id: "scene-gift", title: "Mystery Gift" },
  { id: "scene-closing", title: "Closing" },
];


// Edit daftar hadiah di sini. box: [badan, tutup, pita], icon: emoji di kotak
export const GIFTS = [
  { id: "ring", name: "Cincin", kind: "Hadiah Fisik 💍",
    img: "assets/images/gifts/ring.png",
    box: ["#ffb3cf", "#ff9fc2", "#fff3b0"], icon: "💍" },
  { id: "pillow", name: "Bantal Leher", kind: "Hadiah Fisik ☁️",
    img: "assets/images/gifts/neck-pillow.png",
    box: ["#d9ccff", "#c7b6fa", "#ffe27a"], icon: "☁️" },
  { id: "necklace", name: "Kalung Hati", kind: "Hadiah Fisik 💗",
    img: "assets/images/gifts/necklace.png",
    box: ["#b9efd0", "#9be3b5", "#fff3b0"], icon: "💗" },
  { id: "keychain", name: "Gantungan Kunci", kind: "Hadiah Fisik ⭐",
    img: "assets/images/gifts/keychain.png",
    box: ["#9fd3f7", "#7ec4f5", "#ff9fbd"], icon: "⭐" },
  { id: "bouquet", name: "Buket Bunga Biru", kind: "Hadiah Fisik 💐",
    img: "assets/images/gifts/bouquet.png",
    box: ["#c3cdfa", "#a3b0f2", "#fff3b0"], icon: "💐" },
];

export const STICKERS = {
  flowers: [1, 2, 3, 4, 5, 6, 7].map((n) => `assets/images/stickers/flower-${n}.png`),
  doraemon: [1, 2, 3, 4, 5, 6, 7].map((n) => `assets/images/stickers/sticker-0${n}.png`),
};

// Isi surat: edit teks di sini. color: "blue" | "pink" | "yellow"
export const LETTERS = [
  {
    color: "blue",
    label: "Birthday Wishes",
    title: "Happy Birthday, Sindi! 🎂",
    body: `Happy 25th Birthday My Favorite Person, Di hari yang spesialmu ini, aku cuman mau bilang semoga kamu selalu senantiasa bahagia, menjadi wanita yang lebih hebat, selalu ceria dan selalu sukses di dunia dan di akhirat.

Semoga tahun ini membawa lebih banyak tawa, ketenangan, dan kebahagian buat kamu dan akan jauh lebih baik dari tahun-tahun sebelumnya.`,
    sign: "— With Someone who like you 💙",
  },
  {
    color: "pink",
    label: "Memory",
    title: "Our Memories 🌸",
    body: `Ada begitu banyak momen-momen kecil yang sudah aku lewatkan sama kamu, saat kamu tersenyum, saat kamu cerita ke aku, saat kamu menatap ke aku dan masih banyak lagi hal-hal yang tidak bisa kulupakan saat bersamamu.

    Dari semua momen dengan mu, momen yang paling buat ku bahagia, yaitu bisa berkenalan denganmu.

Terima kasih sudah hadir dalam hidupku dan terima kasih sudah menjadi bagian dari kenangan-kenangan manis dan berharga itu.`,
    sign: "— Always Remember 💗",
  },
  {
    color: "yellow",
    label: "A Prayer",
    title: "A Prayer For You ✨",
    body: `Semoga tahun ini kamu selalu senantiasa diberikan kesehatan, dipermudahkan segala urusannya, dilancarkan rezekinya dan selalu dipertemukan dengan hal-hal yang baik.

    Semoga hari-hari mu selalu ceria, semua langkah-langkah mu dipermudah, dan dikelilingi dengan orang-orang baik.

Semoga kamu selalu senantiasa berada dalam perlindungan Allah SWT, dijauhkan dari marabahaya, dan dijauhkan dari hal-hal yang membuatmu sedih`,
    sign: "— Best Wishes 💛",
  },
];

// Surat "Pesan Terakhir" di Scene 7: edit teks di sini
export const FINAL_LETTER = {
  title: "For you, on this beautiful night",
  body: `Malam ini langit seolah-olah ikut merayakan hari spesialmu. Bintang-bintangnya menyala lebih terang, dan bulan tersenyum khusus untukmu.

Terima kasih sudah menjadi Sindi yang apa adanya, yang hangat, yang ceria, dan yang selalu menyebarkan energi positif dan membuat hari-hari orang lain terasa lebih ringan. Di usia ke-25 ini, semoga kamu selalu dikelilingi dengan hal-hal yang baik dan menjadi pribadi yang jauh lebih baik lagi.

Terima kasih sudah bertahan hingga sejauh ini, aku turut bahagia melihat prosesmu. Semoga dalam prosesmu yang telah kamu lewatkan akan dijawab dengan hasil yang begitu baik dan indah untukmu.

Semoga setiap doa yang kamu bisikkan, satu per satu dijawab dengan indah. Semoga langkahmu selalu dipermudah, hatimu selalu tenang, dan mimpi-mimpimu dapat segera terwujudkan.

Kalau suatu hari kamu merasa capek, sedih, dan ingin menangis ingatlah bahwa selalu ada aku yang ingin jadi tempat ceritamu, dan aku siap menjadi pendengar semua keluh kesah mu.

Aku akan selalu mendoakan mu agar kamu disana selalu baik-baik saja, dan jika memang kta ditakdirkan untuk berjodoh, aku akan menceritakan padamu bagaimana aku memperjuangkanmu dan aku akan bahagia jika kamu adalah akhir dari kisahku, karena bersamamu adalah salah satu hal yang membuatku sangat bahagia.`,

  sign: "See you again, My Favorite Person",
};

// Supabase: isi dari Project Settings > API (kunci anon, BUKAN service_role)
export const SUPABASE = {
  url: "https://lplltonkgvmrcthdwfvw.supabase.co",        
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxwbGx0b25rZ3ZtcmN0aGR3ZnZ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5NzcwNTMsImV4cCI6MjExMzU1MzA1M30.wycQcARNYSSJkWVAz2LxxB1W5h9R2l9TJQusgDyEaIw",    
  bucket: "memory-photos",
};

// Tulisan tangan di bawah tiap foto (tepat 6)
export const GALLERY = {
  captions: ["Kenangan #1", "Kenangan #2", "Kenangan #3", "Kenangan #4", "Kenangan #5", "Kenangan #6"],
};