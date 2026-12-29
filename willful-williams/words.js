// kana | everyday writing | meaning | example | example romaji | example meaning | note | k = read aloud from kana
const LESSONS = [
["First phrases", `
こんにちは||hello, good afternoon|こんにちは、ミンです。|konnichiwa, Min desu.|Hello, I'm Minh.|The last kana is written は (ha) but said "wa".
おはよう||good morning|おはようございます。|ohayou gozaimasu.|Good morning. (polite)|Add gozaimasu for anyone who isn't a close friend.
ありがとう||thank you|ありがとうございます。|arigatou gozaimasu.|Thank you very much.|The final "ou" is one long "oh", not "oo".
すみません||excuse me, sorry|すみません、えきはどこですか。|sumimasen, eki wa doko desu ka.|Excuse me, where is the station?|Your most useful word: gets attention and apologises.
ごめんなさい||I'm sorry|おそくなって、ごめんなさい。|osoku natte, gomen nasai.|I'm sorry I'm late.|A real apology. Friends shorten it to gomen.
おねがいします|お願いします|please (when asking for something)|おちゃをおねがいします。|ocha o onegai shimasu.|Tea, please.|Name the thing, add o onegaishimasu, and you've ordered.
はい||yes|はい、そうです。|hai, sou desu.|Yes, that's right.|Also means "I'm listening", so it isn't always agreement.
いいえ||no|いいえ、ちがいます。|iie, chigaimasu.|No, that's not right.|Hold the first "i" long: ii-e.
だいじょうぶ|大丈夫|OK, all right|だいじょうぶですか。|daijoubu desu ka.|Are you all right?|False friend: in Chinese 大丈夫 (dàzhàngfu) is a manly man.
またね||see you later|じゃあ、またね。|jaa, mata ne.|Well, see you.|Mata means "again". For friends, not your boss.`],
["People and pointing", `
わたし|私|I, me|わたしはミンです。|watashi wa Min desu.|I'm Minh.|Same character as Chinese 私 (sī, private). Often left out when it's obvious.|k
あなた||you|あなたのほんですか。|anata no hon desu ka.|Is it your book?|Can sound cold. Japanese speakers usually use the person's name.
ひと|人|person|あのひとはだれですか。|ano hito wa dare desu ka.|Who is that person?|Same character and meaning as Chinese 人 (rén).|k
ともだち|友達|friend|ともだちがいます。|tomodachi ga imasu.|I have a friend.|Starts with the 友 of Chinese 朋友 (péngyou).
なまえ|名前|name|おなまえはなんですか。|onamae wa nan desu ka.|What is your name?|Easy anchor: it starts like the English "name". 名 is Chinese míng.
これ||this (near me)|これはなんですか。|kore wa nan desu ka.|What is this?|ko- is near me, so- is near you, a- is far from both.
それ||that (near you)|それをください。|sore o kudasai.|That one, please.|so- means near the person you're talking to.
あれ||that (over there)|あれはえきです。|are wa eki desu.|That over there is the station.|a- means far from both of you.
ここ||here|ここはどこですか。|koko wa doko desu ka.|Where is this place?|The ko- family again: kore is this, koko is here.
にほん|日本|Japan|にほんにいきたいです。|nihon ni ikitai desu.|I want to go to Japan.|Same characters as Chinese 日本 (Rìběn). You'll also hear nippon.|k`],
["Questions", `
なに|何|what|なにをたべますか。|nani o tabemasu ka.|What will you eat?|Same character as 何 in Chinese 任何 (rènhé). Becomes nan before desu.|k
だれ|誰|who|だれですか。|dare desu ka.|Who is it?|Chinese 谁 (shéi) in its traditional form, 誰.
どこ||where|トイレはどこですか。|toire wa doko desu ka.|Where is the toilet?|do- asks the question: koko is here, doko is where.
いつ||when|いつきますか。|itsu kimasu ka.|When are you coming?|Careful not to mix it up with itsutsu, five things.
どうして||why|どうしてですか。|doushite desu ka.|Why is that?|You'll hear naze too. It means the same but is stiffer.
いくら||how much (money)|これはいくらですか。|kore wa ikura desu ka.|How much is this?|Sounds the same as ikura, salmon roe.
どれ||which one|どれがいいですか。|dore ga ii desu ka.|Which one is good?|kore, sore, are, dore: this, that, that over there, which.
どう||how|にほんはどうですか。|nihon wa dou desu ka.|How is Japan?|One long "doh". Dou desu ka also means "how about it?"
そこ||there (near you)|そこにあります。|soko ni arimasu.|It's there, by you.|koko, soko, asoko, doko: here, there, over there, where.
いくつ||how many|いくつありますか。|ikutsu arimasu ka.|How many are there?|Also a polite way to ask a child's age.`],
["Counting to ten", `
いち|一|one|いち、に、さん。|ichi, ni, san.|One, two, three.|Same character as Chinese 一 (yī).|k
に|二|two|にじです。|niji desu.|It's two o'clock.|Same character as Chinese 二 (èr).|k
さん|三|three|さんじです。|sanji desu.|It's three o'clock.|Close to Chinese 三 (sān).|k
よん|四|four|よんばんです。|yonban desu.|It's number four.|Also read shi, which sounds like "death", so yon is common.|k
ご|五|five|ごふんまってください。|gofun matte kudasai.|Please wait five minutes.|Same character as Chinese 五 (wǔ).|k
ろく|六|six|ろくじにおきます。|rokuji ni okimasu.|I get up at six.|Same character as Chinese 六 (liù).|k
なな|七|seven|ななばんです。|nanaban desu.|It's number seven.|Also read shichi, as in shichiji, seven o'clock.|k
はち|八|eight|はちじにねます。|hachiji ni nemasu.|I go to bed at eight.|Hachikō, the loyal dog in Shibuya, has this number in his name.|k
きゅう|九|nine|きゅうばんです。|kyuuban desu.|It's number nine.|Also read ku, as in kuji, nine o'clock. Chinese 九 (jiǔ).|k
じゅう|十|ten|じゅうじです。|juuji desu.|It's ten o'clock.|Eleven is just ten-one: juu-ichi. Same idea as Chinese 十一.|k`],
["Time", `
いま|今|now|いま、なんじですか。|ima, nanji desu ka.|What time is it now?|The 今 in Chinese 今天 (jīntiān).|k
きょう|今日|today|きょうはあついです。|kyou wa atsui desu.|It's hot today.|Now plus day: 今 + 日. Read as one word, kyou.|k
あした|明日|tomorrow|あしたいきます。|ashita ikimasu.|I'll go tomorrow.|Compare Chinese 明天 (míngtiān). Same 明. The "i" is barely heard: ashta.|k
きのう|昨日|yesterday|きのう、ほんをよみました。|kinou, hon o yomimashita.|I read a book yesterday.|Compare Chinese 昨天 (zuótiān). Same 昨.|k
ことし|今年|this year|ことし、にほんにいきます。|kotoshi, nihon ni ikimasu.|I'm going to Japan this year.|Same characters as Chinese 今年 (jīnnián).|k
あさ|朝|morning|あさ、おちゃをのみます。|asa, ocha o nomimasu.|I drink tea in the morning.|The 朝 (zhāo) of Chinese 朝阳, morning sun.|k
ひる|昼|midday, daytime|ひるにあいましょう。|hiru ni aimashou.|Let's meet at midday.|Hirugohan, midday meal, is lunch. Chinese 昼 (zhòu).|k
よる|夜|night|よる、ほんをよみます。|yoru, hon o yomimasu.|I read at night.|Same character as Chinese 夜 (yè).|k
まいにち|毎日|every day|まいにちべんきょうします。|mainichi benkyou shimasu.|I study every day.|Compare Chinese 每日 (měirì).
じかん|時間|time|じかんがありません。|jikan ga arimasen.|I don't have time.|Chinese 时间 (shíjiān), in traditional characters.`],
["Everyday verbs", `
する||to do|なにをしますか。|nani o shimasu ka.|What will you do?|Polite form: shimasu. Turns nouns into verbs: benkyou suru, to study.
いく|行く|to go|えきにいきます。|eki ni ikimasu.|I'm going to the station.|Polite form: ikimasu. Chinese 行 (xíng) also has the sense of travelling.
くる|来る|to come|ともだちがきます。|tomodachi ga kimasu.|A friend is coming.|Polite form: kimasu. Chinese 来 (lái).
みる|見る|to see, to watch|テレビをみます。|terebi o mimasu.|I watch TV.|Polite form: mimasu. Chinese 见 (jiàn), traditional 見.
たべる|食べる|to eat|さかなをたべます。|sakana o tabemasu.|I eat fish.|Polite form: tabemasu. The 食 of Chinese 食物 (shíwù, food).
のむ|飲む|to drink|みずをのみます。|mizu o nomimasu.|I drink water.|Polite form: nomimasu. The 饮 of Chinese 饮料 (yǐnliào, drinks).
ある||to be, to exist (things)|みせがあります。|mise ga arimasu.|There is a shop.|Polite form: arimasu. For things that don't move by themselves.
いる||to be, to exist (people, animals)|いぬがいます。|inu ga imasu.|There is a dog.|Polite form: imasu. For living things. Things use aru.
いう|言う|to say|もういちどいってください。|mou ichido itte kudasai.|Please say it once more.|Polite form: iimasu. The 言 of Chinese 语言 (yǔyán, language).
わかる|分かる|to understand|にほんごがわかりません。|nihongo ga wakarimasen.|I don't understand Japanese.|Polite form: wakarimasu. Wakarimasen, "I don't understand", will save you.`],
["More verbs", `
きく|聞く|to listen, to ask|おんがくをききます。|ongaku o kikimasu.|I listen to music.|Polite form: kikimasu. False friend: Chinese 闻 (wén) usually means to smell.
よむ|読む|to read|ほんをよみます。|hon o yomimasu.|I read a book.|Polite form: yomimasu. Chinese 读 (dú), traditional 讀.
かく|書く|to write|なまえをかいてください。|namae o kaite kudasai.|Please write your name.|Polite form: kakimasu. In Chinese 书 (shū) is a book; here it's writing.
はなす|話す|to speak|にほんごをはなします。|nihongo o hanashimasu.|I speak Japanese.|Polite form: hanashimasu. The 话 of Chinese 说话 (shuōhuà).
かう|買う|to buy|みずをかいます。|mizu o kaimasu.|I buy water.|Polite form: kaimasu. Chinese 买 (mǎi), traditional 買.
つかう|使う|to use|これをつかいます。|kore o tsukaimasu.|I use this.|Polite form: tsukaimasu. The 使 of Chinese 使用 (shǐyòng).
おもう|思う|to think|いいとおもいます。|ii to omoimasu.|I think it's good.|Polite form: omoimasu. The 思 of Chinese 意思 (yìsi).
しる|知る|to know, to get to know|しりません。|shirimasen.|I don't know.|"I know" is shitte imasu. The 知 of Chinese 知道 (zhīdào).
まつ|待つ|to wait|ちょっとまってください。|chotto matte kudasai.|Please wait a moment.|Polite form: machimasu. The 待 of Chinese 等待 (děngdài).
かえる|帰る|to go home, to return|いえにかえります。|ie ni kaerimasu.|I'm going home.|Polite form: kaerimasu. Kaeru is also a frog.`],
["Food and things", `
みず|水|water|みずをください。|mizu o kudasai.|Water, please.|Same character as Chinese 水 (shuǐ). Hot water is a separate word, oyu.
ごはん|ご飯|rice, a meal|ごはんをたべましょう。|gohan o tabemashou.|Let's eat.|Like Chinese 饭 (fàn), it means both cooked rice and a meal.
おちゃ|お茶|tea|おちゃをのみますか。|ocha o nomimasu ka.|Will you have tea?|Chinese 茶 (chá). The o- in front just makes it polite.
さかな|魚|fish|さかながすきです。|sakana ga suki desu.|I like fish.|Chinese 鱼 (yú), traditional 魚.
にく|肉|meat|にくをたべません。|niku o tabemasen.|I don't eat meat.|Chinese 肉 (ròu). On its own it means meat in general, not pork.
ほん|本|book|このほんはいいです。|kono hon wa ii desu.|This book is good.|In Chinese 本 (běn) counts books. In Japanese it is the book.
おかね|お金|money|おかねがありません。|okane ga arimasen.|I have no money.|Chinese 金 (jīn, gold) with a polite o-.
でんわ|電話|telephone, phone call|でんわをします。|denwa o shimasu.|I'll make a phone call.|Chinese 电话 (diànhuà), in traditional characters.
くるま|車|car|くるまでいきます。|kuruma de ikimasu.|I'll go by car.|Chinese 车 (chē), traditional 車.
もの|物|thing, object|たべものがすきです。|tabemono ga suki desu.|I like food.|Taberu plus mono is tabemono, food. Drinks are nomimono.|k`],
["Places", `
いえ|家|house, home|いえはどこですか。|ie wa doko desu ka.|Where is your house?|Chinese 家 (jiā). Don't confuse ie with iie, no.|k
みせ|店|shop|あのみせはやすいです。|ano mise wa yasui desu.|That shop is cheap.|Chinese 店 (diàn).|k
えき|駅|station|えきはあそこです。|eki wa asoko desu.|The station is over there.|Chinese 驿 (yì) was a post stop for horses. Now it's for trains.
がっこう|学校|school|がっこうにいきます。|gakkou ni ikimasu.|I go to school.|Chinese 学校 (xuéxiào). The small っ is a tiny pause: gak-kou.
しごと|仕事|work, job|しごとはなんですか。|shigoto wa nan desu ka.|What's your job?|The 事 is Chinese 事 (shì, matter), but Chinese uses 工作 for work.
くに|国|country|おくにはどちらですか。|okuni wa dochira desu ka.|Which country are you from?|Same character as Chinese 国 (guó).
みち|道|road, way|このみちです。|kono michi desu.|It's this road.|Chinese 道 (dào).|k
でんしゃ|電車|train|でんしゃでいきます。|densha de ikimasu.|I'll go by train.|Electric plus vehicle. In Chinese 电车 (diànchē) is a tram or e-bike.
トイレ||toilet|トイレはここです。|toire wa koko desu.|The toilet is here.|From English "toilet". Borrowed words use katakana, the sharper script.
へや|部屋|room|へやはきれいです。|heya wa kirei desu.|The room is clean.|The 屋 is Chinese 屋 (wū, room).`],
["Describing things", `
いい||good|いいですね。|ii desu ne.|That's nice.|Not good is yokunai. It comes from the older form, yoi.
おおきい|大きい|big|おおきいいえですね。|ookii ie desu ne.|It's a big house, isn't it?|Hold both long sounds: oo-kii. Chinese 大 (dà).
ちいさい|小さい|small|ちいさいくるまです。|chiisai kuruma desu.|It's a small car.|Chinese 小 (xiǎo).
たかい|高い|expensive, high|これはたかいです。|kore wa takai desu.|This is expensive.|Chinese 高 (gāo, tall). In Japanese it covers prices too.
やすい|安い|cheap|このみせはやすいです。|kono mise wa yasui desu.|This shop is cheap.|False friend: in Chinese 安 (ān) means peaceful, not cheap.
あたらしい|新しい|new|あたらしいでんわです。|atarashii denwa desu.|It's a new phone.|Chinese 新 (xīn).
おいしい||delicious|これはおいしいです。|kore wa oishii desu.|This is delicious.|Hold the "ii" at the end. Say it while you eat.
すき|好き|liked, to like|おちゃがすきです。|ocha ga suki desu.|I like tea.|Chinese 好 (hào, to like). The "u" nearly vanishes: ski.
とても||very|とてもおいしいです。|totemo oishii desu.|It's very delicious.|Goes straight before the describing word, like "very".
たくさん||a lot, many|たくさんたべました。|takusan tabemashita.|I ate a lot.|Works for things you can count and things you can't.`]
];
const DIG = {きゃ:'kya',きゅ:'kyu',きょ:'kyo',しゃ:'sha',しゅ:'shu',しょ:'sho',ちゃ:'cha',ちゅ:'chu',ちょ:'cho',じゃ:'ja',じゅ:'ju',じょ:'jo'};
const MONO = {};
'あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso たta ちchi つtsu てte とto なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa をo んn がga ぎgi ぐgu げge ごgo ざza じji ずzu ぜze ぞzo だda でde どdo ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo トto イi レre'.split(' ').forEach(p => MONO[p[0]] = p.slice(1));
function morae(kana){
  const out = [];
  for (let i = 0; i < kana.length; i++){
    const two = kana.slice(i, i + 2);
    if (DIG[two]) { out.push([two, DIG[two]]); i++; }
    else out.push([kana[i], kana[i] === 'っ' ? '' : MONO[kana[i]]]);
  }
  out.forEach((m, i) => { if (m[0] === 'っ') m[1] = out[i + 1][1][0]; });
  if (kana === 'こんにちは') out[4][1] = 'wa';
  return out;
}
const WORDS = LESSONS.flatMap(([, t], l) => t.trim().split('\n').map(line => {
  const [kana, kanji, en, ex, exr, exe, note, k] = line.split('|');
  const m = morae(kana);
  return { l, kana, kanji, en, ex, exr, exe, note, m, ro: m.map(x => x[1]).join(''), say: k || !kanji ? kana : kanji };
})).map((w, i) => ({ ...w, i, id: 'w' + String(i + 1).padStart(3, '0') }));
