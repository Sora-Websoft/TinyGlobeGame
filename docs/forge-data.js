/* Tiny Globe, la forge : les règles pures (liste des mélanges, noms, cartes, carnet, soufflage, règlement).
   Ne lit ni le DOM ni le stockage. Navigateur : window.FORGE. Node : module.exports.
   Tables recopiées de sources/Forge/maquette/mondes.js (liste validée le 2026-12-02). */
(function (root) {
  'use strict';

  const ORDER = ['snow', 'desert', 'sea', 'garden', 'planet', 'paris', 'volcano', 'fair', 'lune', 'forest', 'cave', 'clouds'];
  const FAM = { snow: 'froid', desert: 'chaud', sea: 'eau', garden: 'jardin', planet: 'jardin', paris: 'eau', volcano: 'chaud', fair: 'chaud', lune: 'froid', forest: 'jardin', cave: 'froid', clouds: 'eau' };

  /* Ce que chaque monde apporte comme Monde (m) et comme Ciel (c), en français puis en chinois. */
  const NAME = {
    snow:    { m: ['Le village', '村庄'],          c: ['sous la neige', '雪中的'] },
    desert:  { m: ['Le désert', '沙漠'],           c: ['des sables', '风沙中的'] },
    sea:     { m: ['Le récif', '珊瑚礁'],          c: ['sous les bulles', '泡泡里的'] },
    garden:  { m: ['Le jardin', '庭园'],           c: ['en fleurs', '花雨中的'] },
    planet:  { m: ['La petite planète', '小星球'], c: ['des étoiles', '星尘中的'] },
    paris:   { m: ['Paris', '巴黎'],               c: ['sous la pluie', '雨中的'] },
    volcano: { m: ['Le volcan', '火山'],           c: ['de braise', '火星飞舞的'] },
    fair:    { m: ['La fête foraine', '游乐场'],   c: ['en fête', '彩纸纷飞的'] },
    lune:    { m: ['La base lunaire', '月球基地'], c: ['en apesanteur', '失重的'] },
    forest:  { m: ['La forêt', '森林'],            c: ['d’automne', '落叶中的'] },
    cave:    { m: ['La grotte', '洞穴'],           c: ['de cristal', '水晶雨中的'] },
    clouds:  { m: ['L’île céleste', '天空岛'],     c: ['dans les nuages', '羽毛纷飞的'] },
  };

  /* Les 50 mélanges de la liste : 4 Ciels par Monde (5 pour la forêt et l'île céleste), légendes comprises. */
  const MIX = {
    snow:    ['volcano', 'desert', 'paris', 'cave'],
    desert:  ['sea', 'paris', 'volcano', 'forest'],
    sea:     ['planet', 'cave', 'garden', 'snow'],
    garden:  ['fair', 'desert', 'forest', 'clouds'],
    planet:  ['desert', 'cave', 'garden', 'volcano'],
    paris:   ['lune', 'clouds', 'snow', 'forest'],
    volcano: ['cave', 'paris', 'clouds', 'desert'],
    fair:    ['snow', 'clouds', 'sea', 'desert'],
    lune:    ['garden', 'sea', 'clouds', 'forest'],
    forest:  ['planet', 'paris', 'sea', 'lune', 'garden'],
    cave:    ['forest', 'desert', 'sea', 'snow'],
    clouds:  ['desert', 'cave', 'volcano', 'lune', 'sea'],
  };

  /* Les 12 légendes : [Monde, Ciel, nom, devinette], chacune en [français, chinois]. Le sens inverse ne prend jamais. */
  const LEG = [
    ['desert', 'sea',     ['L’Oasis engloutie', '沉没的绿洲'],               ['Quand le désert se souvient de la mer.', '沙漠还记得大海的模样。']],
    ['sea', 'planet',     ['L’Océan d’étoiles', '星星海洋'],                  ['Là où nagent les constellations.', '星座在这里游来游去。']],
    ['snow', 'volcano',   ['Les Sources chaudes', '温泉'],                    ['La neige y prend un bain brûlant.', '雪花在这里泡着热腾腾的澡。']],
    ['garden', 'fair',    ['La Nuit des lanternes', '灯笼之夜'],              ['Mille lumières dansent sur l’étang.', '千万盏灯在池塘上起舞。']],
    ['fair', 'snow',      ['Le Carnaval des glaces', '冰雪嘉年华'],           ['Le manège tourne sous les flocons.', '旋转木马在雪花下转呀转。']],
    ['paris', 'lune',     ['Paris sur la Lune', '月球上的巴黎'],              ['La tour rêve de décoller.', '铁塔梦想着起飞。']],
    ['lune', 'garden',    ['Le Jardin du lapin de jade', '玉兔花园'],         ['Un cerisier fleurit sans air.', '樱花在没有空气的地方绽放。']],
    ['forest', 'planet',  ['L’Arbre aux étoiles', '星星树'],                  ['Ses feuilles tombent vers le ciel.', '它的叶子向天空飘落。']],
    ['volcano', 'cave',   ['Le Cœur de la Terre', '大地之心'],                ['Un dragon dort sous les cristaux.', '一条龙睡在水晶之下。']],
    ['cave', 'forest',    ['Le Bois des géodes', '晶洞森林'],                 ['Les champignons y cachent des gemmes.', '蘑菇在这里藏着宝石。']],
    ['clouds', 'desert',  ['La Caravane volante', '飞行的驼队'],              ['Les dunes ont quitté le sol.', '沙丘离开了地面。']],
    ['paris', 'clouds',   ['Les Toits du ciel', '天空的屋顶'],                ['Les pigeons y promènent des nuages.', '鸽子在那里带着云朵散步。']],
  ].map(l => ({ a: l[0], b: l[1], n: l[2], r: l[3] }));
  /* Légendes sorties (donc qui prennent). Vide au lot 1. */
  const LEG_OUT = [];

  /* Les phrases d'idée des 38 mélanges qui prennent au lot 1 : [français, chinois]. */
  const IDEE = {
    'snow+desert':   ['Un vent de sable chaud sur les toits enneigés : le miroir du désert sous la neige.', '热乎乎的风沙吹过积雪的屋顶：像沙漠照在雪里的镜子。'],
    'snow+paris':    ['Le dégel : la neige fond et les toits ruissellent.', '雪化啦，屋顶上哗哗地淌着水。'],
    'snow+cave':     ['Il neige des éclats de glace, le village devient un palais gelé.', '下起了冰晶碎片，小村庄变成了一座冰宫殿。'],
    'desert+paris':  ['L’averse que tout le désert attendait.', '沙漠盼了好久的一场大雨。'],
    'desert+volcano': ['Des braises dansent au-dessus des dunes : le désert a retrouvé son volcan.', '火星在沙丘上空跳舞：沙漠找回了它的火山。'],
    'desert+forest': ['Des feuilles rousses, venues d’on ne sait où, tourbillonnent sur les dunes.', '红红的落叶不知从哪里飘来，在沙丘上打转。'],
    'sea+cave':      ['Une grotte de corail où pleuvent des gemmes.', '珊瑚洞里，宝石像雨点一样落下。'],
    'sea+garden':    ['Des pétales qui dansent dans le courant.', '花瓣在水流里翩翩起舞。'],
    'sea+snow':      ['La neige marine : des flocons qui descendent sans fin vers le fond.', '海里的雪：雪花不停地飘向海底。'],
    'garden+desert': ['Le jardin zen : du sable ratissé, et rien d’autre.', '禅意庭园：只有耙过的细沙，别无其他。'],
    'garden+forest': ['Les érables rouges du Japon.', '日本的红枫树。'],
    'garden+clouds': ['Les grues s’envolent et laissent leurs plumes sur l’étang.', '白鹤飞走了，把羽毛留在池塘上。'],
    'planet+desert': ['La planète-désert du Petit Prince.', '《小王子》里的沙漠星球。'],
    'planet+cave':   ['Une planète de gemmes, comme son arbre de cristal.', '一颗宝石星球，就像它的水晶树。'],
    'planet+garden': ['Une rose, seule sur sa planète.', '一朵玫瑰，独自待在它的星球上。'],
    'planet+volcano': ['Une planète à volcans, à ramoner chaque matin.', '一颗有火山的星球，每天早上都要扫一扫烟囱。'],
    'paris+snow':    ['Le traîneau passe au-dessus des toits.', '雪橇从屋顶上空飞过。'],
    'paris+forest':  ['Les feuilles mortes se ramassent à la pelle sur les quais.', '河岸边的落叶，要用铲子来铲。'],
    'volcano+paris': ['La mousson : la pluie siffle sur la lave.', '雨季来了：雨点落在岩浆上嗤嗤作响。'],
    'volcano+clouds': ['Les oiseaux des îles sèment leurs plumes.', '海岛上的鸟儿撒下了羽毛。'],
    'volcano+desert': ['Le vent du désert a traversé la mer jusqu’à l’île.', '沙漠的风吹过大海，一直吹到了小岛。'],
    'fair+clouds':   ['Une bataille de polochons géante.', '一场巨大的枕头大战。'],
    'fair+sea':      ['Le stand des bulles de savon.', '吹泡泡的小摊。'],
    'fair+desert':   ['Une fête au milieu des dunes, comme un mirage.', '沙丘中间的游乐场，像一个海市蜃楼。'],
    'lune+sea':      ['La mer de la Tranquillité, enfin remplie.', '宁静海，终于装满了水。'],
    'lune+clouds':   ['Sur la Lune, une plume tombe aussi vite qu’un marteau.', '在月球上，羽毛和锤子落得一样快。'],
    'lune+forest':   ['Le premier arbre planté sur la Lune perd ses feuilles.', '种在月球上的第一棵树，开始落叶了。'],
    'forest+paris':  ['Le temps des champignons.', '蘑菇的季节到了。'],
    'forest+sea':    ['Une forêt engloutie où passe une baleine.', '沉没的森林，一条鲸鱼游过。'],
    'forest+lune':   ['Les feuilles ne tombent plus : elles flottent.', '叶子不再落下，而是飘在空中。'],
    'forest+garden': ['L’automne et le printemps, le même jour.', '同一天里，有秋天，也有春天。'],
    'cave+desert':   ['Un sablier géant sous la terre.', '地底下的一个巨大沙漏。'],
    'cave+sea':      ['Le lac souterrain a tout recouvert.', '地下湖淹没了一切。'],
    'cave+snow':     ['Une grotte de glace, où il neige par le puits de lumière.', '冰洞里，雪花从透光的洞口飘进来。'],
    'clouds+cave':   ['Le cristal qui fait voler l’île.', '水晶让整座岛飞了起来。'],
    'clouds+volcano': ['Un coucher de soleil de feu.', '一场火红的日落。'],
    'clouds+lune':   ['L’île est montée si haut qu’elle touche l’espace.', '云岛升得好高，高到碰到了太空。'],
    'clouds+sea':    ['Des bulles montent tout autour de l’île, comme dans un aquarium géant.', '泡泡围着小岛升起，像在一个巨大的水族箱里。'],
  };

  /* Invités de chaque Ciel : ids d'objets du jeu (l'image est celle de l'objet dans le Ciel, ou MIXSPR dans le jeu).
     Dans l'ordre des cartes (la moins chère d'abord) ; le 4e ne vient qu'en « Rencontre ». Choisis pour se lire à la taille
     d'un téléphone et se tenir sur le sol d'un autre monde : des personnages, des animaux, de petits objets (tâche 8). */
  const GUESTS = {
    snow:    ['penguin', 'reindeer', 'snowman', 'bear'],    // pingouin, renne, bonhomme de neige, ours polaire
    desert:  ['bear', 'tree', 'reindeer', 'lamp'],          // fennec, cactus, dromadaire, lanterne
    sea:     ['igloo', 'bear', 'snowman', 'reindeer'],      // bernard-l'ermite, tortue, pieuvre, dauphin
    garden:  ['lamp', 'penguin', 'snowman', 'reindeer'],    // lanterne de pierre, kitsune, tanuki, cerf
    planet:  ['penguin', 'reindeer', 'snowman', 'lamp'],    // extraterrestre, lapin, robot, lampadaire (pas de Ciel au lot 1)
    paris:   ['bear', 'lamp', 'snowman', 'penguin'],        // chat noir, réverbère, accordéoniste, mime
    volcano: ['reindeer', 'bear', 'penguin', 'snowman'],    // tortue, petit dragon, danseuse, joueur de ukulélé
    fair:    ['bear', 'reindeer', 'snowman', 'penguin'],    // nounours, poney, clown, jongleur (légendes seulement)
    lune:    ['reindeer', 'lamp', 'snowman', 'tree'],       // rover, phare, astronaute, parabole
    forest:  ['penguin', 'snowman', 'bear', 'reindeer'],    // écureuil, épouvantail, renard, sanglier
    cave:    ['lamp', 'tree', 'snowman', 'penguin'],        // lampe de mine, champignon, golem, mineur (image MIXSPR.cave)
    clouds:  ['snowman', 'owl', 'reindeer', 'bear'],        // mouton, paon, alpaga, chat-nuage
  };

  /* Couleurs de chaque monde (maquette, W[id].a / .b / .sky) : a = clair, b = soutenue (fiole, four, carnet),
     sky = voile du ciel posé sur la vignette d'une boule mêlée quand ce monde est le Ciel. */
  const COL = {
    snow:    { a: '#dff1ff', b: '#6fb1ff', sky: [120, 175, 245, 0.78] },
    desert:  { a: '#ffe0a3', b: '#f0932b', sky: [250, 175, 90, 0.72] },
    sea:     { a: '#8ff0ff', b: '#1790c9', sky: [20, 150, 205, 0.72] },
    garden:  { a: '#ffc4dc', b: '#e86aa0', sky: [255, 165, 200, 0.7] },
    planet:  { a: '#c9b3ff', b: '#6a45e0', sky: [48, 22, 120, 0.9] },
    paris:   { a: '#c9d9ee', b: '#6f8fb8', sky: [105, 125, 155, 0.82] },
    volcano: { a: '#ffb36b', b: '#e2421c', sky: [255, 105, 50, 0.72] },
    fair:    { a: '#ff9ad8', b: '#b23bd6', sky: [120, 55, 175, 0.78] },
    lune:    { a: '#dfe6f5', b: '#7d8bb0', sky: [12, 12, 48, 0.92] },
    forest:  { a: '#ffc078', b: '#d9641a', sky: [255, 160, 80, 0.7] },
    cave:    { a: '#d7b3ff', b: '#7a3fd6', sky: [48, 22, 88, 0.88] },
    clouds:  { a: '#e6f3ff', b: '#7fc4f2', sky: [150, 205, 255, 0.75] },
  };

  /* Décors sans incohérence (retours n° 2, tâche 4, revue : sources/Forge/decors_revue.md) : pour ces paires, le Monde prend une
     variante de sa carte postale (assets/mix/m_<monde>_<variante>_j/_n.webp, vignette t_<monde>_<variante>.webp), capturée sans
     l'élément que le Ciel contredit (_tineez_batch/forge/cap_mondes.js <monde> <variante>). « sec » : sans l'étang, que le tapis de
     sable coupait (la mare du jardin dans le sable ratissé, l'étang gelé du village sous le sable). « eau » : sans le feu qui brûlait
     sous l'eau (le feu de joie de la forêt, la forge allumée de la grotte). */
  const MIXVAR = { 'snow+desert': 'sec', 'garden+desert': 'sec', 'forest+sea': 'eau', 'cave+sea': 'eau' };
  const MIXBASE = { g1: 40, g2: 160, plane: 600, g3: 1800, g4: 3000, aurora: 6000, bigtree: 9000, more: 30, cloud: 40 };
  /* Durée d'une boule mêlée (tâche 8, t/eco.js) : 5 à 9 minutes pour un joueur actif. MIXK règle l'ensemble, MIXKC chaque Ciel
     (ce qui tombe vite, comme la pluie ou les bulles, rapporte plus vite que la poussière de la Lune ou les feuilles). */
  const MIXK = 5, REP_MAX = 5;
  const MIXKC = { snow: 1.17, desert: 1.21, sea: 1.52, garden: 0.83, paris: 2.04, volcano: 1.68, lune: 0.49, forest: 0.77, cave: 1.17, clouds: 1.07 };
  const ZONES = { normal: { hw: 0.095, tol: 10, T2: 6 }, aide: { hw: 0.17, tol: 19, T2: 10 } };
  const HEAT_C = 0.8, BLOW_R = 118;
  const ESS_MAX = 3, PHEN = { every: 120, everyChoc: 60, last: 9, need: 3 };

  /* Les phénomènes (retours n° 2, tâche 6 ; DESIGN_retours2.md § 9). Deux familles : ceux du monde (home), qui passent dans toute
     boule mêlée dont ce monde est le Monde ou le Ciel et se découvrent une fois ; les vagabonds, qui passent dans les boules de la
     table PHV et se cherchent dans 3 boules différentes. Une capture par phénomène et par boule. */
  const PHN = [
    { id: 'aurore',      fam: 'monde', home: 'snow',    nom: ['Aurore boréale', '北极光'] },
    { id: 'plancton',    fam: 'monde', home: 'sea',     nom: ['Plancton lumineux', '发光浮游生物'] },
    { id: 'guirlandes',  fam: 'monde', home: 'paris',   nom: ['Guirlandes', '彩灯串'] },
    { id: 'feu',         fam: 'monde', home: 'volcano', nom: ['Feu de camp', '沙滩篝火'] },
    { id: 'vers',        fam: 'monde', home: 'cave',    nom: ['Vers luisants', '洞顶的萤火虫'] },
    { id: 'projecteurs', fam: 'monde', home: 'fair',    nom: ['Projecteurs', '探照灯'] },
    { id: 'lucioles',    fam: 'vagabond', nom: ['Lucioles', '萤火虫'] },
    { id: 'voielactee',  fam: 'vagabond', nom: ['Voie lactée', '银河'] },
    { id: 'arcenciel',   fam: 'vagabond', nom: ['Arc-en-ciel', '彩虹'] },
    { id: 'nebuleuse',   fam: 'vagabond', nom: ['Nébuleuse', '星云'] },
  ];
  /* Cohérence avec le décor du Monde (revue des décors, tâche 4) : un phénomène ne passe jamais là où il n'a pas de sens.
     Sous l'eau (le récif), rien du ciel ; sous la voûte de la grotte, ni ciel ni espace ; dans l'espace (planète, Lune), ni lucioles,
     ni arc-en-ciel, ni aurore, ni vers pendus à rien ; sous la voûte de la grotte, ses vers luisants, pas de lucioles. PH_NOT[id] : les Mondes où le phénomène id ne passe pas. */
  const PH_NOT = {
    aurore: ['sea', 'cave', 'planet', 'lune'], vers: ['sea', 'planet', 'lune'],
    lucioles: ['sea', 'cave', 'planet', 'lune'], voielactee: ['sea', 'cave'], arcenciel: ['sea', 'cave', 'planet', 'lune'], nebuleuse: ['sea', 'cave'],
  };
  /* Les vagabonds de chaque boule qui prend, fixés une fois pour toutes selon l'ambiance du Ciel et le décor du Monde : voie lactée et
     nébuleuse dans les ciels de nuit ou d'espace, arc-en-ciel dans les ciels clairs ou humides, lucioles dans la verdure.
     Sous l'eau (Monde récif) et sous la voûte (Monde grotte), aucun : le plancton et les vers luisants y suffisent. Chaque vagabond passe
     dans au moins 5 boules (voie lactée 15, lucioles 9, arc-en-ciel 13, nébuleuse 11).
     Les projecteurs : la fête n'est Ciel que dans une légende, ils passent dans ses 3 boules où elle est le Monde. */
  const PHV = {
    'snow+desert': ['voielactee'], 'snow+paris': ['arcenciel'], 'snow+cave': ['nebuleuse'],
    'desert+paris': ['arcenciel', 'voielactee'], 'desert+volcano': ['voielactee'], 'desert+forest': ['lucioles', 'voielactee'],
    'sea+cave': [], 'sea+garden': [], 'sea+snow': [],
    'garden+desert': ['voielactee', 'lucioles'], 'garden+forest': ['lucioles', 'arcenciel'], 'garden+clouds': ['arcenciel', 'lucioles'],
    'planet+desert': ['voielactee', 'nebuleuse'], 'planet+cave': ['nebuleuse', 'voielactee'], 'planet+garden': ['nebuleuse', 'voielactee'], 'planet+volcano': ['nebuleuse'],
    'paris+snow': ['voielactee'], 'paris+forest': ['lucioles', 'arcenciel'],
    'volcano+paris': ['arcenciel'], 'volcano+clouds': ['arcenciel'], 'volcano+desert': ['voielactee'],
    'fair+clouds': ['arcenciel'], 'fair+sea': ['voielactee'], 'fair+desert': ['voielactee'],
    'lune+sea': ['nebuleuse'], 'lune+clouds': ['nebuleuse', 'voielactee'], 'lune+forest': ['nebuleuse', 'voielactee'],
    'forest+paris': ['lucioles', 'arcenciel'], 'forest+sea': ['lucioles'], 'forest+lune': ['nebuleuse', 'lucioles'], 'forest+garden': ['lucioles', 'arcenciel'],
    'cave+desert': [], 'cave+sea': [], 'cave+snow': [],
    'clouds+cave': ['nebuleuse', 'arcenciel'], 'clouds+volcano': ['arcenciel'], 'clouds+lune': ['nebuleuse', 'voielactee'], 'clouds+sea': ['arcenciel'],
  };
  /* l'ancien phénomène de chaque Ciel (avant la tâche 6 : un seul, celui du Ciel, attrapé 3 fois) */
  const PH_OLD = { snow: 'aurore', desert: 'voielactee', sea: 'plancton', garden: 'lucioles', planet: 'nebuleuse', paris: 'guirlandes', volcano: 'feu',
    fair: 'projecteurs', lune: 'nebuleuse', forest: 'lucioles', cave: 'vers', clouds: 'arcenciel' };

  /* ---------- la liste ---------- */
  const key = (a, b) => a + '+' + b;
  const legOf = (a, b) => LEG.find(l => l.a === a && l.b === b);
  const legOut = (a, b) => LEG_OUT.includes(key(a, b));
  const takes = (a, b) => !!MIX[a] && MIX[a].includes(b) && (!legOf(a, b) || legOut(a, b));
  /* la variante de carte postale du Monde a sous le Ciel b, ou '' (la carte du Monde telle quelle) */
  const mixVar = (a, b) => MIXVAR[key(a, b)] || '';
  const rowTotal = a => (MIX[a] || []).filter(b => takes(a, b)).length;
  const total = () => ORDER.reduce((n, a) => n + rowTotal(a), 0);

  function reaction(a, b) {
    const fa = FAM[a], fb = FAM[b];
    if (fa === fb) return 'harm';
    if ((fa === 'chaud' && (fb === 'froid' || fb === 'eau')) || (fb === 'chaud' && (fa === 'froid' || fa === 'eau'))) return 'choc';
    return 'renc';
  }

  /* ---------- noms, idées, cartes ---------- */
  function name(a, b, zh) {
    const L = legOf(a, b); if (L) return L.n[zh ? 1 : 0];
    return zh ? NAME[b].c[1] + NAME[a].m[1] : NAME[a].m[0] + ' ' + NAME[b].c[0];
  }
  function idee(a, b, zh) {
    const L = legOf(a, b); if (L) return L.r[zh ? 1 : 0];
    const i = IDEE[key(a, b)]; return i ? i[zh ? 1 : 0] : '';
  }
  const nGuests = (a, b) => reaction(a, b) === 'renc' ? 4 : 3;
  function cards(a, b) { return GUESTS[b].slice(0, nGuests(a, b)).concat(['plane', 'aurora', 'bigtree']); }
  function mixBase(a, b, id) {
    const k = MIXK * (MIXKC[b] || 1);
    if (id === 'plane' || id === 'aurora' || id === 'bigtree') return MIXBASE[id] * k;
    const i = GUESTS[b].slice(0, nGuests(a, b)).indexOf(id);
    return (i >= 0 ? MIXBASE['g' + (i + 1)] : MIXBASE[id] || MIXBASE.more) * k;
  }
  const mixValue = (nInvites, aurora) => 1.5 ** nInvites * (aurora ? 1.5 : 1);
  const mixAmbient = (nInvites, plane) => 2 * nInvites + (plane ? 3 : 0);

  /* ---------- l'état de la forge ---------- */
  const fresh = () => ({ v: 1, open: false, ess: {}, mix: {}, tried: {}, fails: {}, cur: null, seen: {}, phen: {} });
  function parse(json) {
    const f = fresh(); let o;
    try { o = json == null ? null : JSON.parse(json); } catch (e) { return f; }
    if (!o || typeof o !== 'object' || Array.isArray(o)) return f;
    if (typeof o.open === 'boolean') f.open = o.open;
    // une sauvegarde lisible mais abîmée ne doit jamais casser le jeu : on ne garde que ce qui a la bonne forme
    const obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
    const pair = k => { const p = k.split('+'); return p.length === 2 && ORDER.includes(p[0]) && ORDER.includes(p[1]) && p[0] !== p[1]; };   // « monde+ciel », deux mondes connus
    const int = (v, lo, hi) => typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : null;
    if (obj(o.ess)) for (const id in o.ess) { const n = int(o.ess[id], 0, ESS_MAX); if (ORDER.includes(id) && n !== null) f.ess[id] = n; }
    if (obj(o.mix)) for (const k in o.mix) { const m = o.mix[k]; if (!pair(k) || !obj(m)) continue;
      const pur = int(m.pur, 1, 3), st = int(m.st, 0, 3), [a, b] = k.split('+');
      // phénomènes (tâche 6) : une liste d'identifiants connus ; un ancien nombre est repris (3 : l'étoile reste gagnée, stPh)
      const n = int(m.ph, 0, 1e9), ph = n !== null ? migratePh(n, a, b) : Array.isArray(m.ph) ? m.ph.filter((id, i, L) => !!phOf(id) && L.indexOf(id) === i) : [];
      const x = Object.assign({}, m, { pur: pur || 2, st: st || 0, ph, fin: m.fin === true, soc: m.soc === 'cuivre' ? 'cuivre' : 'bois', t: typeof m.t === 'number' && isFinite(m.t) ? m.t : 0 });
      if (n !== null && n >= PHEN.need) x.stPh = true; else if (x.stPh !== true) delete x.stPh;
      f.mix[k] = x; }
    if (obj(o.phen)) for (const id in o.phen) { const L = o.phen[id]; if (!phOf(id) || !Array.isArray(L)) continue;
      const v = L.filter((k, i) => typeof k === 'string' && pair(k) && L.indexOf(k) === i); if (v.length) f.phen[id] = v; }
    if (obj(o.tried)) for (const k in o.tried) if (pair(k) && (o.tried[k] === 'x' || o.tried[k] === 'f')) f.tried[k] = o.tried[k];
    if (obj(o.fails)) for (const k in o.fails) { const n = int(o.fails[k], 0, 1e6); if (pair(k) && n !== null) f.fails[k] = n; }
    if (obj(o.seen)) f.seen = o.seen;
    if (typeof o.cur === 'string' && pair(o.cur)) f.cur = o.cur;
    return f;
  }
  function essAdd(g, id, n = 1) {
    const cur = g.ess[id] || 0, nv = Math.min(ESS_MAX, cur + n); g.ess[id] = nv; return nv > cur;
  }
  function canBlow(g, a, b) {
    if (a === b) return 'same';
    if (g.tried[key(a, b)] === 'x') return 'blocked';
    if (!(g.ess[a] > 0) || !(g.ess[b] > 0)) return 'dry';
    return 'ok';
  }
  /* Carnet : on ne compte que les Ciels des mondes finis (« done »). */
  const rowKnown = (a, done) => (MIX[a] || []).filter(b => takes(a, b) && done.includes(b)).length;
  const foundKnown = (g, a, done) => Object.keys(g.mix).filter(k => k.startsWith(a + '+') && done.includes(k.slice(a.length + 1))).length;
  function cellState(g, done, a, b) {
    if (!done.includes(a) || !done.includes(b)) return 'lock';
    const k = key(a, b); if (g.mix[k]) return 'ok';
    if (g.tried[k]) return g.tried[k];
    const rk = rowKnown(a, done); if (rk > 0 && foundKnown(g, a, done) >= rk) return 'cl';
    return legOut(a, b) && g.tried[key(b, a)] === 'x' ? 'hint' : 'un';
  }
  /* Piste donnée après un mélange qui ne prend pas : toujours vraie. */
  function hint(g, done, a, b) {
    if (legOut(b, a) && !g.mix[key(b, a)]) return { kind: 'reverse' };
    for (const m of [a, b]) {
      const c = (MIX[m] || []).find(x => takes(m, x) && done.includes(x) && !g.mix[key(m, x)]);
      if (c) return { kind: 'idea', monde: m, ciel: c };
    }
    return { kind: 'none' };
  }
  const help = (g, a, b) => Object.keys(g.mix).length === 0 || (g.fails[key(a, b)] || 0) >= 2;

  /* ---------- le soufflage ---------- */
  const EPS = 1e-9;
  function gradeHeat(heat, hw) { const d = heat - HEAT_C; return Math.abs(d) <= hw + EPS ? { ok: true, why: 'ok' } : { ok: false, why: d < 0 ? 'low' : 'high' }; }
  function gradeBlow(rad, tol) { const d = rad - BLOW_R; return Math.abs(d) <= tol + EPS ? { ok: true, why: 'ok' } : { ok: false, why: d < 0 ? 'small' : 'big' }; }
  const broken = grades => grades.filter(v => !v).length >= 2;
  const purity = grades => grades.every(v => v) ? 3 : 2;

  /* Règle le résultat d'un soufflage. res : { kind: 'mix' } (ça ne prend pas), { kind: 'skill', saw } (le verre éclate), { kind: 'born', pur }. */
  function settle(g, a, b, res) {
    if (res.kind === 'born' && !takes(a, b)) res = { kind: 'mix' };   // garde-fou : un mélange hors liste ne naît jamais (il est noté « recherche en cours »)
    const k = key(a, b), born = res.kind === 'born', refund = born && reaction(a, b) === 'harm';
    let isNew = false, pur = 0;
    if (!refund) g.ess[a] = Math.max(0, (g.ess[a] || 0) - 1);
    g.ess[b] = Math.max(0, (g.ess[b] || 0) - 1);
    if (res.kind === 'mix') {
      g.tried[k] = 'x';
    } else if (res.kind === 'skill') {
      g.fails[k] = (g.fails[k] || 0) + 1;
      if (res.saw && takes(a, b) && g.tried[k] !== 'x') g.tried[k] = 'f';
    } else if (born) {
      let m = g.mix[k]; isNew = !m;
      if (isNew) {
        const first = Object.keys(g.mix).length === 0;
        m = g.mix[k] = { pur: res.pur, st: res.pur === 3 ? 1 : 0, ph: [], fin: false, soc: first ? 'cuivre' : 'bois', t: res.now != null ? res.now : Date.now() };
      } else if (res.pur > m.pur) {
        m.pur = res.pur; if (res.pur === 3) m.st = Math.min(3, m.st + 1);
      }
      pur = m.pur; delete g.tried[k]; delete g.fails[k];
    }
    return { born, isNew, pur, refund };
  }
  /* ---------- les phénomènes ---------- */
  const phOf = id => PHN.find(p => p.id === id);
  /* les phénomènes de la boule a+b : ceux du monde de a puis de b, puis ses vagabonds ; sans doublon, 3 au plus */
  function phenOf(a, b) {
    if (!takes(a, b)) return [];
    const L = [];
    for (const w of [a, b]) for (const p of PHN) if (p.home === w && !L.includes(p.id) && !(PH_NOT[p.id] || []).includes(a)) L.push(p.id);
    for (const id of PHV[key(a, b)] || []) if (!L.includes(id)) L.push(id);
    return L.slice(0, 3);
  }
  const phenHosts = id => { const r = []; for (const a of ORDER) for (const b of MIX[a]) if (phenOf(a, b).includes(id)) r.push(key(a, b)); return r; };
  /* reprise : un ancien ph ≥ 1 compte comme une capture de l'ancien phénomène du Ciel ; s'il ne passe plus dans cette boule
     (cohérence du décor : les lucioles du jardin sous l'eau), comme une capture du premier phénomène de la boule */
  function migratePh(n, a, b) {
    if (typeof n !== 'number' || !(n >= 1) || !PH_OLD[b]) return [];
    const L = phenOf(a, b); return L.includes(PH_OLD[b]) ? [PH_OLD[b]] : L.length ? [L[0]] : [];
  }
  /* la liste des captures d'une boule, quelle que soit la forme de sa sauvegarde */
  function phList(m, k) {
    if (!m) return [];
    if (Array.isArray(m.ph)) return m.ph;
    const p = (k || '').split('+'); return migratePh(m.ph, p[0], p[1]);
  }
  /* les boules (distinctes) où le phénomène a été attrapé */
  function phenSeen(g, id) {
    const s = [];
    for (const k in g.mix || {}) if (phList(g.mix[k], k).includes(id)) s.push(k);
    for (const k of (g.phen && g.phen[id]) || []) if (!s.includes(k)) s.push(k);
    return s;
  }
  const phenDone = (g, id) => { const p = phOf(id); if (!p) return 0; const n = phenSeen(g, id).length; return p.fam === 'monde' ? Math.min(1, n) : Math.min(PHEN.need, n); };
  const phenComplete = (g, id) => { const p = phOf(id); return !!p && phenDone(g, id) >= (p.fam === 'monde' ? 1 : PHEN.need); };
  /* les 3 étoiles d'une boule mêlée : terminée, tous ses phénomènes attrapés (ou l'étoile déjà gagnée avant la tâche 6), cristal pur.
     a, b : la boule (sans eux, seule l'étoile déjà gagnée compte). */
  function mixStars(m, a, b) {
    const old = typeof m.ph === 'number', ph = old ? migratePh(m.ph, a, b) : Array.isArray(m.ph) ? m.ph : [];
    const L = a && b ? phenOf(a, b) : [];
    return [!!m.fin, !!(m.stPh || (old && m.ph >= PHEN.need) || (L.length > 0 && L.every(id => ph.includes(id)))), m.pur === 3];
  }

  const FORGE = {
    ORDER, FAM, NAME, COL, MIX, LEG, LEG_OUT, IDEE, GUESTS, MIXBASE, MIXK, MIXKC, REP_MAX, ZONES, HEAT_C, BLOW_R, ESS_MAX, PHEN, MIXVAR, PHN, PHV, PH_OLD, PH_NOT,
    key, legOf, takes, mixVar, total, rowTotal, rowKnown, foundKnown, reaction, name, idee, cards, mixBase, mixValue, mixAmbient,
    fresh, parse, essAdd, canBlow, cellState, hint, help, gradeHeat, gradeBlow, broken, purity, settle, mixStars,
    phOf, phenOf, phenHosts, migratePh, phList, phenSeen, phenDone, phenComplete,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = FORGE;
  else root.FORGE = FORGE;
})(typeof window !== 'undefined' ? window : globalThis);
