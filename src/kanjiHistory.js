import { normalizeLanguage } from './languages.js';

const ERA_NAMES = ['弥生', '古墳', '奈良', '平安', '江戸', '昭和'];

const HISTORY = {
  id: {
    title: 'Perjalanan kanji di Jepang',
    intro: 'Kanji datang dari Tiongkok, lalu tumbuh bersama Jepang selama hampir dua ribu tahun.',
    eras: [
      ['57 M', 'Segel emas dari Dinasti Han', 'Kaisar Han menghadiahkan segel emas berukir kanji kepada penguasa Na di Kyushu. Segel itu ditemukan kembali pada 1784.'],
      ['471 M', 'Nama yang terukir di pedang', 'Pedang Inariyama memuat 115 kanji. Sebagian dipakai untuk menuliskan bunyi nama orang Jepang.'],
      ['Abad ke-8', 'Kanji untuk puisi Jepang', 'Man’yōshū, kumpulan puisi tertua Jepang, memakai kanji sebagai lambang bunyi. Cara ini disebut man’yōgana.'],
      ['Abad ke-9', 'Lahirnya kana', 'Bentuk kanji yang disederhanakan menjadi hiragana dan katakana, lalu dipakai bersama kanji sampai sekarang.'],
      ['1603–1868', 'Belajar di terakoya', 'Anak-anak belajar membaca dan menulis di sekolah terakoya. Buku cetak balok kayu pun menyebar luas.'],
      ['1946', 'Daftar kanji umum', 'Pemerintah menetapkan 1.850 tōyō kanji. Penerusnya, jōyō kanji, kini berisi 2.136 huruf.'],
    ],
  },
  en: {
    title: 'How kanji came to Japan',
    intro: 'Kanji arrived from China and have grown with Japan for almost two thousand years.',
    eras: [
      ['57 CE', 'A gold seal from the Han', 'The Han emperor gave a gold seal carved with kanji to the ruler of Na in Kyushu. It was found again in 1784.'],
      ['471 CE', 'Names cut into a sword', 'The Inariyama sword carries 115 kanji. Some of them spell out the sounds of Japanese names.'],
      ['8th century', 'Kanji for Japanese poems', 'The Man’yōshū, Japan’s oldest poetry collection, uses kanji for their sounds, a system called man’yōgana.'],
      ['9th century', 'Kana are born', 'Simplified kanji became hiragana and katakana, which are still written alongside kanji today.'],
      ['1603–1868', 'Lessons at the terakoya', 'Children learned to read and write at terakoya schools, while woodblock-printed books spread widely.'],
      ['1946', 'A list for everyday use', 'The government set 1,850 tōyō kanji. Their successor, the jōyō kanji, now has 2,136 characters.'],
    ],
  },
  'zh-Hans': {
    title: '汉字在日本的旅程',
    intro: '汉字从中国传入，近两千年来与日本一同成长。',
    eras: [
      ['公元57年', '汉朝的金印', '汉朝皇帝将刻有汉字的金印赐给九州的奴国国王。这枚金印于1784年重新出土。'],
      ['公元471年', '刻在剑上的名字', '稻荷山铁剑上刻有115个汉字，其中一部分用来记录日本人名的读音。'],
      ['8世纪', '用汉字写和歌', '日本现存最古老的和歌集《万叶集》借用汉字表音，这种写法称为“万叶假名”。'],
      ['9世纪', '假名诞生', '简化后的汉字演变为平假名和片假名，至今仍与汉字一起使用。'],
      ['1603–1868年', '在寺子屋学习', '孩子们在寺子屋学习读写，木版印刷的书籍也广为流传。'],
      ['1946年', '常用汉字表', '政府公布了1850个当用汉字。后来的常用汉字表现收录2136个字。'],
    ],
  },
  tl: {
    title: 'Ang paglalakbay ng kanji sa Japan',
    intro: 'Galing sa Tsina ang kanji, at halos dalawang libong taon na itong lumalago kasama ng Japan.',
    eras: [
      ['57 CE', 'Gintong selyo mula sa Han', 'Nagbigay ang emperador ng Han ng gintong selyong may ukit na kanji sa pinuno ng Na sa Kyushu. Muli itong natagpuan noong 1784.'],
      ['471 CE', 'Mga pangalan sa espada', 'May 115 kanji ang espada ng Inariyama. Ginamit ang ilan para isulat ang tunog ng mga pangalang Hapones.'],
      ['Ika-8 siglo', 'Kanji para sa mga tula', 'Ginamit ng Man’yōshū, ang pinakamatandang koleksiyon ng tula sa Japan, ang kanji para sa tunog. Man’yōgana ang tawag dito.'],
      ['Ika-9 na siglo', 'Isinilang ang kana', 'Naging hiragana at katakana ang mga pinasimpleng kanji, at ginagamit pa rin ang mga ito kasama ng kanji.'],
      ['1603–1868', 'Pag-aaral sa terakoya', 'Natutong bumasa at sumulat ang mga bata sa terakoya, habang lumaganap ang mga aklat na inilimbag sa kahoy.'],
      ['1946', 'Listahan para sa araw-araw', 'Itinakda ng pamahalaan ang 1,850 tōyō kanji. Ang kahalili nito, ang jōyō kanji, ay may 2,136 na ngayon.'],
    ],
  },
  vi: {
    title: 'Hành trình của kanji ở Nhật Bản',
    intro: 'Kanji đến từ Trung Quốc và đã lớn lên cùng Nhật Bản gần hai nghìn năm.',
    eras: [
      ['Năm 57', 'Ấn vàng của nhà Hán', 'Hoàng đế nhà Hán ban ấn vàng khắc chữ Hán cho vua nước Na ở Kyushu. Chiếc ấn được tìm thấy lại vào năm 1784.'],
      ['Năm 471', 'Tên người khắc trên kiếm', 'Thanh kiếm Inariyama khắc 115 chữ kanji. Một số chữ dùng để ghi âm tên người Nhật.'],
      ['Thế kỷ 8', 'Kanji trong thơ Nhật', 'Man’yōshū, tuyển tập thơ cổ nhất của Nhật Bản, dùng kanji để ghi âm. Cách viết này gọi là man’yōgana.'],
      ['Thế kỷ 9', 'Kana ra đời', 'Kanji được giản lược thành hiragana và katakana, đến nay vẫn dùng cùng với kanji.'],
      ['1603–1868', 'Học ở terakoya', 'Trẻ em học đọc, học viết ở các lớp terakoya, còn sách in khắc gỗ được phổ biến rộng rãi.'],
      ['1946', 'Bảng chữ thông dụng', 'Chính phủ ban hành 1.850 chữ tōyō kanji. Bảng kế tiếp, jōyō kanji, hiện có 2.136 chữ.'],
    ],
  },
};

export function getKanjiHistory(language) {
  const { title, intro, eras } = HISTORY[normalizeLanguage(language)];
  return {
    title,
    intro,
    eras: eras.map(([year, eraTitle, text], index) => ({ name: ERA_NAMES[index], year, title: eraTitle, text })),
  };
}
