/**
 * Our Story — the narration, beat by beat.
 * k: 'card' (typewriter on black) | 'scene' (an island, with a named camera shot) | 'map' (planes on the storybook map)
 * say: what the narrator reads (English) and the subtitles (EN + VI).
 * photo: a real photo that pops in as a polaroid during the beat.
 */
const P = (src, en, vi) => ({ src: `assets/story/${src}.jpg`, cap: { en, vi } });

export const SCRIPT = [
  { k: 'card', say: { en: 'The year is 1996…', vi: 'Năm 1996…' } },
  { k: 'scene', isl: 'vietnam', shot: 'hanoi', say: { en: 'In Hà Nội, a baby boy is born. Meet Minh.', vi: 'Tại Hà Nội, một cậu bé chào đời. Đó là Minh.' }, photo: P('baby-minh', 'Minh', 'Minh') },
  { k: 'card', say: { en: 'A year later…', vi: 'Một năm sau…' } },
  { k: 'scene', isl: 'vietnam', shot: 'saigon', say: { en: 'In Sài Gòn, a baby girl arrives. Meet Thy.', vi: 'Ở Sài Gòn, một cô bé ra đời. Đó là Thy.' }, photo: P('baby-thy', 'Thy', 'Thy') },
  { k: 'scene', isl: 'vietnam', shot: 'wide', say: { en: 'Two kids, a thousand kilometres apart. No idea what’s coming.', vi: 'Hai đứa trẻ cách nhau hơn ngàn cây số, chẳng biết điều gì đang chờ phía trước.' } },
  { k: 'map', routes: [['hanoi', 'texas'], ['saigon', 'penn']], say: { en: 'Years later, they both fly across the Pacific for college.', vi: 'Nhiều năm sau, cả hai cùng bay qua Thái Bình Dương để du học.' } },
  { k: 'scene', isl: 'college', shot: 'texas', say: { en: 'Minh lands in Texas.', vi: 'Minh đến Texas.' } },
  { k: 'scene', isl: 'college', shot: 'penn', say: { en: 'Thy lands in Pennsylvania.', vi: 'Thy đến Pennsylvania.' } },
  { k: 'scene', isl: 'college', shot: 'wide', say: { en: 'Caps in the air — they graduate!', vi: 'Tung mũ — cả hai tốt nghiệp!' } },
  { k: 'map', routes: [['texas', 'bay'], ['penn', 'seattle']], say: { en: 'After college, Minh heads to the Bay Area. Thy heads to Seattle.', vi: 'Ra trường, Minh về vùng Vịnh San Francisco, còn Thy lên Seattle.' } },
  { k: 'scene', isl: 'cities', shot: 'sf', say: { en: 'Sunshine for him…', vi: 'Anh thì nắng…' } },
  { k: 'scene', isl: 'cities', shot: 'sea', say: { en: '…rain for her.', vi: '…em thì mưa.' } },
  { k: 'scene', isl: 'tai', shot: 'wide', say: { en: 'Then a mutual friend, Tài, introduces them.', vi: 'Rồi anh Tài, một người bạn chung, giới thiệu hai người với nhau.' } },
  { k: 'scene', isl: 'tai', shot: 'close', say: { en: '“Hi!” “Hello!”', vi: '“Chào anh!” “Chào em!”' }, dur: 2.6 },
  { k: 'scene', isl: 'tai', shot: 'wide', say: { en: '…and that’s it. They don’t even keep in touch.', vi: '…và thế thôi. Hai bạn thậm chí chẳng giữ liên lạc.' }, dur: 4.4 },
  { k: 'card', say: { en: 'Half a year later…', vi: 'Nửa năm sau…' } },
  { k: 'map', routes: [['seattle', 'dc'], ['bay', 'dc']], say: { en: 'Thanksgiving. Both happen to be in Washington, D.C.', vi: 'Lễ Tạ ơn. Cả hai tình cờ cùng có mặt ở Washington, D.C.' } },
  { k: 'scene', isl: 'dc', shot: 'wide', say: { en: 'Minh is there for a dance competition. Thy is visiting friends.', vi: 'Minh đến dự giải nhảy, còn Thy đi chơi với bạn bè.' }, photo: P('dc-friends', 'Right before Thy slipped away', 'Ngay trước khi Thy “trốn” nhóm') },
  { k: 'scene', isl: 'dc', shot: 'dinner', say: { en: 'They grab dinner together…', vi: 'Hai bạn đi ăn tối cùng nhau…' } },
  { k: 'scene', isl: 'dc', shot: 'audience', say: { en: '…then Thy pays seventy dollars to watch him dance.', vi: '…rồi Thy bỏ 70 đô mua vé đi xem anh nhảy.' } },
  { k: 'scene', isl: 'dc', shot: 'stage', say: { en: 'She didn’t even know what Lindy Hop was.', vi: 'Dù cô chẳng biết Lindy Hop là gì.' } },
  { k: 'map', routes: [['bay', 'seattle']], say: { en: 'The very next weekend, Minh buys a ticket to Seattle.', vi: 'Ngay cuối tuần sau, Minh mua vé bay lên Seattle.' } },
  { k: 'scene', isl: 'distance', shot: 'wide', say: { en: 'Then COVID hits. A year and a half of long distance.', vi: 'Rồi COVID ập đến. Một năm rưỡi yêu xa.' } },
  { k: 'scene', isl: 'distance', shot: 'plane', say: { en: 'Seattle to Sunnyvale. Two hours by plane, back and forth.', vi: 'Seattle – Sunnyvale. Hai giờ bay, đi đi về về.' }, photo: P('covid-bridge', 'Masks on, still smiling', 'Đeo khẩu trang vẫn cười') },
  { k: 'scene', isl: 'nye', shot: 'wide', say: { en: 'There was no lightning bolt.', vi: 'Không có khoảnh khắc “sét đánh” nào.' } },
  { k: 'scene', isl: 'nye', shot: 'close', say: { en: 'Thy just felt like herself around him.', vi: 'Thy chỉ thấy mình được là chính mình khi ở bên anh.' } },
  { k: 'scene', isl: 'nye', shot: 'heart', say: { en: 'And on New Year’s Eve, Minh knew: she was the piece that fit.', vi: 'Và đêm giao thừa ấy, Minh biết: em là mảnh ghép vừa vặn của đời anh.' }, dur: 5.2, photo: P('seattle-2019', 'Seattle, winter 2019 — their first trip', 'Seattle, mùa đông 2019 — chuyến đi đầu tiên') },
  { k: 'scene', isl: 'adventures', shot: 'wide', say: { en: 'Together, they tried everything.', vi: 'Cùng nhau, hai bạn thử đủ mọi thứ.' } },
  { k: 'scene', isl: 'adventures', shot: 'ski', say: { en: 'Skiing in Tahoe…', vi: 'Trượt tuyết ở Tahoe…' }, photo: P('tahoe', 'Tahoe', 'Tahoe') },
  { k: 'scene', isl: 'adventures', shot: 'tent', say: { en: 'Backpacking in Yosemite…', vi: 'Leo núi ở Yosemite…' }, photo: P('yosemite', 'The Sierra', 'Dãy Sierra') },
  { k: 'scene', isl: 'adventures', shot: 'table', say: { en: '…and a LOT of board games.', vi: '…và rất, rất nhiều board game.' } },
  { k: 'scene', isl: 'marathon', shot: 'wide', say: { en: 'They even ran a marathon together.', vi: 'Hai bạn còn chạy marathon cùng nhau.' } },
  { k: 'scene', isl: 'marathon', shot: 'close', say: { en: 'Well — Thy ran the half. Minh ran the whole thing.', vi: 'À thì, Thy chạy nửa chặng, còn Minh chạy trọn.' }, photo: P('marathon', 'Finishers!', 'Về đích!') },
  { k: 'scene', isl: 'swing', shot: 'wide', say: { en: 'Minh brought Thy into swing dancing.', vi: 'Minh đưa Thy đến với nhảy swing.' }, photo: P('balboa', 'Great Lakes Balboa Escape, Chicago', 'Great Lakes Balboa Escape, Chicago') },
  { k: 'scene', isl: 'swing', shot: 'close', say: { en: 'He taught her, cheered her on, and calmed her down when she rushed.', vi: 'Anh dạy cô nhảy, động viên khi cô nản, và giữ nhịp khi cô vội.' } },
  { k: 'scene', isl: 'swing', shot: 'wide', say: { en: 'Wednesday Night Hop became home.', vi: 'Wednesday Night Hop trở thành ngôi nhà chung.' } },
  { k: 'scene', isl: 'home', shot: 'kitchen', say: { en: 'At home, they cook for friends. A lot.', vi: 'Ở nhà, hai bạn nấu ăn đãi bạn bè. Rất nhiều.' } },
  { k: 'scene', isl: 'home', shot: 'bench', say: { en: 'Minh builds things out of wood.', vi: 'Minh mê đóng đồ gỗ.' } },
  { k: 'scene', isl: 'home', shot: 'plants', say: { en: 'Thy grows plants. So… many… plants.', vi: 'Còn Thy trồng cây. Rất… rất… nhiều cây.' }, photo: P('plants', 'Just a few of them', 'Một vài chậu thôi') },
  { k: 'card', say: { en: 'Fall 2025.', vi: 'Mùa thu 2025.' } },
  { k: 'map', routes: [['bay', 'nc']], say: { en: 'Minh plans a trip to the Blue Ridge Mountains, for the autumn leaves Thy loves.', vi: 'Minh lên kế hoạch đi dãy Blue Ridge ngắm lá thu mà Thy rất thích.' } },
  { k: 'scene', isl: 'proposal', shot: 'wide', say: { en: 'He even asked an AI when the leaves would turn.', vi: 'Anh còn hỏi cả AI xem khi nào lá đổi màu.' } },
  { k: 'scene', isl: 'proposal', shot: 'tree', say: { en: 'They were two weeks early. Everything was still green.', vi: 'Hai bạn đến sớm hai tuần. Lá vẫn còn xanh.' } },
  { k: 'scene', isl: 'proposal', shot: 'kneel', say: { en: 'So he asked anyway.', vi: 'Thế là anh cầu hôn luôn.' }, dur: 3.4 },
  { k: 'scene', isl: 'proposal', shot: 'wide', say: { en: 'She said yes!', vi: 'Và cô đã gật đầu!' }, dur: 3.6, photo: P('blue-ridge', 'Blue Ridge Mountains', 'Dãy Blue Ridge') },
  { k: 'map', routes: [['bay', 'hagiang']], say: { en: 'Then, a trip they loved: Hà Giang.', vi: 'Rồi một chuyến đi hai bạn rất yêu: Hà Giang.' } },
  { k: 'scene', isl: 'hagiang', shot: 'bike', say: { en: 'Thy drove. Minh held on.', vi: 'Thy cầm lái. Minh ngồi sau ôm chặt.' }, dur: 3.8, photo: P('ha-giang', 'Hà Giang', 'Hà Giang') },
  { k: 'scene', isl: 'house', shot: 'wide', say: { en: 'Back home, they bought a little old house.', vi: 'Trở về, hai bạn mua một căn nhà nhỏ, cũ.' } },
  { k: 'scene', isl: 'house', shot: 'paint', say: { en: 'They painted every wall themselves.', vi: 'Tự tay sơn từng bức tường.' }, photo: P('renovation', 'Renovation days', 'Những ngày sửa nhà') },
  { k: 'scene', isl: 'house', shot: 'laptop', say: { en: 'Wiring? Carpentry? One YouTube video at a time.', vi: 'Điện nước? Đóng đồ? Học từng video YouTube một.' } },
  { k: 'scene', isl: 'house', shot: 'wide', say: { en: 'Not knowing everything — just figuring it out, together.', vi: 'Chẳng biết hết mọi thứ — chỉ cùng nhau học dần.' } },
  { k: 'card', say: { en: 'Which brings us to tonight…', vi: 'Và thế là, tối nay…' } },
  { k: 'map', routes: [['bay', 'saigon']], say: { en: 'Christmas, in Sài Gòn.', vi: 'Giáng sinh, ở Sài Gòn.' } },
  { k: 'scene', isl: 'wedding', shot: 'wide', say: { en: 'From a hello that went nowhere… to forever.', vi: 'Từ một lời chào chẳng đi đến đâu… đến trọn đời bên nhau.' } },
  { k: 'scene', isl: 'wedding', shot: 'close', say: { en: 'Thank you for being here.', vi: 'Cảm ơn mọi người đã đến chung vui.' }, photo: P('garden', 'Here we are', 'Và đây là chúng mình') },
  { k: 'scene', isl: 'wedding', shot: 'rise', say: { en: 'Let the celebration begin!', vi: 'Bữa tiệc bắt đầu thôi!' }, dur: 5 }
];

// How the narrator says the names (English voices otherwise mangle them)
export function forVoice(text) {
  return text
    .replace(/“|”/g, '')
    .replace(/Hà Nội/g, 'Hanoi')
    .replace(/Sài Gòn/g, 'Saigon')
    .replace(/Hà Giang/g, 'Ha Zang')
    .replace(/\bThy\b/g, 'Tee')
    .replace(/\bMinh\b/g, 'Ming')
    .replace(/\bTài\b/g, 'Tie')
    .replace(/D\.C\./g, 'D.C.')
    .replace(/—/g, ',')
    .replace(/…/g, '...');
}
