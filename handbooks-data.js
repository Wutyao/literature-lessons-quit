/* 文脉 · 四科手册馆
 * 四份《背诵版·清爽版》PDF 的书目信息与本册目录。
 * page 均为原 PDF 内实际页码（封面为第 1 页）。
 */
window.WENMAI_HANDBOOKS = {
  name: '四科手册馆',
  totalPages: 142,
  books: [
    {
      id: 'gudai-hanyu',
      order: '01',
      kicker: '语言 · 文字 · 文选',
      title: '古代汉语',
      subtitle: '背诵手册',
      fullTitle: '古代汉语 · 背诵手册',
      tagline: '原文逐行 · 分型整理 · 图助记忆',
      blurb: '覆盖《古代汉语上 1》与课堂补充：填空、选择、词义六类、本义引申、词类活用与翻译，原文逐行整理，先遮住重点再回忆。',
      cover: 'handbooks/covers/gudai-hanyu.jpg',
      file: 'handbooks/files/gudai-hanyu.pdf',
      pages: 49,
      facts: ['49 页', '原文逐行', '图表助记'],
      topics: ['填空', '选择', '词义', '活用', '翻译'],
      sections: [
        { title: '一、填空题', page: 2, note: '遮住原稿加粗的答案，回忆后再整句连读' },
        { title: '二、选择题 A｜六书与文言知识备查', page: 5, note: '先过字词、通假、文选等基础备查' },
        { title: '二、选择题 B｜每题逐项辨析', page: 9, note: '正解与排除理由逐格看，不只背选项字母' },
        { title: '三、古今词义及类型', page: 20, note: '先看清“扩大／缩小／转移”等方向，再记古义、今义' },
        { title: '四、本义、引申义', page: 25, note: '结合例词回忆本义、引申路径与词义变化' },
        { title: '五、词类活用', page: 27, note: '活用 70 例，先填类型与关键词，再回读原句' },
        { title: '六、翻译', page: 34, note: '原文一句一行；先自译，再读下方原稿今译' }
      ]
    },
    {
      id: 'gudai-wenxue',
      order: '02',
      kicker: '中国文学 · 上古至南北朝',
      title: '中国古代文学史',
      subtitle: '背诵手册',
      fullTitle: '中国古代文学史 · 背诵手册',
      tagline: '原文逐句 · 按题型合编 · 只加粗最核心',
      blurb: '上古文学至魏晋南北朝文学批评，名词解释、论述题、古诗文三路合编。原文语句、数字、标点照录，只把最核心的采分点加粗。',
      cover: 'handbooks/covers/gudai-wenxue.jpg',
      file: 'handbooks/files/gudai-wenxue.pdf',
      pages: 54,
      facts: ['54 页', '名解 · 论述 · 古诗文', '只加粗核心'],
      topics: ['名词解释', '论述题', '古诗文'],
      sections: [
        { title: '一、名词解释', page: 2, note: '49 条；遮住加粗的采分点，先回忆再连成整句' },
        { title: '二、论述题', page: 17, note: '58 道；按题回忆论点、作品例证与关键词' },
        { title: '三、古诗文背诵篇目', page: 45, note: '22 篇；保留原题名、原分行与原加粗' }
      ]
    },
    {
      id: 'xiandai-wenxue',
      order: '03',
      kicker: '中国文学 · 现代',
      title: '中国现代文学史',
      subtitle: '范围精炼背诵手册',
      fullTitle: '中国现代文学史 · 范围精炼背诵手册',
      tagline: '只背考纲范围里的内容',
      blurb: '以《中国现代文学史题范围》为纲，按填空、名解、简答、分析、简述分型编排；先对范围，再背高频采分句，最后用速记清零。',
      cover: 'handbooks/covers/xiandai-wenxue.jpg',
      file: 'handbooks/files/xiandai-wenxue.pdf',
      pages: 17,
      facts: ['17 页', '范围定向', '分型提分'],
      topics: ['填空', '名解', '简答', '分析', '简述', '速记'],
      sections: [
        { title: '范围解码｜先知道考什么', page: 2, note: '先对范围，按《题范围》的考法归类' },
        { title: '一、填空题', page: 3, note: '15 分 · 15 空；粗体是填空答案或记忆路标' },
        { title: '二、名词解释', page: 7, note: '25 分 · 5 题；从第一句开始复述完整答案' },
        { title: '三、简答题', page: 9, note: '30 分 · 5 题；只留重点采分句，逐句核对' },
        { title: '四、分析题', page: 12, note: '10 分 · 二选一；先默写，再核对粗体关键词' },
        { title: '五、简述题', page: 13, note: '20 分 · 二选一；按原句复述，不丢采分点' },
        { title: '六、考前速记｜最后清零', page: 15, note: '用速记条目收束名词、简答与易混点' }
      ]
    },
    {
      id: 'waiguo-wenxue',
      order: '04',
      kicker: '世界文学 · 欧美主线',
      title: '外国文学史',
      subtitle: '背诵手册',
      fullTitle: '外国文学史 · 背诵手册',
      tagline: '原文逐句 · 按题型合编 · 只加粗最核心',
      blurb: '选择填空、名词解释、人物形象、简答题四种题型集中编排，每个题型另起一页。原文逐句保留，只加粗称号、首创地位、核心术语与关键分类。',
      cover: 'handbooks/covers/waiguo-wenxue.jpg',
      file: 'handbooks/files/waiguo-wenxue.pdf',
      pages: 22,
      facts: ['22 页', '四种题型', '原文逐句'],
      topics: ['选择填空', '名词解释', '人物形象', '简答题'],
      sections: [
        { title: '一、选择填空', page: 2, note: '从作家称号、首创地位到核心术语，逐题记准' },
        { title: '二、名词解释', page: 6, note: '抓住定义、主张、代表人物与艺术特征' },
        { title: '三、人物形象', page: 12, note: '夏洛克、哈姆莱特、堂吉诃德、于连、拉斯蒂涅、伽西莫多' },
        { title: '四、简答题', page: 17, note: '从背景、思想内容到艺术特色，按题组织答案' }
      ]
    }
  ]
};
