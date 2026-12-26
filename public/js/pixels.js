/* Original pixel art, stored as text grids. One letter is one colour. */
const PAL = { K:'#2a1a3a', H:'#4a2745', h:'#74405f', S:'#b9764c', s:'#96583a', P:'#d98a6a', E:'#22162e', W:'#ffffff', M:'#7a2f35',
  Y:'#ffb938', y:'#dd8a1c', B:'#3f62d8', b:'#2b459f', R:'#ff5c4d', r:'#c93c34', G:'#1fb588', g:'#127a5e', L:'#a9efd3', C:'#7fd4ff', c:'#3a93cf', D:'#8b93b5', d:'#5b6385', N:'#9a5b34', n:'#6d3d24', T:'#ffe7a3' };
const svgPix = (rows, cls = '', label = '', pal = PAL) => {
  const w = Math.max(...rows.map(r => r.length)); let s = '';
  rows.forEach((r, y) => { for (let x = 0; x < r.length;) { const c = r[x]; let n = 1; while (r[x + n] === c) n++; if (pal[c]) s += `<path fill="${pal[c]}" d="M${x} ${y}h${n}v1h-${n}z"/>`; x += n; } });
  return `<svg class="px ${cls}" viewBox="0 0 ${w} ${rows.length}" shape-rendering="crispEdges" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${s}</svg>`;
};
const mirror = half => half.map(r => r + [...r].reverse().join(''));
const PIP = (() => {
  const g = mirror([
  '...KKKK.....','..KHHHHK....','.KHhhHHHKKKK','.KHhHHHKHHHH','.KHHHHKHhhhh','..KHHKHhHHHH','...KKKHHHHHH','....KHHHHSSS',
  '...KHHSSSSSS','...KRSSSSSSS','...RRSSWESSS','...RRSSEESSS','...KRSSSSSSS','....KSPPSMSS','.....KSSSSMM','......KKSSSS',
  '....KKyYKsss','...KYYYYyyyy','..KYYYYYWYYY','..KYYKYYWYYY','..KYYKYYYYYY','..KYYKYYYYYY','..KYYKYYyyyy','..KSSKYyYYYY',
  '...KKKyyyyyy','....KBBBBBBB','....KBBBBBBK','....KBBBBBK.','....KbBBBBK.','....KbBBBBK.','...KRRRRRRK.','...KRRRRRRK.','...KWWWWWWK.','...KKKKKKKK.'])
    .map(r => [...r]);
  // laptop held in front on one side
  const lap = ['KKKKKKKKK','KccccccCK','KcLLcccCK','KccLLLccK','KcLLccccK','KKKKKKKKK','DDDDDDDDD'];
  lap.forEach((r, y) => [...r].forEach((c, x) => { g[17 + y][14 + x] = c; }));
  g[24][16] = 'S'; g[24][17] = 'S'; g[24][18] = 'S';
  return g.map(r => r.join(''));
})();
const NOODLE = ['..GGGG......','.GGGGGG.....','.GWGGWG.....','.GKGGKG.....','.GGGGGG.....','..GRGG......','..gGG....GG.','.gGGG...gGG.','.gGGGGGGGG..','..LLGGLLGg..','.gGGGGGGGGG.','..gggggggg..'];
const ICON = {
  flame:['.....R......','....RR......','....RRR.....','..R.RYRR....','..RRYYYR.R..','.RRYYYYRRR..','.RYYTTYYRR..','.RYTTTTYYR..','.RYTWWTTYR..','.RRTWWTYRR..','..RRYYYRR...','...RRRRR....'],
  star:['.....YY.....','.....YY.....','....YYYY....','....YTYY....','YYYYTTYYYYYY','.YYTTYYYYYY.','..YYYYYYYY..','...YYYYYY...','..YYYYYYYy..','..YYYyyYYy..','.YYy....yYy.','.y........y.'],
  term:['KKKKKKKKKKKK','KDDDDDDDDDDK','KRDYDGDDDDDK','KKKKKKKKKKKK','KbbbbbbbbbbK','KbLbbbbbbbbK','KbbLbbbbbbbK','KbbbLbbbbbbK','KbbLbbbbbbbK','KbLbbLLLbbbK','KbbbbbbbbbbK','KKKKKKKKKKKK'],
  folder:['............','.yyyyy......','.yYYYYy.....','.yyyyyyyyyy.','.yYYYYYYYYy.','.yYTTTTTTYy.','.yYYYYYYYYy.','.yYYYYYYYYy.','.yYYYYYYYYy.','.yYYYYYYYYy.','.yyyyyyyyyy.','............'],
  chart:['............','.........GG.','.........GG.','.........GG.','.....YY..GG.','.....YY..GG.','.RR..YY..GG.','.RR..YY..GG.','.RR..YY..GG.','.RR..YY..GG.','KKKKKKKKKKKK','............'],
  map:['............','NN.NNNNNN.NN','NTNTTTTTTNTN','NTTTTRTRTTTN','NTGTTTRTTTTN','NTGGTRTRTTTN','NTTGTTTTTTTN','NTTTRTRTRTTN','NTTTTTTTRTTN','NTNTTTTTTNTN','NN.NNNNNN.NN','............'],
  spark:['.....C......','.....C......','....CCC..Y..','....CWC.YYY.','..CCWWWCCY..','CCWWWWWWWCC.','..CCWWWCC...','....CWC.....','.R..CCC.....','RRR..C......','.R...C......','............'],
  hammer:['...DDDD.....','..DWWDDd....','.DWDDDDDd...','.DDDDDDdd...','..DDDDddNN..','...dDdd.NNN.','....dd.NNn..','.....NNNn...','....NNNn....','...NNNn.....','..NNNn......','...nn.......'],
  clock:['....yyyy....','.....yy.....','...yyyyyy...','..yWWWKWWy..','.yWWWWKWWWy.','.yWWWWKWWWy.','.yWWWWKKKWy.','.yWWWWWWWWy.','.yWWWWWWWWy.','..yWWWWWWy..','...yyyyyy...','............'],
  trophy:['..YYYYYYYY..','yYYTYYYYYYYy','y.YTYYYYYy.y','y.YTYYYYYy.y','.yYYYYYYYyy.','...YYYYYy...','....YYYy....','.....Yy.....','.....Yy.....','...NNNNNN...','...NnnnnN...','..NNNNNNNN..'],
  book:['............','KKKKK.KKKKK.','KWWWWKWWWWK.','KWDDWKWDDWK.','KWWWWKWWWWK.','KWDDWKWDDWK.','KWWWWKWWWWK.','KWDDWKWDDWK.','KWWWWKWWWWK.','KBBBBKBBBBK.','.KKKKKKKKK..','............'],
  bug:['..K......K..','...K....K...','....KKKK....','...KRRRRK...','K.KRRKKRRK.K','.KKRKRRKRKK.','..KRRRRRRK..','KKKRKRRKRKKK','..KRRRRRRK..','.KKRRKKRRKK.','K..KRRRRK..K','....KKKK....'],
  loop:['............','...BBBBBB...','..BBCCCCBB..','.BBC....CBB.','.BC......BB.','.BB.....BBBB','BBBB.....BB.','.BB......CB.','.BBC....CBB.','..BBCCCCBB..','...BBBBBB...','............'],
  cert:['.WWWWWWWWWW.','.WDDDDDDDDW.','.WWWWWWWWWW.','.WDDDDDDWWW.','.WWWWWWWWWW.','.WDDDDWYYWW.','.WWWWWYTTYW.','.WDDDWYTTYW.','.WWWWWWYYWW.','.WWWWWWRRWW.','......RR.RR.','......R...R.'],
  seed:['............','...GG...GG..','..GGGG.GGGG.','..GGgG.GgGG.','...GGgGgGG..','.....gGg....','......g.....','......g.....','..NNNNNNNN..','..nNNNNNNn..','...nnnnnn...','............'],
  check:['............','..........G.','.........GGg','........GGg.','.......GGg..','.G....GGg...','GGG..GGg....','gGGGGGg.....','.gGGGg......','..gGg.......','...g........','............'],
};
const icon = (n, cls = '') => svgPix(ICON[n] || ICON.star, 'ic ' + cls);

const GLITCH = mirror(['K.......','KK......','.KK..KKK','..KKKVVV','..KVVVVV','.KVVvVVV','KVVVVVVV','KVKKVVVV','KVKRKVVV','KVKKKVVV','KVVVVVVV','KvVVKKKK','KvVVKWKW','.KvVKRRR','..KvVKWK','.KKKvVVV','KK.KvvVV','K..KKvvv','..KK.KKK','.KK..KK.','.K..KK..']);
Object.assign(PAL, { O: '#f58f3a', o: '#c4611a', Q: '#ffb3c0', q: '#e8798d', V: '#a24be0', v: '#6b2aa3' });
const WORM = mirror(['..KK....', '..KRK...', '...KK.KK', '....KOOO', '...KOOOO', '..KOOOOO', '.KOWWOOO', '.KOWKWOO', '.KOWWOOO', '.KOOOOOO', '.KOKKKKK', '.KOOKWWK', '..KOOKRR', '..KOOOKK', '...KoooO', '..KOOOOO', '..Kooooo', '.KOOOOOO', '.Koooooo', 'KOOOOOOO', 'Kooooooo', 'KKKKKKKK']);
const ROBO = mirror(['....KKKK', '....KRRK', '.....KK.', '.KKKKKKK', '.KDDDDDD', '.KDWWWDD', 'KKDWKKDD', 'KdDWKKDD', 'KKDWWWDD', '.KDDDDDD', '.KDKKKKK', '.KDKYKYK', '.KKKKKKK', '...KKddd', '.KKKDDDD', 'KDDKDRYG', 'KDDKDDDD', 'KKKKDDDD', '.KDKdddd', '.KKKKKKK', '..KDDK..', '..KKKK..']);
const MEGA = [...mirror(['..K...K.', '.KYK.KYK', '.KYYKYYY', '.KYYYYRY']), ...GLITCH.slice(2).map(r => r.replace(/V/g, 'R').replace(/v/g, 'r').replace(/KRK/g, 'KYK'))];
const PETS = {
  hen: ['............', '...RR.......', '..RWWW......', '..WWKW......', '.YYWWW...WW.', '..RWWWWWWWW.', '...WWWWWWWW.', '...WWDDDWWW.', '...WWWDDWW..', '....WWWWW...', '.....Y.Y....', '....YY.YY...'],
  pig: ['............', '.q..q.......', '.QQQQQ......', '.QKQQKQQQQ..', 'qqqQQQQQQQQ.', 'qKqKQQQQQQQq', 'qqqqQQQQQQQ.', '.QQQQQQQQQQ.', '..QQQQQQQQ..', '..QQ.QQ.QQ..', '..qq.qq.qq..', '............'],
  cow: ['............', 'D....D......', '.WWWW.......', '.WKWWKKWWW..', '.WWWWWKKWWW.', 'QQQQWWWWWWWK', 'QKKQWWWKKWWK', 'QQQQWWWKKKW.', '..WWWWWWWWW.', '..WW.WW.WW..', '..KK.KK.KK..', '............'],
  goat: ['.D..D.......', '.DD.DD......', '..TTTT......', '..TKTTTTTT..', '.TTTTTTTTTT.', '.TTTTTTTTTTT', '..WWTTTTTTT.', '..W.TTTTTT..', '....TT..TT..', '....TT..TT..', '....KK..KK..', '............'],
};
/* Pip's room: things to buy. x and y are where the item stands, in % of the room; w is its width in %. */
const SHOP = [
  { id: 'rug', name: 'Rug', price: 20, x: 50, y: 93, w: 46, z: 1, art: ['..RRRRRRRRRRRRRRRR..', '.RTTTTTTTTTTTTTTTTR.', 'RTTRRTTTRRRRTTTRRTTR', 'RTTRRTTTRRRRTTTRRTTR', '.RTTTTTTTTTTTTTTTTR.', '..RRRRRRRRRRRRRRRR..'] },
  { id: 'plant', name: 'Tall plant', price: 25, x: 9, y: 76, w: 12, z: 2, art: ['..G...G.', '.GG.GGG.', 'GGGGGgGG', '.GgGGGG.', 'GGGgGGgG', '.GGGgGG.', '...gg...', '...gg...', '.NNNNNN.', '.nNNNNn.', '..nnnn..'] },
  { id: 'poster', name: 'Snake poster', price: 30, x: 31, y: 36, w: 13, z: 1, art: ['KKKKKKKKKK', 'KTTTTTTTTK', 'KTTGGGTTTK', 'KTTGWGTTTK', 'KTTTTGTTTK', 'KTTGGGTTTK', 'KTTGTTTTTK', 'KTTGGGGTTK', 'KTTTTTTTTK', 'KKKKKKKKKK'] },
  { id: 'lights', name: 'String lights', price: 35, x: 50, y: 12, w: 92, z: 1, art: ['K......................K......................K', '.KKK................KKK.KKK................KKK.', '..Y.KKKK........KKKK.R...C.KKKK........KKKK.G..', '..Y..R..KKKKKKKK..G..R...C..Y..KKKKKKKK..R..G..', '.....R..C..Y..G...G.........Y...R..C..Y..R.....', '........C..Y..G.................R..C..Y........'] },
  { id: 'bed', name: 'Cozy bed', price: 60, x: 82, y: 82, w: 32, z: 2, art: ['................NN', '................NN', 'NN..............NN', 'NNBBBBBBBBBBWWWWNN', 'NNBBBCBBBBCBWWWWNN', 'NNBBBBBBBBBBWWWWNN', 'NNbbbbbbbbbbDDDDNN', 'NNNNNNNNNNNNNNNNNN', 'nn..............nn'] },
  { id: 'shelf', name: 'Bookshelf', price: 45, x: 84, y: 48, w: 18, z: 1, art: ['NNNNNNNNNNNN', 'NRRBBGGYYRCN', 'NRRBBGGYYRCN', 'NRRBBGGYYRCN', 'NNNNNNNNNNNN', 'NYGGRR..BBCN', 'NYGGRR.TBBCN', 'NYGGRRTTBBCN', 'NNNNNNNNNNNN'] },
  { id: 'arcade', name: 'Arcade cabinet', price: 90, x: 25, y: 80, w: 15, z: 2, art: ['.KKKKKKKK.', '.KRYRYRYK.', '.KKKKKKKK.', '.KbbbbbbK.', '.KbGbbRbK.', '.KbGGbbbK.', '.KbbbbYbK.', 'KKKKKKKKKK', 'KRDDYDBDGK', 'KKKKKKKKKK', '.KRRRRRRK.', '.KRrrrrRK.', '.KRRRRRRK.', '.KKKKKKKK.'] },
  { id: 'hen', name: 'Pet hen', price: 85, x: 33, y: 97, w: 9, z: 4, art: PETS.hen },
  { id: 'robot', name: 'Robot helper', price: 110, x: 74, y: 97, w: 12, z: 4, art: ['...KK...', '...KR...', '.KKKKKK.', 'KDDDDDDK', 'KDCDDCDK', 'KDDDDDDK', '.KKKKKK.', 'KDKDDKDK', 'KDKRYKDK', '.KKDDKK.', '..KKKK..', '..KKKK..'] },
  { id: 'tank', name: 'Fish tank', price: 70, x: 58, y: 67, w: 20, z: 1, art: ['KKKKKKKKKKKKKK', 'KCCCCCCCCCCCCK', 'KCCYYCYCCCCGCK', 'KCCYYYYCCGCGCK', 'KCCCCCCRCGGGCK', 'KcccRRRRcGcGcK', 'KTTTTTTTTTTTTK', 'KKKKKKKKKKKKKK', '.NNNNNNNNNNNN.', '.nn........nn.'] },
];
const HOODS = [{ id: 'Y', name: 'Marigold', price: 0, a: '#ffb938', b: '#dd8a1c' }, { id: 'R', name: 'Coral', price: 25, a: '#ff7a68', b: '#d14a3b' }, { id: 'G', name: 'Mint', price: 25, a: '#58d6ad', b: '#1f9c76' }, { id: 'V', name: 'Violet', price: 40, a: '#b98cf5', b: '#8553cc' }, { id: 'D', name: 'Denim', price: 60, a: '#6f94d6', b: '#4a6aa8' }];
const HATS = [{ id: 'none', name: 'No hat', price: 0, art: [] }, { id: 'party', name: 'Party hat', price: 20, art: ['....R.......', '...YRY......', '..RRYRR.....'] }, { id: 'cap', name: 'Cap', price: 30, art: ['............', '..BBBB......', '.BBBBBBBBB..'] }, { id: 'straw', name: 'Straw hat', price: 45, art: ['...YYYY.....', '..YRRRRY....', 'YYYYYYYYYY..'] }, { id: 'hard', name: 'Hard hat', price: 60, art: ['...YYYY.....', '..YYTYYY....', '.YYYYYYYYY..'] }, { id: 'crown', name: 'Crown', price: 80, art: ['.Y..Y..Y....', '.YYYYYYY....', '.YRYCYRY....'] }];
