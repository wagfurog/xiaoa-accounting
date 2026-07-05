import { CategoryL1 } from './types'

/** 内置两级分类数据 */
export const categories: CategoryL1[] = [
  {
    name: '餐饮饮食',
    emoji: '🍜',
    children: [
      { name: '早/午/晚餐', emoji: '🍚' },
      { name: '零食水果', emoji: '🍎' },
      { name: '外卖外送', emoji: '🛵' },
      { name: '聚餐聚会', emoji: '🥂' },
      { name: '咖啡奶茶', emoji: '☕' },
    ],
  },
  {
    name: '交通出行',
    emoji: '🚗',
    children: [
      { name: '公交地铁', emoji: '🚇' },
      { name: '打车/网约车', emoji: '🚕' },
      { name: '加油充电', emoji: '⛽' },
      { name: '停车费', emoji: '🅿️' },
      { name: '火车/飞机/大巴', emoji: '✈️' },
    ],
  },
  {
    name: '购物消费',
    emoji: '🛒',
    children: [
      { name: '服饰鞋包', emoji: '👗' },
      { name: '数码产品', emoji: '📱' },
      { name: '日用品', emoji: '🧴' },
      { name: '宠物用品', emoji: '🐱' },
      { name: '烟酒茶叶', emoji: '🍷' },
      { name: '美妆护肤', emoji: '💄' },
    ],
  },
  {
    name: '居家生活',
    emoji: '🏠',
    children: [
      { name: '房租/房贷', emoji: '🏡' },
      { name: '水电燃气', emoji: '💡' },
      { name: '网费/话费', emoji: '📶' },
      { name: '物业费', emoji: '🏢' },
      { name: '家具家电', emoji: '🛋️' },
      { name: '维修维护', emoji: '🔧' },
    ],
  },
  {
    name: '娱乐休闲',
    emoji: '🎮',
    children: [
      { name: '游戏充值', emoji: '🎯' },
      { name: '视频会员', emoji: '📺' },
      { name: '运动健身', emoji: '🏃' },
      { name: '旅游度假', emoji: '🏖️' },
      { name: '书影音', emoji: '📚' },
    ],
  },
  {
    name: '医疗健康',
    emoji: '💊',
    children: [
      { name: '看病就诊', emoji: '🏥' },
      { name: '药品购买', emoji: '💉' },
      { name: '体检检查', emoji: '🩺' },
      { name: '牙科/眼科', emoji: '🦷' },
    ],
  },
  {
    name: '教育学习',
    emoji: '🎓',
    children: [
      { name: '培训课程', emoji: '💻' },
      { name: '书籍资料', emoji: '📖' },
      { name: '考试报名', emoji: '📝' },
      { name: '文具用品', emoji: '✏️' },
    ],
  },
  {
    name: '人情往来',
    emoji: '💝',
    children: [
      { name: '红包/礼金', emoji: '🧧' },
      { name: '礼物赠送', emoji: '🎁' },
      { name: '孝敬父母', emoji: '👨‍👩‍👧' },
      { name: '慈善捐款', emoji: '🤝' },
    ],
  },
]

/** 根据一级分类名获取 emoji */
export function getL1Emoji(name: string): string {
  return categories.find(c => c.name === name)?.emoji || '📌'
}

/** 根据二级分类名获取 emoji */
export function getL2Emoji(l1Name: string, l2Name: string): string {
  const l1 = categories.find(c => c.name === l1Name)
  if (!l1) return '📌'
  return l1.children.find(c => c.name === l2Name)?.emoji || '📌'
}

/** 获取所有一级分类名（用于下拉筛选） */
export function getAllL1Names(): string[] {
  return categories.map(c => c.name)
}
