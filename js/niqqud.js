// Niqqud breakdown of a pointed word: what every vowel sign, dagesh and dot
// means, sheva na/nach, qamats gadol/qatan, syllables and stress.
// Classification follows the school rules (כללי הניקוד); where the text alone
// cannot decide (קמץ קטן, some shevas) the result is marked as a guess.

(function () {
  const C = {
    SHEVA: "ְ", HATAF_SEGOL: "ֱ", HATAF_PATAH: "ֲ", HATAF_QAMATS: "ֳ",
    HIRIQ: "ִ", TSERE: "ֵ", SEGOL: "ֶ", PATAH: "ַ", QAMATS: "ָ",
    HOLAM: "ֹ", HOLAM_VAV: "ֺ", QUBUTS: "ֻ", DAGESH: "ּ", METEG: "ֽ",
    RAFE: "ֿ", SHIN: "ׁ", SIN: "ׂ", UPPER: "ׄ", LOWER: "ׅ", QAMATS_Q: "ׇ",
  };
  const VOWEL_KEY = {
    [C.SHEVA]: "sheva", [C.HATAF_SEGOL]: "hatafSegol", [C.HATAF_PATAH]: "hatafPatah", [C.HATAF_QAMATS]: "hatafQamats",
    [C.HIRIQ]: "hiriq", [C.TSERE]: "tsere", [C.SEGOL]: "segol", [C.PATAH]: "patah", [C.QAMATS]: "qamats",
    [C.HOLAM]: "holam", [C.HOLAM_VAV]: "holam", [C.QUBUTS]: "qubuts", [C.QAMATS_Q]: "qamatsQ",
  };
  const VOWELS = {
    patah: ["פתח", "תנועה קטנה, נהגית a."],
    qamats: ["קמץ גדול", "תנועה גדולה, נהגית a."],
    qamatsQ: ["קמץ קטן", "תנועה קטנה, נהגית o. נראה כמו קמץ גדול, ובא בהברה סגורה שאינה מוטעמת."],
    tsere: ["צירה חסר", "תנועה גדולה, נהגית e."],
    tsereMale: ["צירה מלא", "תנועה גדולה, נהגית e, ואחריה י' שאינה נהגית (אם קריאה)."],
    segol: ["סגול", "תנועה קטנה, נהגית e."],
    hiriq: ["חיריק חסר", "תנועה קטנה, נהגית i, בלי י' אחריה."],
    hiriqMale: ["חיריק מלא", "תנועה גדולה, נהגית i, ואחריה י' שאינה נהגית (אם קריאה)."],
    holam: ["חולם חסר", "תנועה גדולה, נהגית o, בלי ו'."],
    holamMale: ["חולם מלא", "תנועה גדולה, נהגית o; הנקודה על ו' שאינה נהגית כעיצור (אם קריאה)."],
    qubuts: ["קובוץ", "תנועה קטנה, נהגית u."],
    shuruk: ["שורוק", "תנועה גדולה, נהגית u: ו' עם נקודה באמצעה, שאינה נהגית כעיצור (אם קריאה)."],
    hatafPatah: ["חטף פתח", "תנועה חטופה (a קצרה מאוד). בא בעיקר תחת האותיות הגרוניות א, ה, ח, ע, במקום שבו אות רגילה מקבלת שווא נע."],
    hatafSegol: ["חטף סגול", "תנועה חטופה (e קצרה מאוד). בא בעיקר תחת האותיות הגרוניות, ובייחוד תחת א'."],
    hatafQamats: ["חטף קמץ", "תנועה חטופה (o קצרה מאוד). בא בעיקר תחת גרוניות, לעתים גם תחת אותיות אחרות."],
  };
  const LONG = new Set(["qamats", "tsere", "tsereMale", "holam", "holamMale", "hiriqMale", "shuruk"]);
  const HATAF = new Set(["hatafPatah", "hatafSegol", "hatafQamats"]);
  const BGDKFT = "בגדכךפףת";
  const GUTTURAL = "אהחע";
  const RAFE_SOUND = { "ב": "v", "כ": "kh", "ך": "kh", "פ": "f", "ף": "f" };
  const HARD_SOUND = { "ב": "b", "כ": "k", "ך": "k", "פ": "p", "ף": "p" };
  const FINAL = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
  const LETTER_NAME = {
    "א": "אל\"ף", "ב": "בי\"ת", "ג": "גימ\"ל", "ד": "דל\"ת", "ה": "ה\"א", "ו": "וי\"ו", "ז": "זי\"ן", "ח": "חי\"ת",
    "ט": "טי\"ת", "י": "יו\"ד", "כ": "כ\"ף", "ך": "כ\"ף סופית", "ל": "למ\"ד", "מ": "מ\"ם", "ם": "מ\"ם סופית",
    "נ": "נו\"ן", "ן": "נו\"ן סופית", "ס": "סמ\"ך", "ע": "עי\"ן", "פ": "פ\"א", "ף": "פ\"א סופית", "צ": "צד\"י",
    "ץ": "צד\"י סופית", "ק": "קו\"ף", "ר": "רי\"ש", "ש": "שי\"ן", "ת": "ת\"ו",
  };
  // Accents that sit on the first or last letter whatever the stress is.
  const POSTPOSITIVE = new Set(["֒", "֙", "֩", "֮"]);
  const PREPOSITIVE = new Set(["֠", "֚", "֭"]);
  const isLetter = (ch) => ch >= "א" && ch <= "ת";
  const isAccent = (ch) => ch >= "֑" && ch <= "֯";
  const base = (l) => FINAL[l] || l;

  function parse(text) {
    const clusters = [];
    let seg = 0;
    for (const ch of text.normalize("NFC")) {
      if (ch === "/") { seg++; continue; }
      if (isLetter(ch)) {
        clusters.push({ ch, seg, raw: ch, vowels: [], dagesh: false, meteg: false, dot: null, accents: [], extra: [] });
        continue;
      }
      const c = clusters[clusters.length - 1];
      if (!c) continue;
      c.raw += ch;
      if (VOWEL_KEY[ch]) c.vowels.push(VOWEL_KEY[ch]);
      else if (ch === C.DAGESH) c.dagesh = true;
      else if (ch === C.METEG) c.meteg = true;
      else if (ch === C.SHIN) c.dot = "shin";
      else if (ch === C.SIN) c.dot = "sin";
      else if (ch === C.UPPER || ch === C.LOWER) c.extra.push(ch);
      else if (isAccent(ch)) c.accents.push(ch);
    }
    return clusters;
  }

  // Index of the cluster that carries the main stress, or -1; `guess` when only
  // pre/postpositive accents were found and the last syllable is assumed.
  function findStress(cl, verseEnd) {
    const pashta = [];
    for (let i = 0; i < cl.length; i++) {
      for (const a of cl[i].accents) {
        if (a === "֙") pashta.push(i);
        else if (!POSTPOSITIVE.has(a) && !PREPOSITIVE.has(a)) return { at: i, guess: false };
      }
    }
    if (pashta.length) return { at: pashta[0], guess: false };
    if (cl.some((c) => c.accents.length)) return { at: -2, guess: true }; // last syllable
    if (verseEnd) {
      // The last word of a verse carries silluq, written like a meteg.
      for (let i = cl.length - 1; i >= 0; i--) if (cl[i].meteg) { cl[i].silluq = true; return { at: i, guess: false }; }
    }
    return { at: -1, guess: false };
  }

  function analyze(text, opts = {}) {
    const cl = parse(text);
    if (!cl.length || !cl.some((c) => c.vowels.length || c.dagesh)) return null;
    const segCodes = opts.codes || [];
    const n = cl.length;
    const notes = [];

    // 1. Vav as a vowel (shuruk / holam male), silent letters (אמות קריאה).
    for (let i = 0; i < n; i++) {
      const c = cl[i];
      c.role = "cons";
      c.v = c.vowels.includes("patah") ? "patah" : c.vowels[0] || null;
      if (c.ch === "ו") {
        const prev = cl[i - 1];
        const prevBare = !prev || (prev.role === "cons" && !prev.v);
        if (c.dagesh && !c.vowels.length && prevBare) { c.role = "vav"; c.v = "shuruk"; }
        else if (c.vowels.length === 1 && c.raw.includes(C.HOLAM) && prevBare && prev) { c.role = "vav"; c.v = "holamMale"; }
      }
    }
    for (let i = 0; i < n; i++) {
      const c = cl[i];
      if (c.role !== "cons" || c.v || c.dagesh) continue;
      const prev = cl[i - 1];
      const pv = prev ? prev.v : null;
      const last = i === n - 1;
      if (c.ch === "א" && prev) c.role = "mater";
      else if (c.ch === "ה" && last && pv) c.role = "mater";
      else if (c.ch === "י" && prev && prev.role === "cons" && (pv === "hiriq" || pv === "tsere" || pv === "segol")) c.role = "mater";
      else if (c.ch === "י" && prev && pv === "qamats" && i === n - 2 && cl[n - 1].ch === "ו" && !cl[n - 1].v) { c.role = "mater"; c.yv = true; }
    }
    // A vav vowel belongs to the consonant before it; a mater lengthens the vowel before it.
    for (let i = 0; i < n; i++) {
      const c = cl[i];
      const prev = cl[i - 1];
      if (c.role === "vav" && prev && prev.role === "cons" && !prev.v) prev.v = c.v;
      if (c.role === "mater" && c.ch === "י" && prev) {
        if (prev.v === "hiriq") prev.v = "hiriqMale";
        else if (prev.v === "tsere") prev.v = "tsereMale";
      }
    }
    const cons = cl.map((c, i) => (c.role === "cons" ? i : -1)).filter((i) => i >= 0);
    const consPos = new Map(cons.map((ci, k) => [ci, k]));
    const nextCons = (i) => { const k = consPos.get(i); return k == null || k + 1 >= cons.length ? null : cl[cons[k + 1]]; };
    const prevCons = (i) => { const k = consPos.get(i); return k == null || k === 0 ? null : cl[cons[k - 1]]; };
    const isLastCons = (i) => consPos.get(i) === cons.length - 1;

    const stress = findStress(cl, opts.verseEnd);
    const maqaf = !!opts.maqaf;

    // 2. Qamats gadol / qatan (from the raw marks only).
    for (const i of cons) {
      const c = cl[i];
      if (c.v !== "qamats") continue;
      const nx = nextCons(i);
      if (i === stress.at || c.meteg || !nx) continue;
      const nxIdx = cl.indexOf(nx);
      const suffixK = nx.v === "sheva" && cl[nxIdx + 1] && cl[nxIdx + 1].seg !== nx.seg && "כך".includes(cl[nxIdx + 1].ch);
      if (nx.v === "hatafQamats") { c.v = "qamatsQ"; c.qGuess = "לפני חטף קמץ"; }
      else if (nx.v === "sheva" && !isLastCons(nxIdx) && !nx.dagesh && base(nx.ch) !== base((nextCons(nxIdx) || {}).ch) && !suffixK) {
        c.v = "qamatsQ"; c.qGuess = "בהברה סגורה (אחריו שווא נח) ובלי מתג";
      } else if (nx.dagesh && !BGDKFT.includes(nx.ch) && stress.at >= 0 && i !== stress.at) {
        c.v = "qamatsQ"; c.qGuess = "בהברה סגורה (אחריו דגש חזק) שאינה מוטעמת";
      } else if (maqaf && isLastCons(nxIdx) && !nx.v) {
        c.v = "qamatsQ"; c.qGuess = "בהברה סגורה במילה המחוברת במקף, שאין בה טעם";
      }
      if (c.qGuess && nx.v === "sheva") nx.forceNach = true;
      if (suffixK) nx.forceNach = true;
    }

    // A prefix after which the next letter is doubled (article, vav consecutive).
    const droppedDagesh = (k) => {
      const code = (opts.codes || [])[k] || "";
      const mc = (opts.codes || []).find((x, j) => opts.roles && opts.roles[j] === "main") || "";
      return code === "Td" || code === "Rd" || (code === "C" && mc[0] === "V" && mc[2] === "w");
    };

    // 3. Dagesh and sheva, left to right.
    for (let i = 0; i < n; i++) {
      const c = cl[i];
      const pc = prevCons(i);
      const prevCl = cl[i - 1];
      if (c.dagesh && c.role === "cons") {
        const last = i === n - 1;
        if ((c.ch === "ה" && last) || (c.ch === "א" && last)) c.dg = "mappiq";
        else {
          const prevOpen = prevCl && (prevCl.role !== "cons" || (prevCl.v && prevCl.v !== "sheva") || (prevCl.v === "sheva" && prevCl.shv === "na"));
          c.dg = !prevOpen && BGDKFT.includes(c.ch) ? "kal" : "hazak";
          if (c.dg === "hazak" && !prevCl) c.dgStart = true;
        }
      }
      if (c.role === "cons" && c.v === "sheva") {
        const nx = nextCons(i);
        const nxIdx = nx ? cl.indexOf(nx) : -1;
        let shv, why;
        if (isLastCons(i)) { shv = "nach"; why = "בסוף המילה"; }
        else if (!pc && !(prevCl && prevCl.role === "vav")) { shv = "na"; why = "בתחילת המילה"; }
        else if (c.dg === "hazak") { shv = "na"; why = "באות עם דגש חזק"; }
        else if (!c.dagesh && prevCl && prevCl.seg !== c.seg && prevCl.v === "patah" && droppedDagesh(prevCl.seg)) { shv = "na"; why = "באות שהדגש החזק שלה נשמט (תחתיה שווא)"; }
        else if (pc && pc.v === "sheva" && pc.shv === "nach" && !(prevCl && prevCl.role !== "cons")) { shv = "na"; why = "השני מבין שני שוואים באמצע מילה"; }
        else if (nx && nx.v === "sheva") { shv = "nach"; why = isLastCons(nxIdx) ? "לפני שווא בסוף המילה" : "הראשון מבין שני שוואים"; }
        else if (nx && base(nx.ch) === base(c.ch)) { shv = "na"; why = "תחת הראשונה מבין שתי אותיות זהות"; }
        else if (c.forceNach) { shv = "nach"; why = "אחרי תנועה קטנה (קמץ קטן)"; }
        else if (prevCl && prevCl.role === "vav") { shv = "na"; why = "אחרי שורוק"; }
        else if (pc && LONG.has(pc.v) && !c.forceNach) { shv = "na"; why = "אחרי תנועה גדולה (" + VOWELS[pc.v][0] + ")"; }
        else { shv = "nach"; why = pc && pc.v ? "אחרי תנועה קטנה (" + (VOWELS[pc.v] || ["?"])[0] + ")" : ""; }
        c.shv = shv; c.shvWhy = why;
      }
    }

    // Furtive patah: ח / ע / הּ at the end after a vowel that is not a.
    const lastC = cl[n - 1];
    if (lastC.role === "cons" && lastC.v === "patah" && ("חע".includes(lastC.ch) || (lastC.ch === "ה" && lastC.dagesh))) {
      const p = cl[n - 2];
      const pv = p && (p.role === "cons" ? p.v : p.role === "vav" ? p.v : (cl[n - 3] || {}).v);
      if (pv && !["patah", "qamats", "hatafPatah", "sheva"].includes(pv)) lastC.furtive = true;
    }

    // 4. Morphology-based reasons for a strong dagesh.
    const segOf = (k) => segCodes[k] || "";
    const mainSeg = segCodes.length ? segCodes.findIndex((_, k) => opts.roles && opts.roles[k] === "main") : -1;
    const mainCode = mainSeg >= 0 ? segOf(mainSeg) : "";
    const stem = mainCode[0] === "V" ? mainCode[1] : null;
    const conj = mainCode[0] === "V" ? mainCode[2] : null;
    const root = (opts.root || []).map(base);
    function hazakReason(i) {
      const c = cl[i];
      const firstOfSeg = i > 0 && cl[i - 1].seg !== c.seg;
      const prevCode = firstOfSeg ? segOf(cl[i - 1].seg) : "";
      const prevText = firstOfSeg ? cl.filter((x) => x.seg === cl[i - 1].seg).map((x) => x.ch).join("") : "";
      if (firstOfSeg && (prevCode === "Td" || prevCode === "Rd")) return "בא אחרי ה' הידיעה" + (prevCode === "Rd" ? " (שנבלעה באות השימוש)" : "") + ": האות הראשונה של המילה מוכפלת.";
      if (firstOfSeg && prevCode === "C" && conj === "w") return "בא אחרי ו' ההיפוך (וַ + דגש חזק באות שאחריה).";
      if (firstOfSeg && prevCode[0] === "R" && prevText === "מ") return "בא במקום הנ' של מִן, שנטמעה באות שאחריה.";
      if (stem && c.seg === mainSeg && root.length >= 2) {
        const b = base(c.ch);
        if ("pPt".includes(stem) && b === root[1]) return "דגש בע' הפועל – סימן ההיכר של בניין " + ({ p: "פיעל", P: "פועל", t: "התפעל" })[stem] + ".";
        if (stem === "N" && b === root[0] && "icvj".includes(conj)) return "דגש בפ' הפועל בבניין נפעל (עתיד, ציווי ומקור), במקום נ' הבניין שנטמעה.";
        if (root[0] === "נ" && b === root[1]) return "נ' השורש (פ\"נ) נטמעה באות שאחריה, ובמקומה בא דגש חזק.";
        if (root.length === 3 && root[1] === root[2] && b === root[1]) return "בשורש כפול (ע\"ע) שתי האותיות הזהות נכתבות כאות אחת עם דגש חזק.";
      }
      return null;
    }

    // 5. Per-letter explanation items.
    const letters = cl.map((c, i) => {
      const items = [];
      const nm = LETTER_NAME[c.ch] || c.ch;
      if (c.dot === "shin") items.push(["שׁ ימנית", "נקודה בצד ימין: שי\"ן, נהגית sh."]);
      if (c.dot === "sin") items.push(["שׂ שמאלית", "נקודה בצד שמאל: שי\"ן שמאלית, נהגית s (כמו ס)."]);
      if (c.role === "vav" && cl[i - 1] && cl[i - 1].role === "cons" && cl[i - 1].v === c.v && !cl[i - 1].vowels.length) {
        items.push([c.v === "shuruk" ? "וּ – אם קריאה" : "וֹ – אם קריאה", "הו' אינה נהגית כעיצור; היא מסמנת את ה" + VOWELS[c.v][0] + " של האות שלפניה."]);
      } else if (c.role === "vav") {
        items.push(VOWELS[c.v]);
        if (c.v === "shuruk" && i === 0) items.push(["ו' בתחילת מילה", "השורוק עומד כאן לבדו כהברה שלמה (u)."]);
      } else if (c.role === "mater") {
        const prev = cl[i - 1];
        if (c.ch === "א") items.push(["א' נחה", "אינה נהגית; התנועה שלפניה נשמעת בלי עיצור."]);
        else if (c.ch === "ה") items.push(["ה' בסוף מילה", "אם קריאה: אינה נהגית, רק מסמנת שהמילה מסתיימת בתנועה" + (prev && prev.v && VOWELS[prev.v] ? " (" + VOWELS[prev.v][0] + ")" : "") + "."]);
        else if (c.yv) items.push(["י' בצירוף ָיו", "אינה נהגית; הצירוף ָיו נהגה av (למשל דְּבָרָיו)."]);
        else items.push(["י' אם קריאה", "אינה נהגית; היא חלק מן ה" + (prev && prev.v === "tsereMale" ? "צירה המלא" : prev && prev.v === "hiriqMale" ? "חיריק המלא" : "תנועה") + " שלפניה."]);
      } else {
        if (c.dg === "kal") items.push(["דגש קל", "באותיות בג\"ד כפ\"ת, כשאין תנועה לפניהן (בתחילת מילה או אחרי שווא נח)." + (HARD_SOUND[c.ch] ? " עם דגש נהגית " + HARD_SOUND[c.ch] + "." : "")]);
        else if (c.dg === "hazak") {
          const r = hazakReason(i);
          items.push(["דגש חזק", "האות נהגית כפולה: חציה סוגר את ההברה הקודמת וחציה פותח את ההברה שלה." +
            (c.dgStart ? " בתחילת מילה זה דגש של חיבור למילה הקודמת (דחיק או אתי מרחיק)." : "") + (r ? " " + r : "")]);
        } else if (c.dg === "mappiq") items.push(["מפיק", "נקודה ב" + nm + " בסוף מילה: האות נהגית כעיצור ואינה אם קריאה" + (c.ch === "ה" ? " (לרוב כינוי של נקבה: סוּסָהּ – הסוס שלה)." : ".")]);
        else if (RAFE_SOUND[c.ch]) items.push([nm + " רפה", "בלי דגש, כי לפניה תנועה, ולכן נהגית " + RAFE_SOUND[c.ch] + "."]);
        if (c.vowels.length > 1) items.push(["שתי תנועות", "שני סימני תנועה על אות אחת – ניקוד של קרי תמידי (כמו ירושלַיִם)."]);
        if (c.v === "sheva") {
          items.push(c.shv === "na"
            ? ["שווא נע", "נהגה כתנועה חטופה (e קצרה, בהגייה המסורתית) ואינו סוגר הברה." + (c.shvWhy ? " כאן: " + c.shvWhy + "." : "")]
            : ["שווא נח", "אינו נהגה; סוגר את ההברה." + (c.shvWhy ? " כאן: " + c.shvWhy + "." : "")]);
        } else if (c.v && VOWELS[c.v]) {
          const [t, e] = VOWELS[c.v];
          const viaVav = c.vowels.length === 0;
          if (viaVav) items.push([t + " (בו' שאחריה)", "התנועה של האות הזאת כתובה בו' שאחריה. " + e]);
          else items.push(c.qGuess ? [t + " (משוער)", e + " זוהה לפי הכלל: " + c.qGuess + "."] : [t, e]);
          if (c.furtive) items.push(["פתח גנובה", "הפתח נהגה לפני האות (כמו רוּ-אַח) – בא תחת ח, ע או הּ בסוף מילה אחרי תנועה שאינה a."]);
        } else if (!c.v) {
          if (i === n - 1 || isLastCons(i)) items.push(["בלי תנועה", "אות אחרונה בלי תנועה: נהגית וסוגרת את ההברה. בסוף מילה לא כותבים שווא (חוץ מבך' ובכמה צורות מיוחדות)."]);
          else items.push(["בלי תנועה", "אות שאין תחתיה תנועה; היא סוגרת את ההברה שלפניה."]);
        }
        if (c.silluq) items.push(["סילוק", "הקו הקטן הזה, שנראה כמו מתג, הוא טעם הסילוק שבמילה האחרונה של הפסוק, ומסמן את ההברה המוטעמת."]);
        else if (c.meteg) items.push(["מתג", "קו קטן ליד התנועה: הטעמה משנית. מורה שהתנועה נהגית במלואה (למשל קמץ גדול ולא קטן, ושווא נע אחריו)."]);
      }
      if (c.extra.length) items.push(["נקודה מיוחדת", "נקודה מעל האות או מתחתיה – מסימני המסורה (נקודות מיוחדות), שאינם חלק מן הניקוד."]);
      return { text: c.raw.replace(/[֑-֯]/g, ""), name: nm, items, role: c.role };
    });

    // 6. Syllables.
    const syl = [];
    let cur = null;
    for (let i = 0; i < n; i++) {
      const c = cl[i];
      const plain = c.raw.replace(/[֑-֯]/g, "");
      if (c.role === "mater" || (c.role === "vav" && cl[i - 1] && cl[i - 1].role === "cons" && cl[i - 1].v === c.v)) {
        if (cur) { cur.text += plain; cur.end = i; } else { cur = { text: plain, start: i, end: i, closed: false }; syl.push(cur); }
        continue;
      }
      if (c.role === "vav") { cur = { text: plain, start: i, end: i, closed: false }; syl.push(cur); continue; }
      const full = c.v && c.v !== "sheva" && !HATAF.has(c.v) && !c.furtive;
      const half = (c.v === "sheva" && c.shv === "na") || HATAF.has(c.v);
      if (full || half) {
        if (c.dg === "hazak" && cur && !cur.half) { cur.text += base(c.ch); cur.closed = true; cur.doubled = true; }
        cur = { text: plain, start: i, end: i, closed: false, half };
        syl.push(cur);
      } else if (cur) {
        cur.text += plain; cur.end = i; cur.closed = true;
      } else {
        cur = { text: plain, start: i, end: i, closed: true }; syl.push(cur);
      }
    }
    // A half syllable (sheva na / hataf) leans on the next one; mark stress.
    const whole = syl.filter((s) => !s.half);
    let stressed = null;
    if (stress.at >= 0) stressed = syl.find((s) => s.start <= stress.at && stress.at <= s.end && !s.half) || null;
    else if (stress.at === -2) stressed = whole[whole.length - 1] || null;
    if (stressed) stressed.stressed = true;
    let stressText = null;
    if (stressed && whole.length > 1) {
      const k = whole.indexOf(stressed);
      stressText = k === whole.length - 1 ? "מלרע – הטעם בהברה האחרונה" : k === whole.length - 2 ? "מלעיל – הטעם בהברה שלפני האחרונה" : "הטעם בהברה השלישית מהסוף";
      if (stress.guess) stressText += " (משוער: הטעם שבמילה הוא טעם שמקומו קבוע)";
    } else if (whole.length === 1) stressText = "הברה מלאה אחת" + (syl.length > 1 ? " (ולפניה שווא נע או חטף)" : "");
    if (stress.at === -1 && maqaf) stressText = "אין טעם: המילה מחוברת במקף למילה שאחריה";

    // 7. Notes on the prefixes and special words.
    const letterSeq = cl.map((c) => c.ch).join("");
    if (/יהוה/.test(letterSeq) && /[ְֱֲ]/.test(text)) {
      notes.push(["שם ה'", "השם המפורש נכתב בתנ\"ך עם ניקוד של \"אֲדֹנָי\" (או של \"אֱלֹהִים\") – קרי תמידי: קוראים אותו אדני, ולכן הניקוד אינו מתאים לאותיות."]);
    }
    if (opts.roles) {
      for (let k = 0; k < segCodes.length; k++) {
        if (opts.roles[k] !== "prefix") continue;
        const sc = cl.filter((c) => c.seg === k);
        if (!sc.length) continue;
        const p = sc[sc.length - 1];
        const nx = cl[cl.indexOf(p) + 1];
        const code = segOf(k);
        const nxv = nx ? nx.v : null;
        const v = p.role === "vav" ? "shuruk" : p.v;
        if (code === "C" && p.ch === "ו") {
          if (v === "shuruk") notes.push(["וּ החיבור", "ו' החיבור הופכת לשורוק לפני האותיות בומ\"ף (ב, ו, מ, פ) ולפני אות בשווא."]);
          else if (v === "patah" && conj === "w") notes.push(["וַ ההיפוך", "ו' ההיפוך בעתיד: פתח ודגש חזק באות שאחריה" + (nx && nx.ch === "י" && nx.v === "sheva" && !nx.dagesh ? " (כאן הדגש נשמט, כי תחת הי' שווא)" : "") + "."]);
          else if (v === "qamats" && conj === "w") notes.push(["וָ ההיפוך", "לפני א' (גוף מדבר) שאינה מקבלת דגש, הפתח של ו' ההיפוך מתארך לקמץ – תשלום דגש."]);
          else if (v === "hiriq") notes.push(["וִ החיבור", "לפני יְ: וְ + יְ נהיים וִי, והשווא שבי' נבלע."]);
          else if (HATAF.has(nxv) && (v === "patah" || v === "segol" || v === "qamatsQ")) notes.push(["ו' החיבור לפני חטף", "לפני אות בחטף, ו' החיבור מקבלת את התנועה הקצרה המתאימה לחטף."]);
          else if (v === "qamats") notes.push(["וָ החיבור", "ו' החיבור בקמץ – לפני הברה מוטעמת, בעיקר בצמדי מילים (יוֹם וָלַיְלָה)."]);
          else if (v === "sheva") notes.push(["וְ החיבור", "ו' החיבור בשווא – הצורה הרגילה."]);
        } else if (code[0] === "R" && "בכל".includes(p.ch)) {
          if (code === "Rd") notes.push(["אות שימוש + ה' הידיעה", "ה' הידיעה נבלעה באות " + p.ch + " ונתנה לה את ניקודה (" + (VOWELS[v] || ["?"])[0] + ")" + (v === "qamats" ? "; קמץ לפני גרונית שאינה מקבלת דגש – תשלום דגש." : nx && nx.dagesh ? ", ולכן יש דגש חזק באות שאחריה." : nx && "הח".includes(nx.ch) ? "; לפני ה' או ח' אין דגש בפועל (דגש חזק משתמע)." : "; הדגש באות שאחריה נשמט, כי תחתיה שווא.")]);
          else if (v === "hiriq") notes.push(["אות שימוש בחיריק", "לפני אות בשווא: שני שוואים בתחילת מילה אינם אפשריים, והראשון הופך לחיריק."]);
          else if (HATAF.has(nxv)) notes.push(["אות שימוש לפני חטף", "לפני אות בחטף, אות השימוש מקבלת את התנועה הקצרה המתאימה לחטף."]);
          else if (v === "tsere" && nx && nx.ch === "א") notes.push(["אות שימוש לפני א' נחה", "הא' אינה נהגית, והתנועה שלפניה התארכה לצירה (כמו לֵאמֹר)."]);
          else if (v === "sheva") notes.push(["אות שימוש בשווא", "אותיות בכ\"ל בשווא – הצורה הרגילה."]);
        } else if (code[0] === "R" && p.ch === "מ") {
          if (v === "hiriq") notes.push(["מִ = מִן", "הנ' של מִן נטמעה באות שאחריה, ובמקומה דגש חזק."]);
          else if (v === "tsere") notes.push(["מֵ = מִן", "לפני גרונית או ר', שאינן מקבלות דגש, החיריק מתארך לצירה – תשלום דגש."]);
        } else if (code === "Td") {
          if (v === "patah") notes.push(["הַ הידיעה", "ה' הידיעה בפתח, ודגש חזק באות שאחריה" + (nx && !nx.dagesh ? (" (כאן אין דגש: " + ("הח".includes(nx.ch) ? "לפני ה' או ח' – דגש חזק משתמע)" : "הדגש נשמט, כי תחת האות שווא)")) : "") + "."]);
          else if (v === "qamats") notes.push(["הָ הידיעה", "לפני א, ע, ר, שאינן מקבלות דגש, הפתח מתארך לקמץ – תשלום דגש."]);
          else if (v === "segol") notes.push(["הֶ הידיעה", "לפני ח' או ע' בקמץ, ה' הידיעה מנוקדת בסגול."]);
        } else if (code === "Ti") {
          notes.push(["ה' השאלה", "ה' השאלה מנוקדת בדרך כלל בחטף פתח; לפני שווא או גרונית – בפתח, ולפני גרונית בקמץ – בסגול."]);
        }
      }
    }
    if (/יהוה/.test(letterSeq)) { syl.length = 0; stressText = null; }
    return { letters, syllables: syl.map((s) => ({ text: s.text, closed: s.closed, half: !!s.half, stressed: !!s.stressed, doubled: !!s.doubled })), stress: stressText, notes };
  }

  window.Niqqud = { analyze, VOWELS };
})();
