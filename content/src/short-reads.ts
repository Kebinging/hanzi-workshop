import type { PassageSrc } from './authoring';
import { shortReads2 } from './short-reads-2';

// Short reads: 3–6 sentences, offered only when every word is known.
// Unit 0 = HSK 1–2 words only; otherwise HSK 1–2 plus words of units up to `unit`. No ~ glosses.

const DAVID = '#大卫=Dàwèi=David';
const LI = '#李=Lǐ=Li';
const XIAO_LI = '#小李=XiǎoLǐ=Xiao_Li';
const XIAO_WANG = '#小王=XiǎoWáng=Xiao_Wang';
const XIAO_MING = '#小明=Xiǎomíng=Xiaoming';
const XIAO_BAI = '#小白=Xiǎobái=Xiaobai_(“little_white”)';

export const shortReads: PassageSrc[] = [
  // ---------------- HSK 1–2 ----------------
  {
    id: 'S01', unit: 0, title: '手机在哪儿', titleEn: 'Where’s the phone?', genre: 'story', patternIds: [],
    paragraphs: [
      '早上 ， 爸爸 找 不 到 手机 了 。 他 问 妈妈 ： “ 你 看见 我 的 手机 了 吗 ？ ” 妈妈 说 ： “ 没 看见 ， 我 给 你 打 个 电话 吧 。 ” 很 快 ， 他们 就 听 到 了 手机 的 声音 。 爸爸 的 手机 在 冰箱 里 ！',
    ],
    en: 'In the morning, Dad couldn’t find his phone. He asked Mum, “Have you seen my phone?” Mum said, “No. Let me give you a ring.” Soon they heard the phone. Dad’s phone was in the fridge!',
    questions: [
      { type: 'inference', stem: '妈妈 为什么 要 给 爸爸 打电话 ？', options: ['她 想 让 爸爸 买 东西', '她 想 帮助 爸爸 找 手机', '她 有 重要 的 事情 要 说'], answer: 1,
        why: 'Dad can’t find his phone, so she rings it.', evidence: ['爸爸找不到手机了', '我给你打个电话吧'] },
      { type: 'truth', stem: '爸爸 的 手机 在 哪儿 ？', options: ['在 桌子 上', '在 妈妈 的 包 里', '在 冰箱 里'], answer: 2,
        why: '在冰箱里 = in the fridge.', evidence: ['爸爸的手机在冰箱里'] },
    ],
  },
  {
    id: 'S02', unit: 0, title: '奶奶的生日', titleEn: 'Grandma’s birthday', genre: 'story', patternIds: [],
    paragraphs: [
      '今天 是 奶奶 的 生日 。 早上 我 问 她 ： “ 您 想 要 什么 礼物 ？ ” 奶奶 说 ： “ 我 什么 都 不 要 ， 你 来 吃 饭 ， 我 就 高兴 。 ” 晚上 ， 我 去 奶奶 家 吃 了 两 碗 面条 。 奶奶 笑 着 说 ： “ 这 就 是 最 好 的 礼物 。 ”',
    ],
    en: 'Today is Grandma’s birthday. In the morning I asked her, “What present would you like?” Grandma said, “I don’t want anything. If you come and eat with me, I’ll be happy.” In the evening I went to her home and ate two bowls of noodles. Grandma smiled and said, “This is the best present.”',
    questions: [
      { type: 'truth', stem: '奶奶 希望 “ 我 ” 做 什么 ？', options: ['去 她 家 吃 饭', '给 她 买 蛋糕', '跟 她 去 饭店'], answer: 0,
        why: 'She wants no present; 你来吃饭，我就高兴.', evidence: ['你来吃饭，我就高兴'] },
    ],
  },
  {
    id: 'S03', unit: 0, title: '带不带伞', titleEn: 'To take an umbrella or not', genre: 'diary', patternIds: [],
    paragraphs: [
      '早上 天气 很 好 ， 可是 妈妈 让 我 带 伞 。 我 觉得 不 会 下雨 ， 就 没 带 。 下午 下课 的 时候 ， 外面 下雨 了 ， 我 在 教室 里 等 了 一 个 小时 。 晚上 ， 妈妈 问 我 ： “ 明天 带 伞 吗 ？ ” 我 说 ： “ 带 ！ ”',
    ],
    en: 'The weather was nice this morning, but Mum told me to take an umbrella. I didn’t think it would rain, so I didn’t take one. When class finished in the afternoon it was raining, and I waited in the classroom for an hour. In the evening Mum asked me, “Taking an umbrella tomorrow?” I said, “Yes!”',
    questions: [
      { type: 'inference', stem: '早上 “ 我 ” 为什么 没 带 伞 ？', options: ['“ 我 ” 找 不 到 伞', '“ 我 ” 的 伞 坏 了', '“ 我 ” 觉得 不 会 下雨'], answer: 2,
        why: '我觉得不会下雨，就没带 — 就 introduces the result.', evidence: ['我觉得不会下雨，就没带'] },
      { type: 'inference', stem: '下课 以后 ， “ 我 ” 为什么 没 走 ？', options: ['外面 下雨 了', '作业 太 多 了', '“ 我 ” 在 等 妈妈'], answer: 0,
        why: 'It was raining and there was no umbrella.', evidence: ['外面下雨了'] },
    ],
  },
  {
    id: 'S04', unit: 0, title: '小白', titleEn: 'A cat called Xiaobai', genre: 'story', patternIds: [],
    paragraphs: [
      `我 家 的 猫 叫 ${XIAO_BAI} ， 可是 它 不 是 白 的 ， 是 黑 的 。 它 的 眼睛 是 绿 的 ， 很 漂亮 。 朋友 问 我 ： “ 为什么 叫 它 ${XIAO_BAI} ？ ” 我 说 ： “ 因为 它 最 爱 喝 牛奶 ， 牛奶 是 白 的 。 ”`,
    ],
    en: 'Our cat is called Xiaobai, “Little White”, but it isn’t white, it’s black. Its eyes are green and very pretty. A friend asked me, “Why do you call it Little White?” I said, “Because it loves milk more than anything, and milk is white.”',
    questions: [
      { type: 'truth', stem: `${XIAO_BAI} 是 什么 颜色 的 ？`, options: ['白 的', '黑 的', '绿 的'], answer: 1,
        why: '不是白的，是黑的; only its eyes are green.', evidence: ['它不是白的，是黑的'] },
      { type: 'inference', stem: `它 为什么 叫 ${XIAO_BAI} ？`, options: ['因为 它 爱 喝 牛奶', '因为 它 的 眼睛 很 漂亮', '因为 朋友 喜欢 这 个 名字'], answer: 0,
        why: 'It loves milk, and milk is white.', evidence: ['因为它最爱喝牛奶，牛奶是白的'] },
    ],
  },
  {
    id: 'S05', unit: 0, title: '画一条鱼', titleEn: 'Drawing a fish', genre: 'story', patternIds: [],
    paragraphs: [
      `${DAVID} 在 北京 学习 汉语 。 今天 他 去 饭店 吃 饭 ， 菜单 上 的 字 他 都 不 认识 。 他 想 吃 鱼 ， 就 画 了 一 条 鱼 。 服务员 看 了 以后 ， 笑 着 说 ： “ 您 画 得 真 好 ， 可是 今天 没有 鱼 了 。 ”`,
    ],
    en: 'David is studying Chinese in Beijing. Today he went out to eat, and he couldn’t read any of the characters on the menu. He wanted fish, so he drew one. The waiter looked at it, smiled and said, “You draw really well, but we’re out of fish today.”',
    questions: [
      { type: 'inference', stem: `${DAVID} 为什么 要 画 鱼 ？`, options: ['他 不 认识 菜单 上 的 字', '他 很 喜欢 画 动物', '服务员 让 他 画'], answer: 0,
        why: 'He can’t read the menu, so he draws what he wants.', evidence: ['菜单上的字他都不认识', '就画了一条鱼'] },
      { type: 'inference', stem: `${DAVID} 今天 在 这 个 饭店 能 吃 到 鱼 吗 ？`, options: ['能 吃 到', '吃 不 到'], answer: 1,
        why: '今天没有鱼了 = there is none left today.', evidence: ['今天没有鱼了'] },
    ],
  },
  {
    id: 'S06', unit: 0, title: '哥哥要跑步', titleEn: 'My brother’s running plan', genre: 'story', patternIds: [],
    paragraphs: [
      '哥哥 说 ， 从 这 个 星期 开始 ， 他 每 天 都 要 去 跑步 。 星期 一 ， 他 说 太 累 了 。 星期 二 ， 他 说 天气 太 冷 了 。 星期 三 ， 他 说 没有 时间 。 今天 他 不 累 也 不 忙 ， 天气 也 很 好 ， 可是 他 说 ： “ 我 的 鞋 坏 了 。 ”',
    ],
    en: 'My brother said that from this week on he would go running every day. On Monday he said he was too tired. On Tuesday he said it was too cold. On Wednesday he said he had no time. Today he isn’t tired or busy, and the weather is nice too, but he says, “My shoes are worn out.”',
    questions: [
      { type: 'truth', stem: '星期 二 ， 哥哥 为什么 没 去 跑步 ？', options: ['他 太 累 了', '他 的 鞋 坏 了', '天气 太 冷 了'], answer: 2,
        why: 'Tuesday’s excuse was the cold weather.', evidence: ['他说天气太冷了'] },
      { type: 'inference', stem: '这 个 星期 ， 哥哥 去 跑步 了 吗 ？', options: ['每 天 都 去 了', '一 次 也 没 去', '去 了 一 次'], answer: 1,
        why: 'He has a new excuse every day.', evidence: ['他说太累了', '他说没有时间', '我的鞋坏了'] },
    ],
  },
  {
    id: 'S07', unit: 0, title: '打错电话', titleEn: 'Wrong number', genre: 'story', patternIds: [],
    paragraphs: [
      `昨天 晚上 ， 一 位 老 先生 给 我 打 了 三 次 电话 ， 每 次 都 说 要 找 ${LI} 医生 。 我 告诉 他 ， 他 打 错 了 。 后来 我 问 他 ： “ 您 哪儿 不 舒服 ？ ” 他 说 ： “ 我 眼睛 不 好 ， 看 不 清楚 电话 号码 。 ”`,
    ],
    en: 'Last night an elderly gentleman rang me three times, and each time he asked for Dr Li. I told him he had the wrong number. In the end I asked him, “What’s troubling you?” He said, “My eyes are bad. I can’t read phone numbers clearly.”',
    questions: [
      { type: 'truth', stem: '老 先生 想 给 谁 打电话 ？', options: ['他 的 儿子', '一 位 医生', '一 位 老师'], answer: 1,
        why: '要找李医生 = he wants to speak to Dr Li.', evidence: ['要找李医生'] },
      { type: 'inference', stem: '他 为什么 打 错 了 电话 ？', options: ['他 看 不 清楚 号码', '他 听 不 懂 中文', '他 没有 医生 的 号码'], answer: 0,
        why: 'His eyes are bad, so he misreads the number.', evidence: ['看不清楚电话号码'] },
    ],
  },
  {
    id: 'S08', unit: 0, title: '红裙子', titleEn: 'The red skirt', genre: 'story', patternIds: [],
    paragraphs: [
      '姐姐 想 买 一 条 红 裙子 。 商店 里 的 那 条 很 漂亮 ， 可是 要 八 百 块 ， 太 贵 了 ， 她 没 买 。 回 到 家 ， 妈妈 说 ： “ 你 已经 有 三 条 红 裙子 了 ！ ” 姐姐 说 ： “ 可是 都 不 是 新 的 。 ”',
    ],
    en: 'My sister wanted to buy a red skirt. The one in the shop was beautiful, but at 800 yuan it was too expensive, so she didn’t buy it. When she got home, Mum said, “You already have three red skirts!” My sister said, “But none of them are new.”',
    questions: [
      { type: 'inference', stem: '姐姐 为什么 没 买 那 条 裙子 ？', options: ['妈妈 不 同意', '颜色 不 好看', '裙子 太 贵 了'], answer: 2,
        why: '太贵了 is the reason; Mum only speaks later, at home.', evidence: ['太贵了，她没买'] },
      { type: 'inference', stem: '姐姐 现在 有 几 条 红 裙子 ？', options: ['两 条', '三 条', '四 条'], answer: 1,
        why: 'She already had three and didn’t buy another.', evidence: ['她没买', '你已经有三条红裙子了'] },
    ],
  },
  {
    id: 'S09', unit: 0, title: '七十个蛋糕', titleEn: 'Seventy cakes', genre: 'dialogue', patternIds: [],
    paragraphs: [
      '六 岁 的 弟弟 问 ： “ 爷爷 ， 您 多 大 了 ？ ” 爷爷 说 ： “ 我 七 十 岁 了 。 ” 弟弟 说 ： “ 那 您 已经 吃 了 七 十 个 生日 蛋糕 了 ， 真 好 ！ ” 爷爷 笑 着 说 ： “ 我 小 的 时候 没有 蛋糕 ， 生日 那 天 吃 的 是 面条 。 ”',
    ],
    en: 'My six-year-old brother asked, “Grandpa, how old are you?” Grandpa said, “I’m seventy.” My brother said, “Then you’ve already eaten seventy birthday cakes. How nice!” Grandpa smiled and said, “There was no cake when I was little. On my birthday I ate noodles.”',
    questions: [
      { type: 'truth', stem: '爷爷 小 的 时候 ， 生日 那 天 吃 什么 ？', options: ['面条', '蛋糕', '鸡蛋'], answer: 0,
        why: 'There was no cake then; he ate noodles.', evidence: ['生日那天吃的是面条'] },
    ],
  },
  {
    id: 'S10', unit: 0, title: '新邻居', titleEn: 'The new neighbour', genre: 'story', patternIds: [],
    paragraphs: [
      '我 家 旁边 搬 来 了 一 位 新 邻居 。 他 个子 很 高 ， 说话 的 声音 也 很 大 ， 弟弟 很 害怕 他 。 有 一 天 晚上 ， 弟弟 发烧 了 ， 妈妈 非常 担心 。 邻居 知道 以后 ， 就 来 我 家 说 ： “ 别 担心 ， 我 是 医生 。 ” 现在 ， 弟弟 一点儿 也 不 害怕 他 了 。',
    ],
    en: 'A new neighbour moved in next to us. He is tall and has a loud voice, and my little brother was scared of him. One evening my brother had a fever and Mum was very worried. When the neighbour found out, he came over and said, “Don’t worry, I’m a doctor.” Now my brother isn’t scared of him at all.',
    questions: [
      { type: 'inference', stem: '开始 的 时候 ， 弟弟 为什么 害怕 邻居 ？', options: ['邻居 是 医生', '邻居 不 喜欢 孩子', '邻居 很 高 ， 声音 很 大'], answer: 2,
        why: 'He is tall and loud. That he is a doctor only comes out later.', evidence: ['他个子很高，说话的声音也很大'] },
      { type: 'inference', stem: '那 天 晚上 ， 邻居 为什么 来 “ 我 ” 家 ？', options: ['因为 弟弟 生病 了', '因为 他 要 借 东西', '因为 他 想 跟 弟弟 玩'], answer: 0,
        why: 'My brother had a fever, and the neighbour is a doctor.', evidence: ['弟弟发烧了', '我是医生'] },
    ],
  },
  {
    id: 'S11', unit: 0, title: '第一个写完', titleEn: 'The first to finish', genre: 'story', patternIds: [],
    paragraphs: [
      '今天 有 汉语 考试 ， 题 很 简单 ， 我 很 快 就 写 完 了 。 我 第一 个 走 出 教室 ， 特别 高兴 。 后来 同学 问 我 ： “ 后面 的 题 难 吗 ？ ” 我 说 ： “ 什么 ？ 后面 还 有 题 ？ ”',
    ],
    en: 'There was a Chinese exam today. The questions were easy and I finished quickly. I was the first to walk out of the classroom and felt very pleased. Later a classmate asked me, “Were the questions at the back hard?” I said, “What? There were more questions at the back?”',
    questions: [
      { type: 'inference', stem: '“ 我 ” 为什么 第一 个 写 完 ？', options: ['“ 我 ” 在 家里 做 过 这 些 题', '“ 我 ” 没 看见 后面 的 题', '老师 帮助 了 “ 我 ”'], answer: 1,
        why: 'The last line shows I never saw the questions at the back.', evidence: ['后面还有题'] },
    ],
  },
  {
    id: 'S12', unit: 0, title: '冰箱里的蛋糕', titleEn: 'The cake in the fridge', genre: 'story', patternIds: [],
    paragraphs: [
      `${XIAO_MING} 起床 的 时候 ， 妈妈 已经 去 上班 了 。 中午 ， 妈妈 在 手机 上 告诉 他 ： “ 冰箱 里 有 米饭 和 菜 ， 还 有 一 个 蛋糕 。 蛋糕 是 给 客人 准备 的 ， 你 别 吃 ！ ”`,
      `${XIAO_MING} 回答 ： “ 对不起 ， 我 看 到 的 时候 ， 蛋糕 已经 吃 完 了 。 真 好吃 ！ ”`,
    ],
    en: 'When Xiaoming got up, Mum had already gone to work. At noon she messaged him, “There’s rice and some dishes in the fridge, and a cake too. The cake is for our guests, so don’t eat it!” Xiaoming answered, “Sorry, by the time I saw this the cake was already gone. It was delicious!”',
    questions: [
      { type: 'truth', stem: '蛋糕 是 给 谁 准备 的 ？', options: [XIAO_MING, '客人', '妈妈 的 同事'], answer: 1,
        why: '给客人准备的 = prepared for the guests.', evidence: ['蛋糕是给客人准备的'] },
      { type: 'inference', stem: '谁 吃 了 蛋糕 ？', options: [XIAO_MING, '客人', '妈妈'], answer: 0,
        why: 'He read Mum’s message too late: 蛋糕已经吃完了, and he knows how it tasted.', evidence: ['蛋糕已经吃完了'] },
    ],
  },
  // ---------------- HSK 3, units 1–12 ----------------
  {
    id: 'S13', unit: 1, title: '安静的办公室', titleEn: 'A quiet office', genre: 'diary', patternIds: [],
    paragraphs: [
      '今天 早上 ， 我 七 点 半 才 起床 ， 没 吃 早饭 就 出 门 了 。 地铁 里 人 很 少 ， 我 觉得 今天 真 不错 。 到 了 办公室 ， 我 发现 一 个 人 也 没有 ， 就 给 同事 打 了 个 电话 。 他 说 ： “ 今天 是 周末 ， 你 怎么 不 休息 ？ ”',
    ],
    en: 'This morning I didn’t get up until half past seven, and I left without breakfast. There weren’t many people on the metro, and I thought, today is going well. When I got to the office I found nobody there, so I rang a colleague. He said, “It’s the weekend. Why aren’t you taking a break?”',
    questions: [
      { type: 'inference', stem: '办公室 里 为什么 没有 人 ？', options: ['今天 是 周末', '同事 都 迟到 了', '大家 都 去 开会 了'], answer: 0,
        why: 'It’s the weekend, so nobody is at work.', evidence: ['今天是周末'] },
      { type: 'truth', stem: '“ 我 ” 是 怎么 去 办公室 的 ？', options: ['坐 出租车', '骑 自行车', '坐 地铁'], answer: 2,
        why: '地铁里人很少 — I was on the metro.', evidence: ['地铁里人很少'] },
    ],
  },
  {
    id: 'S14', unit: 1, title: '不坐电梯', titleEn: 'No more lift', genre: 'diary', patternIds: [],
    paragraphs: [
      '医生 说 我 需要 锻炼 。 我 的 办公室 在 十 层 ， 我 决定 从 今天 开始 不 坐 电梯 了 。 走 到 五 层 的 时候 ， 我 非常 累 ， 就 休息 了 一会儿 。 这 时候 ， 电梯 的 门 开 了 ， 一 个 同事 问 我 ： “ 你 去 几 层 ？ ” 我 说 ： “ 十 层 ， 谢谢 ！ ”',
    ],
    en: 'The doctor says I need more exercise. My office is on the tenth floor, so I decided to stop taking the lift from today. By the fifth floor I was very tired and rested for a while. Just then the lift doors opened and a colleague asked me, “Which floor are you going to?” I said, “The tenth, thanks!”',
    questions: [
      { type: 'inference', stem: '“ 我 ” 为什么 决定 不 坐 电梯 ？', options: ['电梯 坏 了', '“ 我 ” 需要 锻炼', '电梯 里 人 太 多'], answer: 1,
        why: 'The doctor said I need exercise.', evidence: ['医生说我需要锻炼'] },
      { type: 'inference', stem: '后来 ， “ 我 ” 是 怎么 去 十 层 的 ？', options: ['坐 电梯 去 的', '走 着 去 的'], answer: 0,
        why: 'I told my colleague “tenth floor, thanks” and got a ride up.', evidence: ['十层，谢谢'] },
    ],
  },
  {
    id: 'S15', unit: 2, title: '爸爸去散步', titleEn: 'Dad’s evening walk', genre: 'story', patternIds: [],
    paragraphs: [
      '最近 ， 爸爸 每 天 晚饭 之后 都 要 出 门 散步 ， 一 走 就 是 一 个 小时 。 妈妈 很 高兴 ， 觉得 他 开始 运动 了 。 昨天 我 跟 他 一起 去 ， 路上 经过 一 个 小 饭店 。 服务员 看见 爸爸 ， 马上 说 ： “ 您 来 了 ！ 今天 还 吃 羊肉 吗 ？ ”',
    ],
    en: 'Lately Dad goes out for a walk every day after dinner, for a whole hour at a time. Mum is pleased and thinks he has started exercising. Yesterday I went with him, and on the way we passed a little restaurant. As soon as the waiter saw Dad he said, “You’re here! Lamb again today?”',
    questions: [
      { type: 'inference', stem: '爸爸 散步 的 时候 经常 做 什么 ？', options: ['去 公园 跑步', '去 超市 买 羊肉', '去 饭店 吃 东西'], answer: 2,
        why: 'The waiter knows him, and 今天还吃羊肉吗 shows he eats there often.', evidence: ['今天还吃羊肉吗'] },
      { type: 'inference', stem: '妈妈 为什么 高兴 ？', options: ['她 觉得 爸爸 开始 运动 了', '爸爸 每 天 给 她 做 晚饭', '她 也 喜欢 散步'], answer: 0,
        why: '觉得他开始运动了 explains why she is pleased.', evidence: ['觉得他开始运动了'] },
    ],
  },
  {
    id: 'S16', unit: 3, title: '哪儿更冷', titleEn: 'Which is colder?', genre: 'story', patternIds: [],
    paragraphs: [
      '去年 冬天 ， 一 个 南方 朋友 来 北京 看 我 。 他 知道 北方 很 冷 ， 带 了 很 多 衣服 。 可是 一 进 我 家 ， 他 就 说 ： “ 怎么 这么 暖和 ？ 跟 夏天 差不多 ！ ” 他 回 家 以后 给 我 打电话 ， 说 ： “ 我 家里 比 你 家里 冷 多 了 ！ ”',
    ],
    en: 'Last winter a friend from the south came to see me in Beijing. He knew the north was cold and brought a lot of clothes. But the moment he walked into my home he said, “Why is it so warm? It’s almost like summer!” After he got home he rang me and said, “My place is much colder than yours!”',
    questions: [
      { type: 'inference', stem: '朋友 为什么 带 了 很 多 衣服 ？', options: ['他 想 在 北京 住 很 久', '他 知道 北方 很 冷', '他 要 送 给 “ 我 ”'], answer: 1,
        why: 'He expected the north to be cold.', evidence: ['他知道北方很冷'] },
      { type: 'inference', stem: '冬天 ， 谁 的 家里 更 冷 ？', options: ['朋友 的 家里', '“ 我 ” 的 家里'], answer: 0,
        why: 'The friend is speaking: 我家里比你家里冷多了 — “my place” is his.', evidence: ['我家里比你家里冷多了'] },
    ],
  },
  {
    id: 'S17', unit: 3, title: '像熊猫一样', titleEn: 'Just like a panda', genre: 'dialogue', patternIds: [],
    paragraphs: [
      '弟弟 特别 喜欢 熊猫 。 他 说 ： “ 熊猫 每 天 吃 完 就 睡觉 ， 什么 都 不 做 ， 越 胖 越 可爱 。 ” 姐姐 看 了 看 他 ， 说 ： “ 那 你 跟 熊猫 有 什么 区别 ？ ” 弟弟 想 了 想 ， 说 ： “ 有 ， 我 还 要 上学 ！ ”',
    ],
    en: 'My little brother loves pandas. He says, “Pandas just eat and sleep every day. They do nothing at all, and the fatter they are, the cuter they are.” My sister looked at him and said, “So what’s the difference between you and a panda?” He thought about it and said, “There is one. I have to go to school!”',
    questions: [
      { type: 'inference', stem: '弟弟 觉得 他 跟 熊猫 有 什么 不同 ？', options: ['熊猫 比 他 可爱', '他 没有 熊猫 胖', '他 要 上学 ， 熊猫 不 上学'], answer: 2,
        why: 'His only answer is 我还要上学.', evidence: ['我还要上学'] },
    ],
  },
  {
    id: 'S18', unit: 4, title: '丈夫做的菜', titleEn: 'Dinner by my husband', genre: 'story', patternIds: [],
    paragraphs: [
      '妻子 生日 那 天 ， 丈夫 第一 次 给 她 做 菜 。 他 做 得 很 认真 ， 做 了 两 个 小时 。 妻子 吃 了 一 口 ， 喝 了 三 杯 水 。 丈夫 紧张 地 问 ： “ 味道 怎么样 ？ ” 妻子 笑 着 说 ： “ 很 香 ， 就 是 有点儿 咸 。 明天 我们 去 饭店 吃 吧 ！ ”',
    ],
    en: 'On his wife’s birthday, a husband cooked for her for the first time. He took great care over it and spent two hours. His wife took one bite and drank three glasses of water. He asked nervously, “How does it taste?” She smiled and said, “It smells great, it’s just a little salty. Let’s eat out tomorrow!”',
    questions: [
      { type: 'inference', stem: '妻子 为什么 喝 了 三 杯 水 ？', options: ['菜 太 咸 了', '菜 太 辣 了', '天气 太 热 了'], answer: 0,
        why: 'She is being kind: 有点儿咸, but it took three glasses of water.', evidence: ['喝了三杯水', '就是有点儿咸'] },
      { type: 'truth', stem: '丈夫 以前 给 妻子 做 过 菜 吗 ？', options: ['经常 做', '没 做 过', '做 过 一 次'], answer: 1,
        why: '第一次给她做菜 = it was the first time.', evidence: ['丈夫第一次给她做菜'] },
    ],
  },
  {
    id: 'S19', unit: 4, title: '高个子小李', titleEn: 'Tall Xiao Li', genre: 'story', patternIds: [],
    paragraphs: [
      `我们 班 ${XIAO_LI} 个子 最 高 ， 大家 都 觉得 他 打篮球 一定 很 厉害 。 昨天 班 里 有 篮球 比赛 ， 他 也 参加 了 。 可是 他 跑 得 很 慢 ， 跳 得 也 不 高 。 比赛 结束 以后 ， 我 问 他 ： “ 你 平时 不 打篮球 吗 ？ ” 他 说 ： “ 不 打 ， 我 喜欢 画 画儿 。 ”`,
    ],
    en: 'Xiao Li is the tallest in our class, and everyone thinks he must be great at basketball. Yesterday our class had a basketball game and he took part. But he ran slowly and couldn’t jump very high either. After the game I asked him, “Don’t you usually play basketball?” He said, “No. I like painting.”',
    questions: [
      { type: 'inference', stem: `大家 为什么 觉得 ${XIAO_LI} 打篮球 很 厉害 ？`, options: ['他 跳 得 很 高', '他 每 天 都 练习', '他 个子 很 高'], answer: 2,
        why: 'They judged by his height; in the game he could not jump high.', evidence: ['个子最高'] },
      { type: 'truth', stem: `${XIAO_LI} 喜欢 做 什么 ？`, options: ['跑步', '画 画儿', '打篮球'], answer: 1,
        why: '我喜欢画画儿.', evidence: ['我喜欢画画儿'] },
    ],
  },
  {
    id: 'S20', unit: 5, title: '找钥匙', titleEn: 'Looking for the key', genre: 'story', patternIds: [],
    paragraphs: [
      '昨天 放学 回 到 家 门口 ， 我 发现 钥匙 不 见 了 。 我 打开 书包 找 ， 课本 、 本子 和 笔 都 在 ， 就 是 没有 钥匙 。 我 在 门口 等 了 半天 ， 爸爸 才 回来 。 他 看 了 看 门 ， 说 ： “ 你 的 钥匙 就 在 门 上 啊 ！ ”',
    ],
    en: 'Yesterday when I got back to our front door after school, I found my key was gone. I opened my schoolbag to look. My textbooks, notebooks and pens were all there, just not the key. I waited at the door for ages before Dad came home. He looked at the door and said, “Your key is right there in the door!”',
    questions: [
      { type: 'inference', stem: '“ 我 ” 为什么 在 门口 等 爸爸 ？', options: ['爸爸 让 “ 我 ” 等 他', '“ 我 ” 找 不 到 钥匙', '“ 我 ” 要 跟 爸爸 去 散步'], answer: 1,
        why: 'Without the key I couldn’t get in.', evidence: ['我发现钥匙不见了'] },
      { type: 'truth', stem: '钥匙 其实 在 哪儿 ？', options: ['在 门 上', '在 书包 里', '在 爸爸 那儿'], answer: 0,
        why: '就在门上 = right there in the door.', evidence: ['你的钥匙就在门上啊'] },
    ],
  },
  {
    id: 'S21', unit: 5, title: '妈妈寄来的箱子', titleEn: 'A box from Mum', genre: 'story', patternIds: [],
    paragraphs: [
      '我 在 北京 上 大学 。 上 个 星期 ， 妈妈 给 我 寄 了 一 个 箱子 ， 非常 重 。 我 打开 一 看 ， 都 是 苹果 。 我 打电话 问 她 ： “ 北京 也 有 苹果 啊 ， 您 为什么 要 寄 ？ ” 妈妈 说 ： “ 家里 的 更 甜 。 ” 我 吃 了 一 个 ， 真 的 很 甜 。',
    ],
    en: 'I’m at university in Beijing. Last week Mum posted me a box, a very heavy one. I opened it and it was full of apples. I rang her and asked, “There are apples in Beijing too. Why send them?” Mum said, “The ones from home are sweeter.” I ate one, and it really was sweet.',
    questions: [
      { type: 'inference', stem: '妈妈 为什么 要 寄 苹果 ？', options: ['北京 没有 苹果', '北京 的 苹果 太 贵 了', '她 觉得 家里 的 苹果 更 甜'], answer: 2,
        why: '家里的更甜 — 的 stands for the apples from home.', evidence: ['家里的更甜'] },
      { type: 'truth', stem: '“ 我 ” 现在 在 哪儿 上学 ？', options: ['在 北京', '在 外国', '在 妈妈 家 附近'], answer: 0,
        why: '我在北京上大学.', evidence: ['我在北京上大学'] },
    ],
  },
  {
    id: 'S22', unit: 6, title: '树上的猫咪', titleEn: 'The cat in the tree', genre: 'story', patternIds: [],
    paragraphs: [
      '花园 里 有 一 只 猫咪 爬 到 了 树 上 。 弟弟 担心 它 下 不 来 ， 就 爬 上去 帮 它 。 可是 他 刚 爬 上去 ， 猫咪 就 自己 跳 下来 ， 跑 了 。 现在 ， 下 不 来 的 是 弟弟 。',
    ],
    en: 'In the garden, a cat climbed up a tree. My little brother was worried it couldn’t get down, so he climbed up to help it. But he had only just got up there when the cat jumped down by itself and ran off. Now the one who can’t get down is my brother.',
    questions: [
      { type: 'inference', stem: '现在 谁 在 树 上 ？', options: ['猫咪', '弟弟', '弟弟 和 猫咪'], answer: 1,
        why: 'The cat jumped down and ran off; 下不来的是弟弟.', evidence: ['猫咪就自己跳下来，跑了', '下不来的是弟弟'] },
      { type: 'truth', stem: '猫咪 是 怎么 下来 的 ？', options: ['自己 跳 下来 的', '弟弟 抱 下来 的', '从 树 上 掉 下来 的'], answer: 0,
        why: '自己跳下来 = jumped down by itself.', evidence: ['猫咪就自己跳下来'] },
    ],
  },
  {
    id: 'S23', unit: 6, title: '门口的小狗', titleEn: 'The dog at the door', genre: 'story', patternIds: [],
    paragraphs: [
      '我 第一 次 去 同学 家 玩 ， 不 知道 是 哪 个 门 。 我 给 她 打电话 ， 她 说 ： “ 门口 躺 着 一 只 小狗 的 就 是 我 家 。 ” 我 找 了 半天 ， 也 没 看见 小狗 。 后来 ， 对面 的 门 突然 开 了 ， 同学 走 了 出来 ， 小狗 就 跟 在 她 后面 。',
    ],
    en: 'It was my first time visiting a classmate at home, and I didn’t know which door was hers. I rang her and she said, “Mine is the one with a little dog lying at the door.” I looked for ages but saw no dog. Then the door across from me suddenly opened and my classmate came out, with the dog right behind her.',
    questions: [
      { type: 'inference', stem: '“ 我 ” 为什么 找 不 到 同学 的 家 ？', options: ['小狗 不 在 门口', '同学 没 接 电话', '“ 我 ” 忘 了 地址'], answer: 0,
        why: 'I was looking for a dog at the door, but it had gone inside.', evidence: ['也没看见小狗', '小狗就跟在她后面'] },
    ],
  },
  {
    id: 'S24', unit: 7, title: '这次不迟到', titleEn: 'Not late this time', genre: 'story', patternIds: [],
    paragraphs: [
      `${XIAO_WANG} 总是 迟到 。 这 次 坐 飞机 去 旅游 ， 他 提前 四 个 小时 就 到 了 机场 。 他 想 ： “ 时间 还 早 ， 肯定 来得及 。 ” 他 坐 在 椅子 上 听 音乐 ， 听 着 听 着 就 睡 着@zhe_asp=zháo 了 。 他 睡 了 五 个 小时 ， 飞机 早 就 飞 走 了 。`,
    ],
    en: 'Xiao Wang is always late. This time he was flying off on holiday, and he got to the airport four hours early. He thought, “It’s still early. I’ll definitely make it.” He sat in a chair listening to music, and before he knew it he fell asleep. He slept for five hours, and by then the plane was long gone.',
    questions: [
      { type: 'inference', stem: `${XIAO_WANG} 为什么 没 坐 上 飞机 ？`, options: ['他 到 得 太 晚 了', '他 忘 了 带 护照', '他 在 机场 睡 着@zhe_asp=zháo 了'], answer: 2,
        why: 'He arrived early but slept through his flight.', evidence: ['听着听着就睡着了', '飞机早就飞走了'] },
      { type: 'truth', stem: `这 次 ， ${XIAO_WANG} 到 机场 到 得 早 吗 ？`, options: ['很 早', '很 晚'], answer: 0,
        why: '提前四个小时就到了 = he was four hours early.', evidence: ['他提前四个小时就到了机场'] },
    ],
  },
  {
    id: 'S25', unit: 7, title: '谁请客', titleEn: 'Who’s paying?', genre: 'story', patternIds: [],
    paragraphs: [
      `昨天 ${XIAO_LI} 说 要 请客 ， 我们 就 去 吃 了 羊肉 。 吃 完 饭 ， 他 打开 包 ， 发现 没 带 钱包 ， 手机 也 忘 在 办公室 了 。 我 笑 着 说 ： “ 没关系 ， 今天 我 请 你 。 可是 下 次 ， 你 必须 请 我 两 次 ！ ”`,
    ],
    en: 'Yesterday Xiao Li said dinner was on him, so we went for lamb. When we finished, he opened his bag and found he hadn’t brought his wallet, and he had left his phone at the office too. I laughed and said, “It’s fine, today’s on me. But next time you have to treat me twice!”',
    questions: [
      { type: 'inference', stem: '昨天 是 谁 请客 的 ？', options: [XIAO_LI, '“ 我 ”', '其他 同事'], answer: 1,
        why: 'Xiao Li meant to pay, but in the end 今天我请你.', evidence: ['今天我请你'] },
      { type: 'truth', stem: `${XIAO_LI} 的 手机 在 哪儿 ？`, options: ['在 办公室', '在 包 里', '在 饭店'], answer: 0,
        why: '忘在办公室了 = left at the office.', evidence: ['手机也忘在办公室了'] },
    ],
  },
  {
    id: 'S26', unit: 8, title: '爸爸煮饺子', titleEn: 'Dad boils dumplings', genre: 'story', patternIds: [],
    paragraphs: [
      '妈妈 不 在 家 ， 爸爸 决定 自己 煮 饺子 。 他 把 饺子 放 进 水 里 ， 就 去 客厅 看 电视 了 。 看 完 电视 ， 他 才 想 起来 厨房 里 还 煮 着 饺子 。 晚上 妈妈 回来 ， 看 了 看 桌子 上 的 碗 ， 问 ： “ 这 是 什么 汤 ？ ” 爸爸 说 ： “ 这 是 饺子 。 ”',
    ],
    en: 'Mum was out, so Dad decided to boil some dumplings himself. He put them in the water and went to the living room to watch TV. Only when he had finished watching did he remember the dumplings still boiling in the kitchen. When Mum came home in the evening, she looked at the bowl on the table and asked, “What soup is this?” Dad said, “Those are dumplings.”',
    questions: [
      { type: 'inference', stem: '妈妈 为什么 觉得 那 是 汤 ？', options: ['爸爸 忘 了 放 盐', '爸爸 做 了 西红柿 鸡蛋 汤', '饺子 煮 得 太 久 了'], answer: 2,
        why: 'They boiled through a whole TV programme and fell apart.', evidence: ['他才想起来厨房里还煮着饺子', '这是饺子'] },
      { type: 'truth', stem: '煮 饺子 的 时候 ， 爸爸 在 哪儿 ？', options: ['在 客厅', '在 厨房', '在 阳台'], answer: 0,
        why: 'He went to the living room to watch TV.', evidence: ['就去客厅看电视了'] },
    ],
  },
  {
    id: 'S27', unit: 9, title: '小偷留的话', titleEn: 'A note from the thief', genre: 'story', patternIds: [],
    paragraphs: [
      '我 的 自行车 又 旧 又 破 ， 可是 上 个 星期 被 偷 了 。 两 天 以后 ， 我 发现 它 就 停 在 楼下 ， 车 上 还 有 一 张 纸 。 纸 上 写 着 ： “ 你 的 车 太 破 了 ， 骑 得 我 腿 疼 ， 还@huan2 给 你 吧 。 ” 我 看 完 以后 ， 又 生气 又 想 笑 。',
    ],
    en: 'My bike is old and falling apart, but last week it got stolen. Two days later I found it parked downstairs, with a piece of paper on it. The note said, “Your bike is in terrible shape. Riding it made my legs hurt. You can have it back.” When I had read it, I was angry and wanted to laugh at the same time.',
    questions: [
      { type: 'inference', stem: '小偷 为什么 不 要 这 辆 自行车 了 ？', options: ['他 被 警察 抓 了', '车 太 破 了 ， 不 好 骑', '他 又 偷 了 一 辆 新 的'], answer: 1,
        why: 'The note says the bike is so bad his legs hurt.', evidence: ['你的车太破了，骑得我腿疼'] },
      { type: 'truth', stem: '两 天 以后 ， 自行车 在 哪儿 ？', options: ['在 楼下', '在 警察 那儿', '在 小偷 家里'], answer: 0,
        why: '它就停在楼下 = it was parked right downstairs.', evidence: ['我发现它就停在楼下'] },
    ],
  },
  {
    id: 'S28', unit: 10, title: '姐姐在减肥', titleEn: 'My sister’s diet', genre: 'story', patternIds: [],
    paragraphs: [
      '姐姐 最近 在 减肥 ， 晚上 除了 蔬菜 ， 什么 都 不 吃 。 昨天 晚上 十 点 ， 有 人 来 送 外卖 ， 是 一 大 碗 牛肉 面条 。 姐姐 说 ： “ 你 肯定 送 错 了 。 ” 那 个 人 看 了 看 手机 ， 说 ： “ 没 送 错 啊 ， 名字 和 电话 号码 都 是 您 的 。 ”',
    ],
    en: 'My sister has been on a diet lately. In the evening she eats nothing but vegetables. At ten last night someone came with a takeaway, a big bowl of beef noodles. My sister said, “You must have the wrong address.” The man looked at his phone and said, “No mistake. It’s your name and your phone number.”',
    questions: [
      { type: 'inference', stem: '牛肉 面条 其实 是 谁 要 的 ？', options: ['邻居', '送 外卖 的 人', '姐姐'], answer: 2,
        why: 'The order has her own name and number on it.', evidence: ['名字和电话号码都是您的'] },
      { type: 'truth', stem: '减肥 的 时候 ， 姐姐 晚上 可以 吃 什么 ？', options: ['牛肉', '蔬菜', '面条'], answer: 1,
        why: '除了蔬菜，什么都不吃 = nothing except vegetables.', evidence: ['晚上除了蔬菜，什么都不吃'] },
    ],
  },
  {
    id: 'S29', unit: 11, title: '怎么节约时间', titleEn: 'How to save time', genre: 'story', patternIds: [],
    paragraphs: [
      '今天 公司 开会 ， 讨论 怎么 节约 时间 。 每 个 人 的 看法 都 不 一样 ， 会议 开 了 三 个 小时 还 没 结束 。 最后 ， 经理 问 新 来 的 同事 有 什么 建议 。 他 说 ： “ 我 建议 以后 少 开会 。 ”',
    ],
    en: 'Today we had a meeting at work about how to save time. Everyone had a different view, and after three hours the meeting still wasn’t over. Finally the manager asked the new colleague whether he had any suggestions. He said, “I suggest we have fewer meetings.”',
    questions: [
      { type: 'truth', stem: '新 同事 有 什么 建议 ？', options: ['少 开会', '早 一点儿 上班', '多 请 几 个 人'], answer: 0,
        why: '以后少开会 = fewer meetings from now on.', evidence: ['我建议以后少开会'] },
      { type: 'inference', stem: '会议 为什么 开 了 很 久 ？', options: ['经理 来 晚 了', '大家 的 看法 不 一样', '新 同事 说 得 太 多 了'], answer: 1,
        why: 'Everyone had a different view, so it dragged on.', evidence: ['每个人的看法都不一样'] },
    ],
  },
  {
    id: 'S30', unit: 12, title: '奶奶的红包', titleEn: 'Grandma’s red envelope', genre: 'story', patternIds: [],
    paragraphs: [
      '小时候 ， 我 最 喜欢 过年 ， 因为 奶奶 会 给 我 红包 。 长大 以后 ， 我 去 了 一 个 很 远 的 城市 工作 ， 每 年 春节 才 回 一 次 老家 。 去年 春节 ， 我 给 了 奶奶 一 个 大 红包 。 奶奶 很 高兴 ， 可是 她 也 给 了 我 一 个 。 她 说 ： “ 在 奶奶 这儿 ， 你 永远 是 小孩儿 。 ”',
    ],
    en: 'When I was little, New Year was my favourite time, because Grandma would give me a red envelope. After I grew up I went to work in a city far away, and I only get back to my hometown once a year, at Spring Festival. Last Spring Festival I gave Grandma a big red envelope. She was very happy, but she gave me one too. She said, “With Grandma, you’ll always be a child.”',
    questions: [
      { type: 'inference', stem: '去年 春节 ， 奶奶 为什么 也 给 “ 我 ” 红包 ？', options: ['“ 我 ” 没有 工作', '她 觉得 “ 我 ” 永远 是 孩子', '她 觉得 “ 我 ” 给 得 太 少'], answer: 1,
        why: 'To her, 你永远是小孩儿.', evidence: ['你永远是小孩儿'] },
      { type: 'truth', stem: '“ 我 ” 现在 多 久 回 一 次 老家 ？', options: ['每 个 月 一 次', '每 个 周末 一 次', '一 年 一 次'], answer: 2,
        why: '每年春节才回一次 = only once a year.', evidence: ['每年春节才回一次老家'] },
    ],
  },
  ...shortReads2,
];
