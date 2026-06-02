const adjectives = [
  '快乐的', '神秘的', '可爱的', '淡定的', '困困的',
  '躺平的', '摆烂的', '努力的', '迷糊的', '清醒的',
  '元气的', '佛系的', '卷王般的', '社恐的', '温柔的',
  '暴躁的', '甜甜的', '酸溜溜的', '辣辣的', '咸咸的',
  '迷茫的', '坚强的', '倔强的', '懒懒的', '勤快的',
  '呆萌的', '机智的', '慌张的', '冷静的', '好奇的',
];

const nouns = [
  '猕猴桃', '奇异果', '绿茶', '柠檬精', '咸鱼',
  '打工人', '留学生', '卷王', '社恐怪', '奥克兰人',
  '惠灵顿人', '基督城人', '羊肉串', '牛油果', '薄荷糖',
  '小笼包', '珍珠奶茶', '臭豆腐', '小透明', '躺平侠',
  '夜猫子', '早起鸟', '咖啡控', '奶茶控', '宅宅',
  '游子', '海外侨', '新西兰人', '南半球人', '绵羊控',
];

export function generateNickname(): string {
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  return adj + noun;
}

export function generateAuthorId(): string {
  return crypto.randomUUID();
}
