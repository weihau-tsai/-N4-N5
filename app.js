// Keep this storage key stable across releases. Changing it would make existing
// LocalStorage records appear to disappear after an update.
const STORE = "jlpt-vocab-app-v2";
const BACKUP_STORE = "jlpt-vocab-app-backup-v1";
const WEIGHT_STORE = "jlpt-vocab-quiz-weights-v1";
const DEFAULT_WEIGHTS = { new: 100, learning: 70, known: 20 };
function loadQuizWeights() {
  try {
    const saved = JSON.parse(localStorage.getItem(WEIGHT_STORE) || "null");
    return Object.fromEntries(Object.keys(DEFAULT_WEIGHTS).map(k => [k, Number.isFinite(Number(saved?.[k])) && Number(saved[k]) >= 0 ? Math.min(10000, Math.floor(Number(saved[k]))) : DEFAULT_WEIGHTS[k]]));
  } catch { return { ...DEFAULT_WEIGHTS }; }
}
let quizWeights = loadQuizWeights();
const FOLDER_LIMIT = 30;
const LEARNING_FOLDER_KEY = "學習中_混合";
const VALID_TYPES = ["名詞", "動詞", "い形容詞", "な形容詞", "副詞", "其他"];
const sample = [
  ["食べる","たべる","吃、進食","N5","動詞","た"],
  ["飲む","のむ","喝、飲用","N5","動詞","の"],
  ["行く","いく","去、前往","N5","動詞","い"],
  ["見る","みる","看、觀看","N5","動詞","み"],
  ["買う","かう","買、購買","N5","動詞","か"],
  ["書く","かく","寫、書寫","N5","動詞","か"],
  ["読む","よむ","讀、閱讀","N5","動詞","よ"],
  ["話す","はなす","說話、交談","N5","動詞","は"],
  ["来る","くる","來","N5","動詞","く"],
  ["帰る","かえる","回家、返回","N5","動詞","か"],
  ["する","する","做、進行","N5","動詞","す"],
  ["なる","なる","變成、成為","N5","動詞","な"],
  ["ある","ある","有、存在（無生命）","N5","動詞","あ"],
  ["いる","いる","有、在（有生命）","N5","動詞","い"],
  ["聞く","きく","聽、問","N5","動詞","き"],
  ["待つ","まつ","等待","N5","動詞","ま"],
  ["持つ","もつ","拿、持有","N5","動詞","も"],
  ["使う","つかう","使用","N5","動詞","つ"],
  ["作る","つくる","製作、做","N5","動詞","つ"],
  ["分かる","わかる","明白、懂","N5","動詞","わ"],
  ["知る","しる","知道","N5","動詞","し"],
  ["思う","おもう","想、認為","N5","動詞","お"],
  ["言う","いう","說","N5","動詞","い"],
  ["出る","でる","出去、出現","N5","動詞","で"],
  ["入る","はいる","進入","N5","動詞","は"],
  ["起きる","おきる","起床、發生","N5","動詞","お"],
  ["寝る","ねる","睡覺","N5","動詞","ね"],
  ["遊ぶ","あそぶ","玩","N5","動詞","あ"],
  ["会う","あう","見面","N5","動詞","あ"],
  ["住む","すむ","居住","N5","動詞","す"],
  ["働く","はたらく","工作","N5","動詞","は"],
  ["休む","やすむ","休息","N5","動詞","や"],
  ["歩く","あるく","走路","N5","動詞","あ"],
  ["走る","はしる","跑步","N5","動詞","は"],
  ["乗る","のる","搭乘","N5","動詞","の"],
  ["降りる","おりる","下車、下來","N5","動詞","お"],
  ["開ける","あける","打開","N5","動詞","あ"],
  ["閉める","しめる","關閉","N5","動詞","し"],
  ["教える","おしえる","教","N5","動詞","お"],
  ["習う","ならう","學習","N5","動詞","な"],
  ["始める","はじめる","開始","N5","動詞","は"],
  ["終わる","おわる","結束","N5","動詞","お"],
  ["学校","がっこう","學校","N5","名詞","が"],
  ["先生","せんせい","老師","N5","名詞","せ"],
  ["友達","ともだち","朋友","N5","名詞","と"],
  ["時間","じかん","時間","N5","名詞","じ"],
  ["今日","きょう","今天","N5","名詞","き"],
  ["明日","あした","明天","N5","名詞","あ"],
  ["昨日","きのう","昨天","N5","名詞","き"],
  ["朝","あさ","早上","N5","名詞","あ"],
  ["昼","ひる","中午","N5","名詞","ひ"],
  ["夜","よる","晚上","N5","名詞","よ"],
  ["今","いま","現在","N5","名詞","い"],
  ["人","ひと","人","N5","名詞","ひ"],
  ["男","おとこ","男人","N5","名詞","お"],
  ["女","おんな","女人","N5","名詞","お"],
  ["子供","こども","小孩","N5","名詞","こ"],
  ["家族","かぞく","家人、家族","N5","名詞","か"],
  ["父","ちち","父親（自己的）","N5","名詞","ち"],
  ["母","はは","母親（自己的）","N5","名詞","は"],
  ["家","いえ","家、房子","N5","名詞","い"],
  ["部屋","へや","房間","N5","名詞","へ"],
  ["駅","えき","車站","N5","名詞","え"],
  ["電車","でんしゃ","電車","N5","名詞","で"],
  ["車","くるま","汽車","N5","名詞","く"],
  ["バス","バス","公車","N5","名詞","ば"],
  ["飛行機","ひこうき","飛機","N5","名詞","ひ"],
  ["空港","くうこう","機場","N5","名詞","く"],
  ["病院","びょういん","醫院","N5","名詞","び"],
  ["銀行","ぎんこう","銀行","N5","名詞","ぎ"],
  ["郵便局","ゆうびんきょく","郵局","N5","名詞","ゆ"],
  ["店","みせ","店","N5","名詞","み"],
  ["本","ほん","書","N5","名詞","ほ"],
  ["新聞","しんぶん","報紙","N5","名詞","し"],
  ["辞書","じしょ","字典","N5","名詞","じ"],
  ["手","て","手","N5","名詞","て"],
  ["目","め","眼睛","N5","名詞","め"],
  ["口","くち","嘴巴","N5","名詞","く"],
  ["水","みず","水","N5","名詞","み"],
  ["お茶","おちゃ","茶","N5","名詞","お"],
  ["ご飯","ごはん","飯、餐","N5","名詞","ご"],
  ["パン","パン","麵包","N5","名詞","ぱ"],
  ["肉","にく","肉","N5","名詞","に"],
  ["魚","さかな","魚","N5","名詞","さ"],
  ["野菜","やさい","蔬菜","N5","名詞","や"],
  ["果物","くだもの","水果","N5","名詞","く"],
  ["卵","たまご","蛋","N5","名詞","た"],
  ["お金","おかね","錢","N5","名詞","お"],
  ["天気","てんき","天氣","N5","名詞","て"],
  ["雨","あめ","雨","N5","名詞","あ"],
  ["雪","ゆき","雪","N5","名詞","ゆ"],
  ["風","かぜ","風","N5","名詞","か"],
  ["大きい","おおきい","大的","N5","い形容詞","お"],
  ["小さい","ちいさい","小的","N5","い形容詞","ち"],
  ["新しい","あたらしい","新的","N5","い形容詞","あ"],
  ["古い","ふるい","舊的","N5","い形容詞","ふ"],
  ["高い","たかい","高的、貴的","N5","い形容詞","た"],
  ["安い","やすい","便宜的","N5","い形容詞","や"],
  ["長い","ながい","長的","N5","い形容詞","な"],
  ["短い","みじかい","短的","N5","い形容詞","み"],
  ["多い","おおい","多的","N5","い形容詞","お"],
  ["少ない","すくない","少的","N5","い形容詞","す"],
  ["良い","いい","好的","N5","い形容詞","い"],
  ["悪い","わるい","壞的","N5","い形容詞","わ"],
  ["忙しい","いそがしい","忙碌的","N5","い形容詞","い"],
  ["楽しい","たのしい","快樂的","N5","い形容詞","た"],
  ["難しい","むずかしい","困難的","N5","い形容詞","む"],
  ["易しい","やさしい","簡單的、溫柔的","N5","い形容詞","や"],
  ["近い","ちかい","近的","N5","い形容詞","ち"],
  ["遠い","とおい","遠的","N5","い形容詞","と"],
  ["熱い","あつい","熱的（溫度）","N5","い形容詞","あ"],
  ["寒い","さむい","寒冷的","N5","い形容詞","さ"],
  ["暖かい","あたたかい","溫暖的","N5","い形容詞","あ"],
  ["涼しい","すずしい","涼爽的","N5","い形容詞","す"],
  ["美味しい","おいしい","好吃的","N5","い形容詞","お"],
  ["静か","しずか","安靜的","N5","な形容詞","し"],
  ["便利","べんり","方便的","N5","な形容詞","べ"],
  ["有名","ゆうめい","有名的","N5","な形容詞","ゆ"],
  ["綺麗","きれい","漂亮、乾淨","N5","な形容詞","き"],
  ["元気","げんき","有精神、健康","N5","な形容詞","げ"],
  ["大切","たいせつ","重要的","N5","な形容詞","た"],
  ["好き","すき","喜歡","N5","な形容詞","す"],
  ["嫌い","きらい","討厭","N5","な形容詞","き"],
  ["上手","じょうず","擅長","N5","な形容詞","じ"],
  ["下手","へた","不擅長","N5","な形容詞","へ"],
  ["同じ","おなじ","相同的","N5","な形容詞","お"],
  ["とても","とても","非常","N5","副詞","と"],
  ["少し","すこし","一點、稍微","N5","副詞","す"],
  ["もう","もう","已經","N5","副詞","も"],
  ["まだ","まだ","還、尚未","N5","副詞","ま"],
  ["いつも","いつも","總是","N5","副詞","い"],
  ["時々","ときどき","有時候","N5","副詞","と"],
  ["たくさん","たくさん","很多","N5","副詞","た"],
  ["どう","どう","如何","N5","副詞","ど"],
  ["なぜ","なぜ","為什麼","N5","副詞","な"],
  ["必要","ひつよう","必要、必需","N4","な形容詞","ひ"],
  ["続ける","つづける","持續、繼續","N4","動詞","つ"],
  ["決める","きめる","決定","N4","動詞","き"],
  ["運転","うんてん","駕駛、開車","N4","名詞","う"],
  ["場合","ばあい","場合、情況","N4","名詞","ば"],
  ["急に","きゅうに","突然、急遽","N4","副詞","き"],
  ["特別","とくべつ","特別","N4","な形容詞","と"],
  ["考える","かんがえる","思考、考慮","N4","動詞","か"],
  ["調べる","しらべる","調查、查詢","N4","動詞","し"],
  ["送る","おくる","寄送、送","N4","動詞","お"],
  ["受ける","うける","接受、參加考試","N4","動詞","う"],
  ["変える","かえる","改變","N4","動詞","か"],
  ["選ぶ","えらぶ","選擇","N4","動詞","え"],
  ["借りる","かりる","借","N4","動詞","か"],
  ["貸す","かす","借給","N4","動詞","か"],
  ["立てる","たてる","立起、制定","N4","動詞","た"],
  ["置く","おく","放置","N4","動詞","お"],
  ["捨てる","すてる","丟棄","N4","動詞","す"],
  ["拾う","ひろう","撿起","N4","動詞","ひ"],
  ["払う","はらう","支付","N4","動詞","は"],
  ["残る","のこる","剩下","N4","動詞","の"],
  ["足りる","たりる","足夠","N4","動詞","た"],
  ["増える","ふえる","增加","N4","動詞","ふ"],
  ["減る","へる","減少","N4","動詞","へ"],
  ["動く","うごく","移動、運作","N4","動詞","う"],
  ["止まる","とまる","停止","N4","動詞","と"],
  ["届く","とどく","到達、送到","N4","動詞","と"],
  ["見つかる","みつかる","被找到","N4","動詞","み"],
  ["見つける","みつける","找到","N4","動詞","み"],
  ["忘れる","わすれる","忘記","N4","動詞","わ"],
  ["覚える","おぼえる","記住、學會","N4","動詞","お"],
  ["集める","あつめる","收集","N4","動詞","あ"],
  ["伝える","つたえる","傳達","N4","動詞","つ"],
  ["連絡","れんらく","聯絡","N4","名詞","れ"],
  ["約束","やくそく","約定、承諾","N4","名詞","や"],
  ["準備","じゅんび","準備","N4","名詞","じ"],
  ["経験","けいけん","經驗","N4","名詞","け"],
  ["理由","りゆう","理由","N4","名詞","り"],
  ["意味","いみ","意思、意義","N4","名詞","い"],
  ["意見","いけん","意見","N4","名詞","い"],
  ["質問","しつもん","問題、提問","N4","名詞","し"],
  ["答え","こたえ","答案","N4","名詞","こ"],
  ["説明","せつめい","說明","N4","名詞","せ"],
  ["注意","ちゅうい","注意","N4","名詞","ち"],
  ["計画","けいかく","計畫","N4","名詞","け"],
  ["方法","ほうほう","方法","N4","名詞","ほ"],
  ["結果","けっか","結果","N4","名詞","け"],
  ["原因","げんいん","原因","N4","名詞","げ"],
  ["機会","きかい","機會","N4","名詞","き"],
  ["場所","ばしょ","場所","N4","名詞","ば"],
  ["世界","せかい","世界","N4","名詞","せ"],
  ["社会","しゃかい","社會","N4","名詞","し"],
  ["会社","かいしゃ","公司","N4","名詞","か"],
  ["仕事","しごと","工作","N4","名詞","し"],
  ["生活","せいかつ","生活","N4","名詞","せ"],
  ["文化","ぶんか","文化","N4","名詞","ぶ"],
  ["歴史","れきし","歷史","N4","名詞","れ"],
  ["教育","きょういく","教育","N4","名詞","き"],
  ["科学","かがく","科學","N4","名詞","か"],
  ["技術","ぎじゅつ","技術","N4","名詞","ぎ"],
  ["環境","かんきょう","環境","N4","名詞","か"],
  ["自然","しぜん","自然","N4","名詞","し"],
  ["安全","あんぜん","安全","N4","な形容詞","あ"],
  ["危険","きけん","危險","N4","な形容詞","き"],
  ["簡単","かんたん","簡單","N4","な形容詞","か"],
  ["複雑","ふくざつ","複雜","N4","な形容詞","ふ"],
  ["無理","むり","勉強、無理","N4","な形容詞","む"],
  ["十分","じゅうぶん","充分","N4","な形容詞","じ"],
  ["不便","ふべん","不方便","N4","な形容詞","ふ"],
  ["丁寧","ていねい","有禮貌、仔細","N4","な形容詞","て"],
  ["熱心","ねっしん","熱心","N4","な形容詞","ね"],
  ["一生懸命","いっしょうけんめい","拼命、努力","N4","副詞","い"],
  ["特に","とくに","特別是","N4","副詞","と"],
  ["例えば","たとえば","例如","N4","副詞","た"],
  ["実は","じつは","其實","N4","副詞","じ"],
  ["たぶん","たぶん","大概","N4","副詞","た"],
  ["きっと","きっと","一定","N4","副詞","き"],
  ["ぜひ","ぜひ","務必","N4","副詞","ぜ"],
  ["なるべく","なるべく","盡量","N4","副詞","な"],
  ["できるだけ","できるだけ","盡可能","N4","副詞","で"],
  ["かなり","かなり","相當","N4","副詞","か"],
  ["ほとんど","ほとんど","幾乎","N4","副詞","ほ"],
  ["すっかり","すっかり","完全","N4","副詞","す"]
].map((x, i) => ({
  id: "s" + i,
  kanji: x[0],
  kana: x[1],
  meaning: x[2],
  level: x[3],
  type: x[4],
  initial: x[5],
  status: "new"
}));

function cloneSample() {
  return sample.map(w => ({ ...w }));
}

let words = load();
let activeFolder = null, quizDeck = [], quizIndex = 0, currentWord = null, editingId = null;
let quizTemplateHTML = "";
// Folder assignment is structural: status changes never require rebuilding it.
let folderById = new Map();
let folderWordMap = new Map();
let folderIndexVersion = 0;
let quizFolderRenderedVersion = -1;
let saveCount = 0;

function rebuildFolderIndex() {
  const counts = new Map();
  folderById = new Map();
  folderWordMap = new Map();
  for (const w of words) {
    const n = counts.get(w.type) || 0;
    const key = `${w.type}_${Math.floor(n / FOLDER_LIMIT) + 1}`;
    counts.set(w.type, n + 1);
    folderById.set(w.id, key);
    if (!folderWordMap.has(key)) folderWordMap.set(key, []);
    folderWordMap.get(key).push(w);
  }
  folderIndexVersion++;
}

function load() {
  try {
    // Prefer the original stable key. If it is missing or empty, recover from
    // the automatic snapshot created by newer releases.
    const raw = localStorage.getItem(STORE) || localStorage.getItem(BACKUP_STORE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.length) return [];
    return parsed.map((w, i) => ({
      id: w.id || ("l" + i),
      kanji: String(w.kanji || ""),
      kana: String(w.kana || ""),
      meaning: String(w.meaning || ""),
      level: w.level === "N4" ? "N4" : "N5",
      type: VALID_TYPES.includes(w.type) ? w.type : "其他",
      initial: String(w.initial || w.kana || "").slice(0, 1),
      status: ["new", "learning", "known"].includes(w.status) ? w.status : "new"
    })).filter(w => w.kanji && w.kana && w.meaning && w.initial);
  } catch {
    return [];
  }
}

function save({ renderUI = true, backup = false } = {}) {
  try {
    // One synchronous serialization/write per change. Keep a periodic recovery
    // snapshot instead of duplicating the full write after every quiz answer.
    const serialized = JSON.stringify(words);
    localStorage.setItem(STORE, serialized);
    saveCount++;
    if (backup || saveCount % 10 === 0) localStorage.setItem(BACKUP_STORE, serialized);
  } catch {
    toast("儲存空間已滿，請匯出備份");
  }
  if (renderUI) render();
}

// First launch: load the bundled N4/N5 vocabulary. On later releases, merge
// missing bundled words into the existing collection without overwriting the
// user's edits, status, or imported words.
function vocabularyKey(w) {
  return `${w.level}|${String(w.kanji || "").trim()}|${String(w.kana || "").trim()}`;
}

async function seedDefaultVocabulary() {
  try {
    const response = await fetch("./jlpt-n5n4-full.json", { cache: "no-store" });
    if (!response.ok) throw new Error("vocabulary file unavailable");
    const defaults = await response.json();
    if (!Array.isArray(defaults)) throw new Error("invalid vocabulary file");

    const existing = new Set(words.map(vocabularyKey));
    const ids = new Set(words.map(w => w.id));
    let added = 0;
    defaults.forEach((source, i) => {
      const w = {
        id: `default_${i}`,
        kanji: String(source.kanji || "").trim(),
        kana: String(source.kana || "").trim(),
        meaning: String(source.meaning || "").trim(),
        level: source.level === "N4" ? "N4" : "N5",
        type: VALID_TYPES.includes(source.type) ? source.type : "其他",
        initial: String(source.initial || source.kana || "").slice(0, 1),
        status: "new"
      };
      const key = vocabularyKey(w);
      if (!w.kanji || !w.kana || !w.meaning || !w.initial || existing.has(key)) return;
      while (ids.has(w.id)) w.id += "_";
      words.push(w);
      existing.add(key);
      ids.add(w.id);
      added++;
    });
    if (added) {
      rebuildFolderIndex();
      save({ backup: true });
      console.info(`已補入 ${added} 個預設 N4/N5 單字`);
    }
  } catch (error) {
    console.warn("無法載入預設 N4/N5 單字資料：", error);
    toast("預設單字資料載入失敗，請確認 jlpt-n5n4-full.json 已上傳");
  }
}

function folderKey(w) {
  return folderById.get(w.id) || `${w.type}_1`;
}

function baseFolders() {
  return [...folderWordMap.entries()].map(([key, list]) => [key, list.length]).sort((a, b) => {
    const [ta, na] = a[0].match(/^(.*)_(\d+)$/).slice(1);
    const [tb, nb] = b[0].match(/^(.*)_(\d+)$/).slice(1);
    return VALID_TYPES.indexOf(ta) - VALID_TYPES.indexOf(tb) || Number(na) - Number(nb);
  });
}

function getFolderWords(key) {
  return key === LEARNING_FOLDER_KEY
    ? words.filter(w => w.status === "learning")
    : (folderWordMap.get(key) || []);
}

function folders() {
  const result = baseFolders();
  const learningCount = words.reduce((n, w) => n + (w.status === "learning" ? 1 : 0), 0);
  // Keep the mixed learning folder pinned at the top of the folder list.
  if (learningCount) result.unshift([LEARNING_FOLDER_KEY, learningCount]);
  return result;
}

let toastTimer = null;
function toast(s) {
  const t = document.querySelector("#toast");
  t.textContent = s;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

function updateOnlineBadge() {
  const el = document.querySelector("#offlineStatus");
  if (!el) return;
  if (navigator.onLine) {
    el.textContent = "離線可用・已連線";
    el.classList.remove("is-offline");
  } else {
    el.textContent = "離線模式";
    el.classList.add("is-offline");
  }
}

window.addEventListener("online", updateOnlineBadge);
window.addEventListener("offline", updateOnlineBadge);

function render() {
  const levelVal = document.querySelector("#levelFilter").value;
  const typeVal = document.querySelector("#typeFilter").value;
  const q = document.querySelector("#searchInput").value.trim().toLowerCase();
  const filtered = [];
  const statusCounts = { new: 0, learning: 0, known: 0 };
  for (const w of words) {
    statusCounts[w.status] = (statusCounts[w.status] || 0) + 1;
    if ((levelVal === "all" || w.level === levelVal) &&
        (typeVal === "all" || w.type === typeVal) &&
        (!q || `${w.kanji} ${w.kana} ${w.meaning} ${w.initial}`.toLowerCase().includes(q))) {
      filtered.push(w);
    }
  }

  document.querySelector("#totalCount").textContent = words.length;
  document.querySelector("#learnedCount").textContent = statusCounts.known;
  document.querySelector("#learningCount").textContent = words.length - statusCounts.known;

  const fs = folders().filter(([key]) => key === LEARNING_FOLDER_KEY || typeVal === "all" || key.replace(/_\d+$/, "") === typeVal);
  if (activeFolder && !getFolderWords(activeFolder).length) activeFolder = null;

  const folderList = document.querySelector("#folderList");
  const folderView = document.querySelector("#folderView");
  folderList.hidden = Boolean(activeFolder);
  folderView.hidden = !activeFolder;

  if (!activeFolder) {
    folderList.innerHTML = fs.map(([key]) => {
      const list = getFolderWords(key);
      let knownCount = 0;
      for (const w of list) if (w.status === "known") knownCount++;
      const percent = list.length ? (knownCount / list.length) * 100 : 0;
      const mastered = list.length > 0 && knownCount === list.length;
      return `<button type="button" class="folder${mastered ? " mastered" : ""}" data-folder="${esc(key)}">
        <strong>${esc(key)}</strong>
        <span>${key === LEARNING_FOLDER_KEY ? `${list.length} 個學習中單字・不限數量` : `${list.length}/${FOLDER_LIMIT} 個單字`}</span>
        <div class="folder-progress" aria-label="已掌握 ${knownCount} / ${list.length} 個單字"><i style="width:${percent}%"></i></div>
      </button>`;
    }).join("") || '<p class="muted">目前沒有符合條件的資料夾。</p>';
    document.querySelector("#wordList").innerHTML = "";
  } else {
    const statusOrder = { learning: 0, new: 1, known: 2 };
    const allFolderWords = getFolderWords(activeFolder);
    let knownCount = 0;
    for (const w of allFolderWords) if (w.status === "known") knownCount++;
    const folderWords = filtered.filter(w => activeFolder === LEARNING_FOLDER_KEY ? w.status === "learning" : folderKey(w) === activeFolder);
    folderWords.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
    document.querySelector("#folderViewTitle").textContent = activeFolder;
    document.querySelector("#folderViewCount").innerHTML =
      `已掌握：${knownCount} 個<br>還在學習：${allFolderWords.length - knownCount} 個`;
    document.querySelector("#wordList").innerHTML = folderWords.map(w => wordHTML(w, true)).join("") ||
      '<p class="muted">此資料夾沒有符合目前搜尋條件的單字。</p>';
  }

  renderProgress(statusCounts);
  refreshQuizFolder();
}

// Delegate events once; rendering no longer attaches handlers to every row.
document.querySelector("#folderList").addEventListener("click", e => {
  const button = e.target.closest("[data-folder]");
  if (!button) return;
  activeFolder = button.dataset.folder;
  render();
});
document.querySelector("#wordList").addEventListener("click", e => {
  const statusButton = e.target.closest("[data-status]");
  const editButton = e.target.closest("[data-edit]");
  const speakButton = e.target.closest("[data-speak]");
  if (statusButton) {
    const w = words.find(x => x.id === statusButton.dataset.status);
    if (w) { w.status = w.status === "known" ? "new" : "known"; save(); }
  } else if (editButton) {
    const w = words.find(x => x.id === editButton.dataset.edit);
    if (w) openWordDialog(w);
  } else if (speakButton) {
    const w = words.find(x => x.id === speakButton.dataset.speak);
    if (w) speakJapanese(w.kana || w.kanji);
  }
});

function wordHTML(w, readOnly = false) {
  const actions = readOnly
    ? `<span class="status-chip ${w.status}">${statusText(w.status)}</span>`
    : `<div class="word-actions"><div style="display:grid;gap:6px;justify-items:end"><span class="status-chip ${w.status}">${statusText(w.status)}</span><button type="button" class="text-btn" data-status="${esc(w.id)}">${w.status === "known" ? "取消學會" : "標記學會"}</button></div><button type="button" class="icon-btn" data-edit="${esc(w.id)}" aria-label="編輯" title="編輯">✎</button></div>`;
  return `<div class="word-row"><div class="word-main"><strong>${esc(w.kanji)}</strong><span class="kana">${esc(w.kana)}</span><div class="meaning">${esc(w.meaning)}</div><div class="word-meta">${esc(w.level)}・${esc(w.type)}・${esc(w.initial)} 開頭</div></div><button type="button" class="word-speak" data-speak="${esc(w.id)}" aria-label="播放${esc(w.kanji)}的日語發音" title="播放日語發音">🔊</button>${actions}</div>`;
}

function statusText(s) {
  return s === "known" ? "已學會" : s === "learning" ? "學習中" : "未學習";
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function renderProgress(statusCounts = null) {
  const countsByStatus = statusCounts || words.reduce((acc, w) => {
    acc[w.status] = (acc[w.status] || 0) + 1;
    return acc;
  }, { new: 0, learning: 0, known: 0 });
  const counts = ["new", "learning", "known"].map(s => ({ s, n: countsByStatus[s] || 0 }));
  document.querySelector("#progressBars").innerHTML = counts.map(x =>
    x.s === "learning"
      ? `<button type="button" class="progress-item progress-drilldown" data-progress-status="learning" aria-label="查看學習中的單字"><div class="progress-label"><span>${statusText(x.s)}　›</span><strong>${x.n} / ${words.length}</strong></div><div class="bar"><i style="width:${words.length ? (x.n / words.length) * 100 : 0}%"></i></div></button>`
      : `<div class="progress-item"><div class="progress-label"><span>${statusText(x.s)}</span><strong>${x.n} / ${words.length}</strong></div><div class="bar"><i style="width:${words.length ? (x.n / words.length) * 100 : 0}%"></i></div></div>`
  ).join("");
}

let learningExplorerFolder = null;
function openLearningExplorer() {
  learningExplorerFolder = null;
  document.querySelector("#progressBars").hidden = true;
  document.querySelector("#learningFolderExplorer").hidden = false;
  document.querySelector("#learningFolderList").hidden = false;
  document.querySelector("#learningWordView").hidden = true;
  const entries = baseFolders().map(([key]) => {
    const list = (folderWordMap.get(key) || []).filter(w => w.status === "learning");
    return { key, list };
  }).filter(x => x.list.length);
  document.querySelector("#learningExplorerTitle").textContent = "學習中";
  document.querySelector("#learningExplorerCount").textContent = `共 ${entries.reduce((n, x) => n + x.list.length, 0)} 個單字，分布於 ${entries.length} 個資料夾`;
  document.querySelector("#learningFolderList").innerHTML = entries.map(x =>
    `<button type="button" class="folder" data-learning-folder="${esc(x.key)}"><strong>${esc(x.key)}</strong><span>學習中：${x.list.length} 個</span><div class="folder-progress"><i style="width:${x.list.length / (folderWordMap.get(x.key) || []).length * 100}%"></i></div></button>`
  ).join("") || '<p class="muted">目前沒有學習中的單字。</p>';
}
function closeLearningExplorer() {
  document.querySelector("#learningFolderExplorer").hidden = true;
  document.querySelector("#progressBars").hidden = false;
  learningExplorerFolder = null;
}
document.querySelector("#progressBars").addEventListener("click", e => {
  if (e.target.closest('[data-progress-status="learning"]')) openLearningExplorer();
});
document.querySelector("#learningFolderList").addEventListener("click", e => {
  const button = e.target.closest("[data-learning-folder]");
  if (!button) return;
  learningExplorerFolder = button.dataset.learningFolder;
  const list = (folderWordMap.get(learningExplorerFolder) || []).filter(w => w.status === "learning");
  document.querySelector("#learningFolderList").hidden = true;
  document.querySelector("#learningWordView").hidden = false;
  document.querySelector("#learningWordTitle").textContent = learningExplorerFolder;
  document.querySelector("#learningWordCount").textContent = `學習中：${list.length} 個單字`;
  document.querySelector("#learningWordList").innerHTML = list.map(w => wordHTML(w, true)).join("");
});
document.querySelector("#backToProgressFolders").onclick = closeLearningExplorer;
document.querySelector("#backToLearningFolders").onclick = () => {
  document.querySelector("#learningWordView").hidden = true;
  document.querySelector("#learningFolderList").hidden = false;
};
document.querySelector("#learningWordList").addEventListener("click", e => {
  const button = e.target.closest("[data-speak]");
  if (!button) return;
  const w = words.find(x => x.id === button.dataset.speak);
  if (w) speakJapanese(w.kana || w.kanji);
});

function refreshQuizFolder() {
  const wrap = document.querySelector("#quizFolderChoices");
  const selected = new Set([...wrap.querySelectorAll("input:checked")].map(x => x.value));
  wrap.innerHTML = folders().map(([k, n]) =>
    `<label class="folder-choice"><input type="checkbox" value="${esc(k)}" ${selected.has(k) ? "checked" : ""}><span><strong>${esc(k)}</strong><small>${k === LEARNING_FOLDER_KEY ? `${n} 個學習中單字・不限數量` : `${n} / ${FOLDER_LIMIT} 個單字`}</small></span></label>`
  ).join("") || '<p class="muted">目前沒有可用資料夾。</p>';
  updateFolderSelectionCount();
  quizFolderRenderedVersion = folderIndexVersion;
}

function updateFolderSelectionCount() {
  const checked = [...document.querySelectorAll("#quizFolderChoices input:checked")];
  const limit = Number(val("quizFolderCount") || 1);
  document.querySelector("#quizFolderSelectionCount").textContent = `已選擇 ${checked.length} / ${limit} 個資料夾`;
  document.querySelectorAll("#quizFolderChoices input").forEach(input => {
    input.disabled = !input.checked && checked.length >= limit;
  });
}

document.querySelectorAll(".tab").forEach(b => {
  b.onclick = () => {
    document.querySelectorAll(".tab,.panel").forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    document.querySelector("#" + b.dataset.tab).classList.add("active");
    // Refresh the statistics/progress only when the user returns to those views.
    if (b.dataset.tab === "home" || b.dataset.tab === "progress") render();
  };
});

["levelFilter", "typeFilter", "searchInput"].forEach(id => {
  document.querySelector("#" + id).addEventListener("input", () => {
    activeFolder = null;
    render();
  });
});

document.querySelector("#addWordBtn").onclick = () => openWordDialog();
document.querySelector("#backToFolders").onclick = () => {
  activeFolder = null;
  render();
};
document.querySelector("#closeWordDialog").onclick = () => document.querySelector("#wordDialog").close();

document.querySelector("#wordKana").addEventListener("input", e => {
  const initEl = document.querySelector("#wordInitial");
  if (!editingId && !initEl.value.trim() && e.target.value.trim()) {
    initEl.value = e.target.value.trim().slice(0, 1);
  }
});

function openWordDialog(w = null) {
  editingId = w?.id || null;
  document.querySelector("#dialogTitle").textContent = w ? "編輯單字" : "新增單字";
  ["Kanji", "Kana", "Meaning", "Level", "Type", "Initial"].forEach(k => {
    const el = document.querySelector("#word" + k);
    el.value = w
      ? ({ Kanji: w.kanji, Kana: w.kana, Meaning: w.meaning, Level: w.level, Type: w.type, Initial: w.initial }[k])
      : ({ Level: "N5", Type: "名詞" }[k] || "");
  });
  document.querySelector("#wordDialog").showModal();
}

document.querySelector("#wordForm").onsubmit = e => {
  e.preventDefault();
  const kanji = val("wordKanji");
  const kana = val("wordKana");
  const meaning = val("wordMeaning");
  const initial = (val("wordInitial") || kana.slice(0, 1)).slice(0, 1);
  if (!kanji || !kana || !meaning || !initial) {
    toast("請填寫完整單字資訊");
    return;
  }
  const w = {
    id: editingId || ("w" + Date.now()),
    kanji,
    kana,
    meaning,
    level: val("wordLevel") === "N4" ? "N4" : "N5",
    type: VALID_TYPES.includes(val("wordType")) ? val("wordType") : "其他",
    initial,
    status: "new"
  };
  // Folders are generated automatically in groups of 30 per part of speech.
  // Adding a word therefore rolls over to the next numbered folder as needed.
  if (editingId) {
    const oldIdx = words.findIndex(x => x.id === editingId);
    if (oldIdx !== -1) {
      w.status = words[oldIdx].status;
      words[oldIdx] = w;
    }
  } else {
    words.push(w);
  }
  document.querySelector("#wordDialog").close();
  rebuildFolderIndex();
  save();
  toast("單字已儲存");
};

function val(id) {
  return document.querySelector("#" + id).value.trim();
}

function renderWeightInputs() {
  document.querySelector("#weightNew").value = quizWeights.new;
  document.querySelector("#weightLearning").value = quizWeights.learning;
  document.querySelector("#weightKnown").value = quizWeights.known;
}
function saveWeightInputs() {
  const next = {
    new: Number(document.querySelector("#weightNew").value),
    learning: Number(document.querySelector("#weightLearning").value),
    known: Number(document.querySelector("#weightKnown").value)
  };
  if (Object.values(next).some(v => !Number.isInteger(v) || v < 0 || v > 10000) || Object.values(next).every(v => v === 0)) {
    toast("權重請輸入 0～10000 的整數，且不可全部為 0");
    renderWeightInputs();
    return false;
  }
  quizWeights = next;
  localStorage.setItem(WEIGHT_STORE, JSON.stringify(quizWeights));
  return true;
}
document.querySelector("#settingsBtn").onclick = () => { renderWeightInputs(); document.querySelector("#settingsDialog").showModal(); };
document.querySelector("#closeSettingsDialog").onclick = () => { if (saveWeightInputs()) document.querySelector("#settingsDialog").close(); };
document.querySelector("#doneSettingsDialog").onclick = () => { if (saveWeightInputs()) document.querySelector("#settingsDialog").close(); };
document.querySelector("#settingsForm").addEventListener("submit", e => {
  e.preventDefault();
  if (saveWeightInputs()) document.querySelector("#settingsDialog").close();
});

document.querySelector("#quizFolderCount").onchange = () => {
  document.querySelectorAll("#quizFolderChoices input").forEach(input => input.checked = false);
  updateFolderSelectionCount();
};
document.querySelector("#quizFolderChoices").addEventListener("change", updateFolderSelectionCount);

function renderSelectWords() {
  document.querySelector("#selectWords").innerHTML = words.map(w =>
    `<label><input type="checkbox" value="${esc(w.id)}"><span>${esc(w.kanji)}（${esc(w.kana)}）— ${esc(w.meaning)}</span></label>`
  ).join("");
}

function weightedPick(pool) {
  const weight = w => quizWeights[w.status] ?? quizWeights.new;
  const eligible = pool.filter(w => weight(w) > 0);
  if (!eligible.length) return pool[Math.floor(Math.random() * pool.length)];
  const total = eligible.reduce((s, w) => s + weight(w), 0);
  let r = Math.random() * total;
  for (const w of eligible) {
    r -= weight(w);
    if (r <= 0) return w;
  }
  return eligible[eligible.length - 1];
}

function makeDeck(pool) {
  let rest = [...pool], deck = [];
  while (rest.length) {
    const w = weightedPick(rest);
    deck.push(w);
    rest = rest.filter(x => x.id !== w.id);
  }
  return deck;
}

function bindQuizEvents() {
  document.querySelector("#revealAnswer").onclick = () => {
    document.querySelector("#answer").hidden = false;
    document.querySelector("#markActions").hidden = false;
    document.querySelector("#revealAnswer").hidden = true;
  };
  document.querySelector("#speakBtn").onclick = () => {
    if (!currentWord) return;
    speakJapanese(currentWord.kana || currentWord.kanji);
  };
  document.querySelector("#markUnknown").onclick = () => mark("learning");
  document.querySelector("#markLearning").onclick = () => mark("learning");
  document.querySelector("#markKnown").onclick = () => mark("known");
  document.querySelector("#nextQuiz").onclick = () => {
    quizIndex++;
    showQuiz();
  };
}

function speakJapanese(text) {
  if (!text) return;
  // Uses the device/browser system speech engine. On iPhone/iPad this is
  // Apple's built-in speech voice (when a Japanese voice is installed).
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    toast("此瀏覽器不支援系統語音，請改用 Safari 或其他支援語音的瀏覽器");
    return;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(String(text));
    utterance.lang = "ja-JP";
    utterance.rate = 0.92;
    utterance.pitch = 1;

    // Voice lists may load asynchronously, especially on iOS. If a Japanese
    // voice is available, explicitly select it; otherwise let the OS choose
    // from the ja-JP language hint rather than opening Google Translate.
    const voices = synth.getVoices();
    const japaneseVoices = voices.filter(v => /^ja(-|_)/i.test(v.lang || ""));
    const preferred = japaneseVoices.find(v => /premium|enhanced/i.test(v.name))
      || japaneseVoices.find(v => v.lang.toLowerCase() === "ja-jp")
      || japaneseVoices[0];
    if (preferred) utterance.voice = preferred;
    synth.speak(utterance);
  } catch (err) {
    toast("無法播放語音，請確認裝置已啟用日語語音");
  }
}

document.querySelector("#startQuiz").onclick = () => {
  const quizArea = document.querySelector("#quizArea");
  if (!quizTemplateHTML) quizTemplateHTML = quizArea.innerHTML;
  else quizArea.innerHTML = quizTemplateHTML;
  bindQuizEvents();

  const selectedFolders = [...document.querySelectorAll("#quizFolderChoices input:checked")].map(x => x.value);
  const folderLimit = Number(val("quizFolderCount"));
  const requestedCount = Number(val("quizWordCount"));
  if (selectedFolders.length !== folderLimit) {
    toast(`請選擇 ${folderLimit} 個資料夾`);
    return;
  }
  const pool = words.filter(w => selectedFolders.includes(folderKey(w)) || (selectedFolders.includes(LEARNING_FOLDER_KEY) && w.status === "learning"));
  const eligiblePool = pool.filter(w => (quizWeights[w.status] ?? quizWeights.new) > 0);
  if (eligiblePool.length < requestedCount) {
    toast(`依目前權重可抽選的單字只有 ${eligiblePool.length} 個，請調整權重或減少題數`);
    return;
  }
  quizDeck = makeDeck(eligiblePool).slice(0, requestedCount);
  quizIndex = 0;
  document.querySelector("#quizSetup").hidden = true;
  document.querySelector("#quizSession").hidden = false;
  document.body.classList.add("quiz-session-active");
  showQuiz();
};

function leaveQuizSession() {
  window.speechSynthesis?.cancel?.();
  document.body.classList.remove("quiz-session-active");
  document.querySelector("#quizSession").hidden = true;
  document.querySelector("#quizSetup").hidden = false;
}
document.querySelector("#leaveQuiz").onclick = leaveQuizSession;

function showQuiz() {
  const quizArea = document.querySelector("#quizArea");
  if (quizIndex >= quizDeck.length) {
    quizArea.innerHTML = `<h2>本輪完成！</h2><p class="muted">已完成 ${quizDeck.length} 個單字。</p><button type="button" class="primary full" id="restartQuizBtn">再抽一輪</button><button type="button" class="secondary full" id="backToQuizSetupBtn">返回抽背設定</button>`;
    document.querySelector("#restartQuizBtn").onclick = () => {
      quizDeck = makeDeck(quizDeck);
      quizIndex = 0;
      quizArea.innerHTML = quizTemplateHTML;
      bindQuizEvents();
      showQuiz();
    };
    document.querySelector("#backToQuizSetupBtn").onclick = leaveQuizSession;
    return;
  }
  currentWord = quizDeck[quizIndex];
  const dir = val("quizDirection") === "random" ? (Math.random() < 0.5 ? "ja" : "zh") : val("quizDirection");
  currentWord._dir = dir;
  document.querySelector("#quizCounter").textContent = `第 ${quizIndex + 1} / ${quizDeck.length} 題`;
  document.querySelector("#quizFolderLabel").textContent = folderKey(currentWord);
  document.querySelector("#promptLabel").textContent = dir === "ja" ? "請說出中文意思" : "請說出日文（漢字／平假名）";
  document.querySelector("#prompt").textContent = dir === "ja" ? currentWord.kanji : currentWord.meaning;
  document.querySelector("#answer").hidden = true;
  document.querySelector("#answer").textContent = dir === "ja"
    ? `${currentWord.kana}｜${currentWord.meaning}`
    : `${currentWord.kanji}｜${currentWord.kana}`;
  document.querySelector("#markActions").hidden = true;
  document.querySelector("#revealAnswer").hidden = false;
}

function mark(status) {
  currentWord.status = status;
  quizFolderRenderedVersion = -1;
  save({ renderUI: false });
  quizIndex++;
  showQuiz();
}

bindQuizEvents();

document.querySelector("#exportBtn").onclick = () => {
  const blob = new Blob([JSON.stringify(words, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "jlpt-vocabulary.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

document.querySelector("#importInput").onchange = async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data)) throw new Error("array");
    const cleaned = data.map((w, i) => ({
      id: w.id || ("i" + Date.now() + "_" + i),
      kanji: String(w.kanji || "").trim(),
      kana: String(w.kana || "").trim(),
      meaning: String(w.meaning || "").trim(),
      level: w.level === "N4" ? "N4" : "N5",
      type: VALID_TYPES.includes(w.type) ? w.type : "其他",
      initial: String(w.initial || w.kana || "").trim().slice(0, 1),
      status: ["new", "learning", "known"].includes(w.status) ? w.status : "new"
    }));
    if (!cleaned.length || cleaned.some(w => !w.kanji || !w.kana || !w.meaning || !w.initial)) {
      throw new Error("fields");
    }

    let added = 0, skipped = 0;
    const exist = new Set(words.map(w => w.kanji + "|" + w.kana));
    const folderCount = {};
    words.forEach(w => {
      const k = folderKey(w);
      folderCount[k] = (folderCount[k] || 0) + 1;
    });

    for (const w of cleaned) {
      const key = w.kanji + "|" + w.kana;
      if (exist.has(key)) {
        skipped++;
        continue;
      }
      const fk = folderKey(w);
      if ((folderCount[fk] || 0) >= FOLDER_LIMIT) {
        skipped++;
        continue;
      }
      w.id = "i" + Date.now() + "_" + added;
      words.push(w);
      exist.add(key);
      folderCount[fk] = (folderCount[fk] || 0) + 1;
      added++;
    }
    if (added) rebuildFolderIndex();
    save();
    toast(added
      ? `已新增 ${added} 個單字${skipped ? `（略過 ${skipped} 個重複或已滿）` : ""}`
      : `沒有新增任何單字（皆為重複或資料夾已達 ${FOLDER_LIMIT} 個上限）`);
  } catch (err) {
    toast(err.message === "fields" ? "JSON 格式不正確或欄位不完整" : "JSON 格式不正確");
  }
  e.target.value = "";
};

document.querySelector("#resetBtn").onclick = async () => {
  if (confirm("確定要重設所有單字與學習狀態？將重新載入完整 N4、N5 預設單字。此操作無法復原，建議先匯出備份。")) {
    words = [];
    activeFolder = null;
    rebuildFolderIndex();
    save({ backup: true });
    await seedDefaultVocabulary();
    toast("已重新載入完整 N4、N5 預設單字");
  }
};

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

rebuildFolderIndex();
updateOnlineBadge();
render();
seedDefaultVocabulary();
