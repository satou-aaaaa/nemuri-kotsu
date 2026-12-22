// 眠りのコツの問題を作る（ブラウザと node の両方で使う）。
// 中身は、厚生労働省「健康づくりのための睡眠ガイド 2023」本文（下の SRC）で確かめたことだけ（2026-11-15 に読んだ。要点は共有フォルダ games/nemuri-research.md）。
// 入浴の時刻・寝室の温度・カフェインの量など、読んだ所に無いことは出さない。
// 1問は、夜や朝の過ごし方を2つ比べ、よく眠れるほう（または、よくないほう）を選ぶ。人はすべて架空で、性別を決めない。
// 乱数 R は呼ぶ回数が毎回同じになるように使う（sort の比較の中では引かない）。同じ tag なら、どの端末でも同じ問題になる。
// KINDS・言い回しの並びは最後に足すだけにする（並べ替え・削除をすると過去の日の問題が変わる）。
(function (root) {
  "use strict";
  const LV = ["やさしい", "ふつう", "むずかしい"];
  const PDF = "https://www.mhlw.go.jp/content/001305530.pdf";

  // 出典（画面の「なぜ」に出す）。どれも睡眠ガイド 2023 本文の印刷ページ
  const SRC = {
    otona: ["厚生労働省「健康づくりのための睡眠ガイド 2023」成人版 p.11〜13", PDF],
    kihon: ["厚生労働省「健康づくりのための睡眠ガイド 2023」基本事項 p.8〜9", PDF],
    kodomo: ["厚生労働省「健康づくりのための睡眠ガイド 2023」こども版 p.15〜17", PDF],
    korei: ["厚生労働省「健康づくりのための睡眠ガイド 2023」高齢者版 p.19〜21", PDF],
  };

  // 2段目「何のためのコツ？」の4つの分け方。どの問題も、その種類で決まる
  const GROUPS = {
    asa: { name: "朝と昼の過ごし方", sub: "体の時計をととのえる" },
    yoru: { name: "寝る前の過ごし方", sub: "目がさえるものをへらす" },
    toko: { name: "寝床と昼寝の時間", sub: "横になる時間を長くしすぎない" },
    jikan: { name: "眠る時間の長さ", sub: "年に合った時間をとる" },
  };

  // part:ri:begin（shared-workflows の template/parts/data/ri.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // part:ri:end
  const pick = (R, a) => a[ri(R, 0, a.length - 1)];
  // part:shuffle:begin（shared-workflows の template/parts/data/shuffle.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function shuffle(R, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(R, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // part:shuffle:end
  // part:pickN:begin（shared-workflows の template/parts/data/pickN.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function pickN(R, a, n) { return shuffle(R, a).slice(0, n); }
  // part:pickN:end

  // 2つ比べる問題。who：だれの話か、sit：問いの言い方（who を入れる）、good：よく眠れるほう、bad：よくないほう
  // flip が true の種類は、4回に1回「よくないのはどっち？」と逆に聞く（同じ答えをくり返し押すだけにしないため）
  function cmp(who, sit, good, bad, { flip = false } = {}) {
    return (R) => {
      const wi = ri(R, 0, who.length - 1), si = ri(R, 0, sit.length - 1), gi = ri(R, 0, good.length - 1), bi = ri(R, 0, bad.length - 1);
      const rev = flip && R() < 0.25, g = good[gi], b = bad[bi];
      const q = sit[si](who[wi]) + (rev ? "　よくないのはどっち？" : "　よく眠れるのはどっち？");
      return { type: "act", media: who[wi], q, opts: shuffle(R, [g, b]), ans: rev ? b : g, rev, v: `${wi}:${si}:${gi}:${bi}:${rev ? 1 : 0}` };
    };
  }
  const T = (s) => (w) => s.replace("＠", w); // 「＠」を、だれの話かに置きかえる

  const KINDS = [
    // ---- やさしい ----
    { id: "asahi", lv: 0, grp: "asa", name: "朝の光", src: ["kodomo"],
      look: "朝の体の時計は、光で動き出します。",
      key: "ガイドの言葉は「朝は太陽の光を浴びて」です。",
      why: "朝に太陽の光を浴びると、体の時計がととのいます。ガイドは、朝の光・朝ごはん・昼の運動をすすめています。",
      make: cmp(["小学生", "中学生", "高校生"], [T("＠の朝。起きたあとは？"), T("＠が朝起きた。まず何をする？"), T("＠の休みでない日の朝。")],
        ["カーテンを開けて、朝の光を浴びる", "外に出て、太陽の光を浴びる", "窓のそばで、明るい光を浴びる"],
        ["カーテンを閉めたまま、暗い部屋ですごす", "部屋を暗くして、もう一度横になる", "明かりをつけず、暗いままで支度する"]) },
    { id: "asagohan", lv: 0, grp: "asa", name: "朝ごはん", src: ["kodomo", "otona"],
      look: "朝ごはんも、体の時計を動かす合図です。",
      key: "ガイドの言葉は「朝食をしっかり摂り」です。",
      why: "朝ごはんをしっかり食べることも、ガイドのすすめです。朝ごはんをぬくなど、食べる時間の乱れは、休めた感じを下げます。",
      make: cmp(["小学生", "中学生", "会社員", "大学生"], [T("＠の朝ごはんは？"), T("いそがしい朝の＠。")],
        ["朝ごはんを毎日しっかり食べる", "時間をつくって朝ごはんを食べる", "朝ごはんを決まった時間に食べる"],
        ["朝ごはんはぬいて、昼まで食べない", "朝は何も食べずに出かける", "朝ごはんを食べたり、ぬいたりする"]) },
    { id: "sumaho", lv: 0, grp: "yoru", name: "スマホのおき場所", src: ["kodomo"],
      look: "寝る部屋に、画面のある機械はいるでしょうか。",
      key: "ガイドの言葉は「デジタル機器は寝室には持ち込まず」です。",
      why: "スマホやゲーム機などは寝る部屋に持ちこまず、電源を切って、別の部屋においておくのが、ガイドのすすめです。",
      make: cmp(["小学生", "中学生", "高校生"], [T("＠が寝る前。スマホは？"), T("＠が寝る時間になった。ゲーム機は？"), T("＠の夜。タブレットのおき場所は？")],
        ["電源を切って、別の部屋におく", "寝る部屋に持ちこまず、居間におく", "電源を切り、寝る部屋の外におく"],
        ["まくらもとにおいて、寝るまで見る", "ふとんの中で、眠くなるまで使う", "寝る部屋に持ちこみ、電源は入れたまま"]) },
    { id: "denki", lv: 0, grp: "yoru", name: "電気を消して寝る", src: ["korei"],
      look: "寝ている間の部屋の明るさを考えます。",
      key: "ガイドは「電気をつけたまま寝る」を見直すようすすめます。",
      why: "電気をつけたまま寝ることは、ガイドが見直すようすすめていることの1つです。明かりを消して寝ましょう。",
      make: cmp(["70代の人", "会社員", "大学生"], [T("＠が寝るとき。部屋の明かりは？"), T("＠がふとんに入った。電気は？")],
        ["部屋の電気を消してから寝る", "明かりを消し、部屋を暗くして寝る", "寝る前に電気を消す"],
        ["電気をつけたまま寝る", "部屋を明るくしたまま眠る", "明かりはつけっぱなしにして寝る"]) },
    // ---- ふつう ----
    { id: "kyujitsu", lv: 1, grp: "asa", name: "休みの日の起きる時刻", src: ["otona", "kodomo"],
      look: "平日と休みの日で、起きる時刻がずれると？",
      key: "ガイドは、寝だめで起きる時刻が大きくおくれると時差ボケになるとしています。",
      why: "休みの日に寝だめをして起きる時刻が大きくおくれると、時差ボケのようになります（社会的時差ボケ）。休みの日も、ふだんと同じ時刻に起きます。",
      make: cmp(["中学生", "会社員", "高校生", "大学生"], [T("＠の休みの日の朝。"), T("平日は7時に起きる＠。日曜の朝は？"), T("＠の土曜日。起きる時刻は？")],
        ["ふだんと同じ時刻に起きる", "平日と同じころに起きて、朝の光を浴びる", "目ざましを平日と同じ時刻にする"],
        ["昼すぎまで寝だめをする", "平日の分を取りもどすため、昼まで寝る", "目ざましを止め、起きられるまで寝る"], { flip: true }) },
    { id: "tv", lv: 1, grp: "yoru", name: "テレビとラジオ", src: ["korei"],
      look: "寝ている間も音や光が出ていると？",
      key: "ガイドは「テレビやラジオをつけながら寝る」を見直すようすすめます。",
      why: "テレビやラジオをつけながら寝ることは、ガイドが見直すようすすめていることの1つです。消してから寝ます。",
      make: cmp(["70代の人", "60代の人", "会社員"], [T("＠が寝るとき。テレビは？"), T("＠の夜。ラジオを聞いていたら眠くなった。")],
        ["テレビを消してから寝る", "ラジオを消してから眠る", "テレビもラジオも消して寝る"],
        ["テレビをつけたまま寝る", "ラジオをつけたまま眠る", "テレビを見ながら、そのまま寝る"], { flip: true }) },
    { id: "hirune", lv: 1, grp: "toko", name: "昼寝の長さ", src: ["korei"],
      look: "昼寝が長いと、夜の眠りはどうなるでしょう。",
      key: "ガイドは、長い昼寝はさけ、目ざましをかけるとよいとしています。",
      why: "ガイドは、長い昼寝をさけるようすすめ、目ざましをかけるなどの工夫を挙げています。30分以上の昼寝が習慣の人の研究もあります。",
      make: cmp(["70代の人", "60代の人", "80代の人"], [T("＠の昼ごはんのあと。昼寝は？"), T("昼すぎに眠くなった＠。"), T("＠の昼寝のしかたは？")],
        ["目ざましをかけて、短く昼寝する", "昼寝は短くして、すぐ起きる", "長く寝ないよう、目ざましを使う"],
        ["2時間ほど、ゆっくり昼寝する", "目ざましなしで、夕方まで昼寝する", "眠いだけ、何時間でも昼寝する"], { flip: true }) },
    { id: "yashoku", lv: 1, grp: "yoru", name: "寝る直前の食事", src: ["otona"],
      look: "食べる時間も、眠りに関係します。",
      key: "ガイドは「就寝直前の夕食や夜食」を食習慣の乱れに挙げています。",
      why: "寝る直前の夕食や夜食、朝ごはんをぬくなどの食べ方の乱れは、眠って休めた感じを下げると、ガイドにあります。",
      make: cmp(["会社員", "大学生", "高校生"], [T("＠の夜ごはん。"), T("夜おそくおなかがすいた＠。"), T("＠の夜の食べ方は？")],
        ["夕食は寝る直前でなく、早めにすませる", "寝る直前の夜食はひかえる", "夕食を早めに食べ、寝る前は食べない"],
        ["寝る直前に夕食を食べる", "寝る直前に夜食をたっぷり食べる", "食べてすぐ、ふとんに入る"], { flip: true }) },
    { id: "kodomo", lv: 1, grp: "jikan", name: "子どもの睡眠時間", src: ["kodomo"],
      look: "年によって、必要な睡眠時間がちがいます。",
      key: "目安は、小学生9〜12時間、中学生・高校生8〜10時間です。",
      why: "ガイドは、小学生は9〜12時間、中学生・高校生は8〜10時間の睡眠を目安にしています。",
      make: (R) => {
        const S = [["小学生", 9, 12], ["中学生", 8, 10], ["高校生", 8, 10]], wi = ri(R, 0, S.length - 1), [w, lo, hi] = S[wi];
        const gh = ri(R, lo, hi), bh = ri(R, lo - 3, lo - 2), si = ri(R, 0, 2);
        const q = [`${w}の毎日の睡眠時間。`, `${w}が夜ふかしするか考えている。`, `${w}の平日の眠り方。`][si] + "　よく眠れるのはどっち？";
        const g = `毎日${gh}時間ほど眠る`, b = `毎日${bh}時間ほど眠る`, rev = R() < 0.25; // ほかのふつうと同じく、4回に1回は逆に聞く（nemuri-kotsu#1 の CodeRabbit）
        return { type: "act", media: w, q: rev ? q.replace("よく眠れるのはどっち？", "よくないのはどっち？") : q, opts: shuffle(R, [g, b]), ans: rev ? b : g, rev, v: `${wi}:${si}:${gh}:${bh}:${rev ? 1 : 0}` };
      } },
    // ---- むずかしい ----
    { id: "nezake", lv: 2, grp: "yoru", name: "寝酒", src: ["korei"],
      look: "お酒は眠りを助けるでしょうか。",
      key: "ガイドは、寝酒は寝つきにくさや夜中に目がさめる原因になるとしています。",
      why: "飲みすぎや、睡眠薬の代わりの寝酒は、寝つきにくさや、夜中に目がさめることを引き起こすと、ガイドにあります。",
      make: cmp(["会社員", "60代の人", "70代の人"], [T("寝つきがわるい＠。"), T("なかなか眠れない夜の＠。"), T("＠が「お酒で眠れる」と聞いた。")],
        ["眠るためのお酒は飲まない", "寝酒はせず、明かりを消して横になる", "お酒を睡眠薬の代わりにしない"],
        ["寝る前にお酒を飲んで眠る", "眠るために、毎晩お酒を飲む", "寝つけないので、お酒の量をふやす"], { flip: true }) },
    { id: "kafein", lv: 2, grp: "yoru", name: "カフェインとたばこ", src: ["korei"],
      look: "目をさます働きのあるものを考えます。",
      key: "ガイドは、カフェインとニコチンを、目をさます働きがあるものとしています。",
      why: "カフェインやニコチン（たばこ）には目をさます働きがあり、寝つきにくさや、夜中に目がさめる原因になると、ガイドにあります。",
      make: cmp(["会社員", "60代の人", "70代の人"], [T("夜、寝つけない＠。"), T("＠が寝る前に、ひと休み。"), T("夜中に目がさめる＠。")],
        ["寝る前は、カフェインの入った飲み物をひかえる", "寝る前のコーヒーや濃いお茶をやめる", "寝る前のたばこをやめる"],
        ["寝る前に、濃いコーヒーを飲む", "寝る前に、たばこを吸って落ちつく", "眠気ざましのドリンクを夜に飲む"], { flip: true }) },
    { id: "nemurenai", lv: 2, grp: "toko", name: "眠れないとき", src: ["korei", "kihon"],
      look: "寝床で長く目をさましていると、どうなるでしょう。",
      key: "ガイドは、眠れないときはいったん寝床を離れるとしています。",
      why: "なかなか眠れないときは、いったん寝床を離れるのがガイドのすすめです。必要以上に長く床の上ですごすと、眠りの質が下がります。",
      make: cmp(["70代の人", "会社員", "60代の人"], [T("ふとんに入って長い時間、眠れない＠。"), T("夜、目がさえてしまった＠。"), T("＠が寝つけずに、何度も寝がえり。")],
        ["いったん寝床を出て、眠くなってから戻る", "寝床を離れ、眠気が来てから横になる", "いったん起きて、眠くなったら寝床へ"],
        ["眠れるまで、寝床で目を閉じてがんばる", "朝まで寝床で横になって待つ", "寝床から出ずに、眠気が来るまでねばる"], { flip: true }) },
    { id: "tokojo", lv: 2, grp: "toko", name: "寝床にいる時間", src: ["korei"],
      look: "長く横になるほど、よく眠れるでしょうか。",
      key: "ガイドは、高齢の人は寝床にいる時間を8時間以上にしないのが目安です。",
      why: "高齢の人は、寝床にいる時間が8時間以上にならないことが目安です。目安は、ふだんの睡眠時間に30分ほどを足した長さです。",
      make: cmp(["70代の人", "80代の人", "60代の人"], [T("夜6時間ほど眠る＠。寝床にいる時間は？"), T("＠が「長く横になれば元気になる」と聞いた。"), T("＠の寝床での過ごし方は？")],
        ["寝床にいる時間を、眠る時間より30分ほど長くする", "寝床にいる時間を8時間より短くする", "眠くなってから寝床に入り、起きたら出る"],
        ["夜は早めに寝床に入り、10時間横になる", "眠くなくても、夕方から寝床に入る", "朝起きても、昼まで寝床でごろごろする"], { flip: true }) },
    { id: "netame", lv: 2, grp: "jikan", name: "寝だめ", src: ["otona"],
      look: "平日の寝不足を、休みの日で取りもどせる？",
      key: "平日の寝不足は、休日の寝だめでは取りもどせません。",
      why: "大人は6時間以上が目安です。平日に6時間より少なく眠る人は、休日に寝だめをしても、健康へのよくない影響が高いという研究があります。",
      make: cmp(["会社員", "大学生", "40代の人"], [T("＠の1週間の眠り方。"), T("平日がいそがしい＠。"), T("＠が「休日に寝だめすればいい」と言う。")],
        ["平日も毎日6時間以上眠る", "毎日6時間以上の睡眠を確保する", "平日も6時間以上眠り、休日も同じ時刻に起きる"],
        ["平日は毎日4時間、休日に12時間眠る", "平日は5時間にして、土日に寝だめする", "平日は短く眠り、休日に昼まで寝てとりかえす"], { flip: true }) },
    { id: "undo", lv: 2, grp: "asa", name: "運動の時間", src: ["kodomo"],
      look: "運動はよいことですが、いつするかも大事です。",
      key: "寝る前1時間以内のはげしい運動は、さけたほうがよさそうです。",
      why: "1日60分以上、体を動かすのがすすめです。ただ、寝る前1時間以内のはげしい運動は、眠りの質を下げるかもしれません。",
      make: cmp(["小学生", "中学生", "高校生"], [T("＠の運動の時間は？"), T("体を動かしたい＠。いつにする？"), T("運動が好きな＠。")],
        ["昼のうちに60分以上、体を動かす", "夕方までに、外で元気に遊ぶ", "昼休みや放課後に体を動かす"],
        ["寝る直前に、はげしい運動をする", "ふとんに入る前に、全力で走る", "寝る10分前に、はげしい筋トレをする"], { flip: true }) },
  ];
  const BY = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  const kindsOf = (lv) => KINDS.filter((k) => k.lv === lv).map((k) => k.id);

  // part:seedOf:begin（shared-workflows の template/parts/data/seedOf.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function seedOf(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // part:seedOf:end
  // part:rng:begin（shared-workflows の template/parts/data/rng.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // part:rng:end

  // 1問を作る。tag は「種類|種」（例 "asahi|2026-11-15:d0"）。同じ tag ならいつも同じ問題
  function make(tag) {
    const [kind] = String(tag).split("|"), k = BY[kind];
    if (!k) return null;
    const p = k.make(rng(seedOf(tag)));
    return { tag, kind, lv: k.lv, name: k.name, look: k.look, key: k.key, why: k.why, grp: k.grp, src: k.src.map((s) => SRC[s]), ...p };
  }
  // 同じ問題かを見分ける鍵（種類・言い方・選び肢の組）
  const keyOf = (P) => `${P.kind}:${P.v}:${P.opts.slice().sort().join("/")}`;

  // 今日の5問（やさしい2・ふつう2・むずかしい1）。種類は重ねない
  function dailyTags(date) {
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0), 2), n = pickN(R, kindsOf(1), 2), h = pickN(R, kindsOf(2), 1);
    return [...e, ...n, ...h].map((id, i) => `${id}|${date}:d${i}`);
  }
  // 上級の3問（むずかしいだけ・今日の5問のむずかしいとは別の種類）。
  // HARD_AVOID 以降は、前の日の上級に出た種類を後回しにする（むずかしい種類は6つなので、全部は避けきれない。2026-12-22 おもしろさの見直し：前の日と同じ種類が54%）。それより前の日は変えない
  const HARD_AVOID = "2026-12-25", hardKinds = new Map();
  const dayAdd = (date, n) => new Date(Date.parse(date) + n * 864e5).toISOString().slice(0, 10);
  function hardKindsOf(date) {
    if (hardKinds.has(date)) return hardKinds.get(date);
    const dh = dailyTags(date)[4].split("|")[0], R = rng(seedOf("hard:" + date)), pool = kindsOf(2).filter((x) => x !== dh);
    let h;
    if (date < HARD_AVOID) h = pickN(R, pool, 3);
    else {
      let from = date; while (from > HARD_AVOID && !hardKinds.has(dayAdd(from, -1))) from = dayAdd(from, -1); // 前の日が控えに無ければ、はじめの日から順に作る（再帰しない）
      for (let d = from; d < date; d = dayAdd(d, 1)) hardKindsOf(d);
      const used = new Set(date > HARD_AVOID ? hardKinds.get(dayAdd(date, -1)) : []), a = pickN(R, pool, pool.length);
      h = [...a.filter((x) => !used.has(x)), ...a.filter((x) => used.has(x))].slice(0, 3);
    }
    hardKinds.set(date, h);
    return h;
  }
  function hardTags(date) { return hardKindsOf(date).map((id, i) => `${id}|${date}:h${i}`); }

  const NEMU = { KINDS, BY, GROUPS, LV, SRC, kindsOf, seedOf, rng, make, keyOf, dailyTags, hardTags, pickN };
  if (typeof module !== "undefined" && module.exports) module.exports = NEMU; else root.NEMU = NEMU;
})(typeof self !== "undefined" ? self : this);
