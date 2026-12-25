import type { PassageSrc } from './authoring';

// Short reads S31–S50; same rules as short-reads.ts.

const XIAO_WANG = '#小王=XiǎoWáng=Xiao_Wang';
const XIAO_MING = '#小明=Xiǎomíng=Xiaoming';

export const shortReads2: PassageSrc[] = [
  // ---------------- HSK 1–2 ----------------
  {
    id: 'S31', unit: 0, title: '爸爸的爱好', titleEn: 'Dad’s hobby', genre: 'story', patternIds: [],
    paragraphs: [
      '爸爸 有 一 个 爱好 ： 洗澡 的 时候 唱歌 。 他 觉得 自己 的 声音 特别 好听 。 昨天 ， 邻居 问 他 ： “ 您 每 天 几 点 洗澡 ？ ” 爸爸 很 高兴 ， 说 ： “ 九 点 。 ” 邻居 说 ： “ 好 ， 那 我 九 点 去 跑步 。 ”',
    ],
    en: 'Dad has a hobby: singing in the shower. He thinks he has a wonderful voice. Yesterday a neighbour asked him, “What time do you have your shower every day?” Dad was pleased and said, “Nine o’clock.” The neighbour said, “Right, then I’ll go running at nine.”',
    questions: [
      { type: 'inference', stem: '邻居 为什么 要 九 点 去 跑步 ？', options: ['他 想 跟 爸爸 一起 运动', '他 不 想 听 爸爸 唱歌', '他 九 点 要 去 上班'], answer: 1,
        why: 'Nine is when Dad sings in the shower, so the neighbour goes out.', evidence: ['洗澡的时候唱歌', '那我九点去跑步'] },
      { type: 'truth', stem: '爸爸 觉得 自己 的 声音 怎么样 ？', options: ['很 好听', '太 小 了', '不 好听'], answer: 0,
        why: '特别好听 = especially nice to listen to.', evidence: ['他觉得自己的声音特别好听'] },
    ],
  },
  {
    id: 'S32', unit: 0, title: '教爷爷用手机', titleEn: 'Teaching Grandpa to use a phone', genre: 'story', patternIds: [],
    paragraphs: [
      '爷爷 买 了 一 个 新 手机 ， 让 我 教 他 用 。 我 教 了 三 次 ， 他 都 没 学 会 。 我 说 ： “ 爷爷 ， 这 个 很 简单 啊 ！ ” 爷爷 笑 着 说 ： “ 你 小 的 时候 ， 我 教 你 用 筷子 ， 教 了 一 年 。 ” 我 想 了 想 ， 说 ： “ 爷爷 ， 我 再 教 您 一 次 。 ”',
    ],
    en: 'Grandpa bought a new phone and asked me to teach him to use it. I showed him three times, and he still couldn’t do it. I said, “Grandpa, it’s really simple!” He smiled and said, “When you were little, I taught you to use chopsticks. It took a year.” I thought for a moment and said, “Grandpa, let me show you once more.”',
    questions: [
      { type: 'truth', stem: '爷爷 教 “ 我 ” 用 筷子 ， 教 了 多 长 时间 ？', options: ['三 天', '一 个 星期', '一 年'], answer: 2,
        why: '教了一年 = he spent a year teaching me.', evidence: ['我教你用筷子，教了一年'] },
      { type: 'inference', stem: '后来 “ 我 ” 为什么 要 再 教 一 次 ？', options: ['爷爷 教 “ 我 ” 的 时候 也 教 了 很 久', '爷爷 买 了 一 个 新 手机', '爷爷 生气 了'], answer: 0,
        why: 'He was patient with me for a year, so I can be patient too.', evidence: ['我教你用筷子，教了一年', '我再教您一次'] },
    ],
  },
  {
    id: 'S33', unit: 0, title: '老照片', titleEn: 'The old photo', genre: 'story', patternIds: [],
    paragraphs: [
      '奶奶 家 有 一 张 老 照片 。 照片 上 的 女 孩子 头发 很 长 ， 眼睛 很 大 。 我 问 奶奶 ： “ 她 真 漂亮 ， 她 是 谁 ？ ” 奶奶 笑 着 说 ： “ 你 爷爷 第一 次 看见 我 的 时候 ， 也 问 了 别人 这 个 问题 。 ”',
    ],
    en: 'There’s an old photo at Grandma’s home. The girl in it has long hair and big eyes. I asked Grandma, “She’s so pretty. Who is she?” Grandma smiled and said, “The first time your grandpa saw me, he asked someone the same question.”',
    questions: [
      { type: 'inference', stem: '照片 上 的 女 孩子 是 谁 ？', options: ['妈妈', '奶奶', '奶奶 的 妹妹'], answer: 1,
        why: 'Grandma answers with 看见我: the girl is her.', evidence: ['你爷爷第一次看见我的时候'] },
      { type: 'inference', stem: '爷爷 第一 次 看见 奶奶 的 时候 ， 想 知道 什么 ？', options: ['她 是 谁', '她 多 大', '她 住 在 哪儿'], answer: 0,
        why: '这个问题 is the question I had just asked: 她是谁？', evidence: ['她是谁', '也问了别人这个问题'] },
    ],
  },
  {
    id: 'S34', unit: 0, title: '一样的作业', titleEn: 'The same homework', genre: 'dialogue', patternIds: [],
    paragraphs: [
      `老师 问 ${XIAO_MING} ： “ 你 的 作业 为什么 跟 ${XIAO_WANG} 的 一样 ？ ” ${XIAO_MING} 说 ： “ 因为 题 一样 。 ” 老师 说 ： “ 可是 你们 错 的 地方 也 一样 。 ” ${XIAO_MING} 想 了 想 ， 说 ： “ 因为 我们 的 老师 也 一样 。 ”`,
    ],
    en: 'The teacher asked Xiaoming, “Why is your homework the same as Xiao Wang’s?” Xiaoming said, “Because the questions are the same.” The teacher said, “But your mistakes are the same too.” Xiaoming thought about it and said, “Because our teacher is the same too.”',
    questions: [
      { type: 'inference', stem: `老师 觉得 ${XIAO_MING} 的 作业 有 什么 问题 ？`, options: ['他 没 写 完', '字 不 好看', '不 是 他 自己 做 的'], answer: 2,
        why: 'Even the mistakes match, so it looks copied.', evidence: ['你们错的地方也一样'] },
    ],
  },
  {
    id: 'S35', unit: 0, title: '弟弟生病了', titleEn: 'My brother is ill', genre: 'story', patternIds: [],
    paragraphs: [
      '早上 ， 弟弟 说 他 生病 了 ， 不 能 去 学校 。 妈妈 说 ： “ 好 ， 那 你 今天 在 家 休息 。 可是 生病 的 人 不 能 看 电视 ， 也 不 能 玩 游戏 。 ” 弟弟 想 了 想 ， 说 ： “ 妈妈 ， 我 已经 好 了 ， 现在 就 去 学校 ！ ”',
    ],
    en: 'This morning my little brother said he was ill and couldn’t go to school. Mum said, “All right, stay at home and rest today. But people who are ill can’t watch TV, and they can’t play games.” He thought about it and said, “Mum, I’m better now. I’m off to school!”',
    questions: [
      { type: 'inference', stem: '弟弟 真 的 生病 了 吗 ？', options: ['没有 ， 他 是 想 在 家 玩', '生病 了 ， 他 发烧 了', '生病 了 ， 他 要 去 医院'], answer: 0,
        why: 'He gets well as soon as TV and games are off the table.', evidence: ['不能看电视，也不能玩游戏', '我已经好了'] },
      { type: 'truth', stem: '妈妈 说 ， 生病 的 人 不 能 做 什么 ？', options: ['吃 东西', '玩 游戏', '睡觉'], answer: 1,
        why: '也不能玩游戏 = and can’t play games either.', evidence: ['也不能玩游戏'] },
    ],
  },
  {
    id: 'S36', unit: 0, title: '爸爸不在家', titleEn: 'Dad’s not home', genre: 'story', patternIds: [],
    paragraphs: [
      '星期 天 ， 爸爸 想 在 家 睡觉 ， 不 想 接 电话 。 他 的 同事 打 来 电话 ， 是 五 岁 的 妹妹 接 的 。 同事 问 ： “ 你 爸爸 在 家 吗 ？ ” 妹妹 说 ： “ 请 等 一下 ， 我 去 问 问 他 。 ” 很 快 ， 她 告诉 同事 ： “ 我 爸爸 说 他 不 在 家 。 ”',
    ],
    en: 'On Sunday, Dad wanted to sleep at home and didn’t want to take any calls. A colleague of his rang, and my five-year-old sister answered. The colleague asked, “Is your dad at home?” She said, “One moment, please. I’ll go and ask him.” Soon she told the colleague, “My dad says he’s not at home.”',
    questions: [
      { type: 'inference', stem: '爸爸 现在 在 哪儿 ？', options: ['在 公司', '在 同事 家', '在 家里'], answer: 2,
        why: 'My sister has just asked him, so he must be at home.', evidence: ['爸爸想在家睡觉', '我去问问他'] },
      { type: 'truth', stem: '电话 是 谁 打 来 的 ？', options: ['爸爸 的 同事', '妹妹 的 老师', '妈妈'], answer: 0,
        why: '他的同事打来电话 = his colleague rang.', evidence: ['他的同事打来电话'] },
    ],
  },
  // ---------------- HSK 3, units 1–12 ----------------
  {
    id: 'S37', unit: 1, title: '打扫房间', titleEn: 'Cleaning my room', genre: 'diary', patternIds: [],
    paragraphs: [
      '周末 ， 妈妈 让 我 打扫 房间 。 我 刚 开始 打扫 ， 就 发现 了 自己 一 年级 的 作业 ， 字 很 大 ， 错 字 也 很 多 。 妈妈 听 见 我 在 笑 ， 就 来 看 我 在 做 什么 。 我们 坐 在 一起 ， 看 了 一 个 下午 。 晚上 爸爸 问 ： “ 你们 不 是 要 打扫 房间 吗 ？ ”',
    ],
    en: 'At the weekend Mum told me to clean my room. I had only just started when I found my homework from Year One. The characters were huge, and lots of them were wrong. Mum heard me laughing and came to see what I was doing. We sat together and looked through it all afternoon. In the evening Dad asked, “Weren’t you going to clean the room?”',
    questions: [
      { type: 'truth', stem: '“ 我 ” 发现 了 什么 ？', options: ['爸爸 的 信', '一 年级 的 作业', '妈妈 的 照片'], answer: 1,
        why: '一年级的作业 = homework from the first year of school.', evidence: ['就发现了自己一年级的作业'] },
      { type: 'inference', stem: '房间 打扫 完 了 吗 ？', options: ['打扫 完 了', '没 打扫 完'], answer: 1,
        why: 'We spent the whole afternoon looking at old homework.', evidence: ['我们坐在一起，看了一个下午', '你们不是要打扫房间吗'] },
    ],
  },
  {
    id: 'S38', unit: 1, title: '十点睡觉', titleEn: 'In bed by ten', genre: 'diary', patternIds: [],
    paragraphs: [
      '最近 我 每 天 都 很 晚 才 睡觉 。 昨天 我 决定 ， 以后 每 天 十 点 睡觉 。 晚上 十 点 ， 我 关 了 灯 ， 可是 一点儿 也 不 想 睡觉 ， 就 在 手机 上 找 办法 。 找 到 一 个 好 办法 的 时候 ， 已经 一 点 半 了 。 那 个 办法 是 ： “ 睡觉 以前 别 看 手机 。 ”',
    ],
    en: 'Lately I’ve been going to bed very late every night. Yesterday I decided that from now on I would go to bed at ten every night. At ten o’clock I turned off the light, but I wasn’t sleepy at all, so I looked for a solution on my phone. By the time I found a good one, it was half past one. It said, “Don’t look at your phone before bed.”',
    questions: [
      { type: 'truth', stem: '“ 我 ” 是 几 点 找 到 办法 的 ？', options: ['十 点', '十 点 半', '一 点 半'], answer: 2,
        why: '已经一点半了 = it was already half past one.', evidence: ['已经一点半了'] },
      { type: 'inference', stem: '昨天 “ 我 ” 为什么 很 晚 还 没 睡觉 ？', options: ['“ 我 ” 在 看 手机', '“ 我 ” 在 办公室 工作', '房间 里 不 安静'], answer: 0,
        why: 'I was searching on my phone, which is just what the advice warns against.', evidence: ['就在手机上找办法', '睡觉以前别看手机'] },
    ],
  },
  {
    id: 'S39', unit: 2, title: '跟爷爷爬山', titleEn: 'Up the mountain with Grandpa', genre: 'story', patternIds: [],
    paragraphs: [
      '周末 ， 我 跟 爷爷 一起 去 爬山 。 我 担心 他 太 累 ， 就 一直 说 ： “ 爷爷 ， 慢 一点儿 ， 别 着急 。 ” 一 个 小时 之后 ， 我 累 得 不 想 说话 了 ， 爷爷 还 走 得 很 快 。 最后 ， 他 站 在 前面 等 我 ， 笑 着 说 ： “ 慢 一点儿 ， 别 着急 ！ ”',
    ],
    en: 'At the weekend I went up a mountain with Grandpa. I was worried he would get too tired, so I kept saying, “Take it slowly, Grandpa. There’s no hurry.” An hour later I was too tired to talk, and Grandpa was still walking fast. In the end he stood up ahead waiting for me, smiled and said, “Take it slowly. There’s no hurry!”',
    questions: [
      { type: 'inference', stem: '一 个 小时 之后 ， 谁 累 得 不 想 说话 了 ？', options: ['爷爷', '“ 我 ”'], answer: 1,
        why: 'I was too tired to talk while Grandpa was still going fast.', evidence: ['我累得不想说话了，爷爷还走得很快'] },
      { type: 'inference', stem: '开始 的 时候 ， “ 我 ” 为什么 让 爷爷 慢 一点儿 ？', options: ['“ 我 ” 担心 他 太 累', '“ 我 ” 想 看 花', '路上 人 很 多'], answer: 0,
        why: '我担心他太累 is the reason.', evidence: ['我担心他太累'] },
    ],
  },
  {
    id: 'S40', unit: 2, title: '星期六的计划', titleEn: 'Saturday’s plan', genre: 'diary', patternIds: [],
    paragraphs: [
      '我 平时 总是 很 忙 ， 觉得 自己 需要 一 个 计划 。 星期 六 早上 ， 我 开始 写 计划 ， 几 点 起床 、 几 点 运动 、 几 点 学习 ， 都 安排 好 了 。 写 完 之后 ， 我 又 认真 检查 了 两 遍 。 计划 上 写 着 ： “ 星期 六 上午 ， 学习 汉语 。 ” 我 一 看 手表 ， 已经 下午 两 点 了 。',
    ],
    en: 'I’m always busy, and I felt I needed a plan. On Saturday morning I started writing one: when to get up, when to exercise, when to study. It was all arranged. When I had finished, I checked it carefully twice more. The plan said, “Saturday morning: study Chinese.” I looked at my watch. It was already two in the afternoon.',
    questions: [
      { type: 'inference', stem: '星期 六 上午 ， “ 我 ” 做 了 什么 ？', options: ['学习 汉语', '写 计划', '跑步'], answer: 1,
        why: 'Writing the plan used up the time set aside for Chinese.', evidence: ['我开始写计划', '已经下午两点了'] },
      { type: 'truth', stem: '写 完 计划 之后 ， “ 我 ” 又 做 了 什么 ？', options: ['吃 午饭', '出 门 散步', '检查 了 两 遍'], answer: 2,
        why: '又认真检查了两遍 = checked it carefully twice more.', evidence: ['我又认真检查了两遍'] },
    ],
  },
  {
    id: 'S41', unit: 3, title: '跟爸爸一样高', titleEn: 'As tall as Dad', genre: 'story', patternIds: [],
    paragraphs: [
      '弟弟 问 爸爸 ： “ 我 什么 时候 能 跟 你 一样 高 ？ ” 爸爸 说 ： “ 多 吃 饭 ， 你 就 会 越来越 高 。 ” 那 天 晚上 ， 弟弟 吃 了 三 碗 米饭 ， 比 爸爸 吃 得 还 多 。 吃 完 以后 ， 他 马上 站 到 爸爸 旁边 ， 问 ： “ 现在 差不多 了 吧 ？ ”',
    ],
    en: 'My little brother asked Dad, “When will I be as tall as you?” Dad said, “Eat plenty and you’ll get taller and taller.” That evening my brother ate three bowls of rice, even more than Dad. As soon as he had finished, he went and stood next to Dad and asked, “Am I nearly there now?”',
    questions: [
      { type: 'inference', stem: '弟弟 为什么 吃 了 三 碗 米饭 ？', options: ['他 想 跟 爸爸 一样 高', '他 没 吃 午饭', '米饭 特别 好吃'], answer: 0,
        why: 'Dad told him that eating more would make him taller.', evidence: ['多吃饭，你就会越来越高'] },
      { type: 'truth', stem: '那 天 晚上 ， 谁 吃 得 更 多 ？', options: ['爸爸', '弟弟', '他们 吃 得 一样 多'], answer: 1,
        why: '比爸爸吃得还多 = he ate even more than Dad.', evidence: ['比爸爸吃得还多'] },
    ],
  },
  {
    id: 'S42', unit: 3, title: '越旧越舒服', titleEn: 'The older, the comfier', genre: 'dialogue', patternIds: [],
    paragraphs: [
      '爸爸 有 一 件 旧 衬衫 ， 年纪 比 我 还 大 。 妈妈 让 他 换 一 件 新 的 ， 他 说 ： “ 不 换 ， 越 旧 越 舒服 。 ” 昨天 ， 爸爸 说 他 的 手机 太 旧 了 ， 想 买 一 个 新 的 。 妈妈 笑 着 说 ： “ 不 买 ， 越 旧 越 舒服 ！ ”',
    ],
    en: 'Dad has an old shirt that’s even older than I am. Mum told him to get a new one, and he said, “No, the older it is, the more comfortable it is.” Yesterday Dad said his phone was too old and he wanted a new one. Mum smiled and said, “No, the older it is, the more comfortable it is!”',
    questions: [
      { type: 'truth', stem: '昨天 ， 爸爸 想 买 什么 ？', options: ['新 衬衫', '新 电脑', '新 手机'], answer: 2,
        why: 'He said his phone was too old.', evidence: ['爸爸说他的手机太旧了，想买一个新的'] },
      { type: 'inference', stem: '妈妈 为什么 说 “ 越 旧 越 舒服 ” ？', options: ['她 也 喜欢 旧 手机', '爸爸 以前 也 是 这么 说 的', '新 手机 太 贵 了'], answer: 1,
        why: 'She is giving Dad’s own words back to him.', evidence: ['不换，越旧越舒服', '不买，越旧越舒服'] },
    ],
  },
  {
    id: 'S43', unit: 4, title: '妹妹画妈妈', titleEn: 'A picture of Mum', genre: 'story', patternIds: [],
    paragraphs: [
      '妹妹 画 了 一 张 画儿 ， 画 的 是 妈妈 。 画儿 上 的 妈妈 很 漂亮 ， 可是 耳朵 特别 大 ， 嘴 特别 小 。 爸爸 问 她 为什么 这么 画 。 妹妹 说 ： “ 耳朵 大 ， 就 能 听 见 我 说话 ； 嘴 小 ， 就 不 会 总是 说 我 了 。 ” 妈妈 看 着 画儿 ， 一直 没 说话 。',
    ],
    en: 'My little sister drew a picture of Mum. Mum looks pretty in it, but her ears are huge and her mouth is tiny. Dad asked why she had drawn her like that. My sister said, “With big ears she can hear me when I talk, and with a small mouth she won’t tell me off all the time.” Mum looked at the picture and didn’t say a word.',
    questions: [
      { type: 'inference', stem: '妹妹 希望 妈妈 怎么样 ？', options: ['多 听 她 说话 ， 少 说 她', '多 教 她 画 画儿', '更 漂亮 一点儿'], answer: 0,
        why: 'Big ears to listen, a small mouth to scold less. 说我 here = tell me off.', evidence: ['就能听见我说话', '就不会总是说我了'] },
      { type: 'truth', stem: '画儿 上 的 妈妈 是 什么 样子 ？', options: ['眼睛 很 小', '鼻子 很 大', '耳朵 很 大'], answer: 2,
        why: '耳朵特别大，嘴特别小.', evidence: ['耳朵特别大'] },
    ],
  },
  {
    id: 'S44', unit: 5, title: '写给自己的信', titleEn: 'A letter to myself', genre: 'story', patternIds: [],
    paragraphs: [
      '我 十 岁 的 时候 ， 老师 让 我们 给 二 十 年 以后 的 自己 写 信 。 上 个 星期 ， 我 真 的 收 到 了 那 时候 写 的 信 ， 是 老师 寄 来 的 。 信 里 写 着 ： “ 你 现在 一定 很 有 钱 ， 请 给 我 买 一 辆 自行车 ！ ” 今天 ， 我 骑 着 新 自行车 去 上班 ， 觉得 自己 又 回 到 了 十 岁 。',
    ],
    en: 'When I was ten, our teacher had us write letters to ourselves twenty years in the future. Last week mine really arrived, posted by my teacher. It said, “You must be very rich by now. Please buy me a bike!” Today I rode my new bike to work and felt as if I were ten again.',
    questions: [
      { type: 'inference', stem: '信 是 谁 写 的 ？', options: ['老师', '“ 我 ” 自己', '“ 我 ” 的 同学'], answer: 1,
        why: 'We each wrote to our own future self; the teacher only posted it.', evidence: ['老师让我们给二十年以后的自己写信'] },
      { type: 'inference', stem: '“ 我 ” 为什么 买 了 自行车 ？', options: ['以前 的 自行车 丢 了', '朋友 让 “ 我 ” 买 的', '十 岁 的 “ 我 ” 想 要 一 辆'], answer: 2,
        why: 'The letter from my ten-year-old self asked for one.', evidence: ['请给我买一辆自行车'] },
    ],
  },
  {
    id: 'S45', unit: 5, title: '有什么不一样', titleEn: 'Notice anything different?', genre: 'story', patternIds: [],
    paragraphs: [
      '妈妈 今天 去 理发 了 ， 头发 比 以前 短 了 很 多 。 回 到 家 ， 她 问 爸爸 ： “ 你 觉得 我 今天 有 什么 不 一样 ？ ” 爸爸 紧张 地 看 了 半天 ， 说 ： “ 这 条 裙子 真 漂亮 ， 是 新 买 的 吧 ？ ” 妈妈 说 ： “ 这 是 你 去年 送 给 我 的 ！ ”',
    ],
    en: 'Mum had her hair cut today, and it’s much shorter than before. When she got home she asked Dad, “Do I look any different today?” Dad looked at her nervously for ages and said, “That’s a lovely skirt. Is it new?” Mum said, “You gave it to me last year!”',
    questions: [
      { type: 'inference', stem: '妈妈 今天 有 什么 不 一样 ？', options: ['她 买 了 新 裙子', '她 换 了 新 鞋', '她 的 头发 短 了'], answer: 2,
        why: 'She had her hair cut; the skirt is from last year.', evidence: ['头发比以前短了很多'] },
      { type: 'truth', stem: '那 条 裙子 是 谁 买 的 ？', options: ['爸爸', '妈妈 自己', '妈妈 的 朋友'], answer: 0,
        why: 'Dad gave it to her last year and has forgotten.', evidence: ['这是你去年送给我的'] },
    ],
  },
  {
    id: 'S46', unit: 6, title: '最帅的树', titleEn: 'The most handsome tree', genre: 'story', patternIds: [],
    paragraphs: [
      '弟弟 要 参加 学校 的 表演 ， 每 天 都 在 家里 练习 。 可是 他 一直 站 在 墙 旁边 ， 什么 话 都 不 说 。 妈妈 觉得 很 奇怪 ， 他 说 ： “ 我 表演 的 是 树 ， 树 不 会 说话 。 ” 表演 那 天 ， 我们 一 家 人 都 去 了 。 爷爷 激动 地 说 ： “ 这 是 我 见 过 的 最 帅 的 树 ！ ”',
    ],
    en: 'My little brother was going to be in the school show, and he practised at home every day. But he just kept standing by the wall and didn’t say anything. Mum thought this was strange, and he said, “I’m playing a tree. Trees can’t talk.” On the day of the show we all went. Grandpa said excitedly, “That’s the most handsome tree I’ve ever seen!”',
    questions: [
      { type: 'inference', stem: '练习 的 时候 ， 弟弟 为什么 不 说话 ？', options: ['他 表演 的 是 树', '他 太 紧张 了', '他 忘 了 要 说 什么'], answer: 0,
        why: 'He plays a tree, and 树不会说话.', evidence: ['我表演的是树，树不会说话'] },
      { type: 'inference', stem: '爷爷 觉得 弟弟 表演 得 怎么样 ？', options: ['太 奇怪 了', '非常 好', '不 认真'], answer: 1,
        why: '最帅的树 is proud praise for his grandson.', evidence: ['这是我见过的最帅的树'] },
    ],
  },
  {
    id: 'S47', unit: 6, title: '别关电视', titleEn: 'Don’t turn it off', genre: 'story', patternIds: [],
    paragraphs: [
      '晚饭 之后 ， 爸爸 躺 在 沙发 上 看 电视 ， 很 快 就 睡 着@zhe_asp=zháo 了 。 我 走 过去@w_guoqu_v ， 刚 关 上 电视 ， 爸爸 突然 说 ： “ 别 关 ， 我 正在 看 呢 ！ ” 我 又 打开 了 电视 。 一 分钟 以后 ， 爸爸 又 睡 着@zhe_asp=zháo 了 。',
    ],
    en: 'After dinner Dad lay on the sofa watching TV and soon fell asleep. I went over, and I had only just turned the TV off when Dad suddenly said, “Leave it on, I’m watching!” I turned it back on. A minute later, Dad was asleep again.',
    questions: [
      { type: 'inference', stem: '“ 我 ” 为什么 关 了 电视 ？', options: ['“ 我 ” 要 写 作业', '电视 的 声音 太 大', '爸爸 睡 着@zhe_asp=zháo 了'], answer: 2,
        why: 'He was asleep, so nobody was watching.', evidence: ['很快就睡着了'] },
      { type: 'inference', stem: '最后 ， 电视 开 着 吗 ？', options: ['开 着', '关 着'], answer: 0,
        why: 'I turned it back on, and then Dad fell asleep again.', evidence: ['我又打开了电视'] },
    ],
  },
  {
    id: 'S48', unit: 8, title: '还有一只鞋', titleEn: 'The other shoe', genre: 'story', patternIds: [],
    paragraphs: [
      '楼上 的 年轻 人 每 天 晚上 回来 ， 都 把 两 只 鞋 扔 在 地板 上 ， 声音 很 大 。 楼下 的 老 先生 请 他 注意 一点儿 。 昨天 晚上 ， 年轻 人 刚 扔 了 一 只 ， 突然 想 起 老 先生 的 话 ， 就 把 %第二 只 轻 轻 地 放 下 了 。 今天 早上 ， 老 先生 生气 地 说 ： “ 你 昨天 怎么 没 扔 %第二 只 ？ 我 等 了 一 晚上 ！ ”',
    ],
    en: 'Every night when the young man upstairs gets home, he throws both shoes on the floor, and it’s very loud. The old gentleman downstairs asked him to be more careful. Last night he had just thrown one shoe when he suddenly remembered the old gentleman’s words, so he put the second one down gently. This morning the old gentleman said angrily, “Why didn’t you throw the second one last night? I was up all night waiting for it!”',
    questions: [
      { type: 'inference', stem: '昨天 晚上 ， 老 先生 在 等 什么 ？', options: ['年轻 人 回 家', '%第二 只 鞋 的 声音', '年轻 人 来 说 对不起'], answer: 1,
        why: 'He heard one shoe land and kept waiting for the other.', evidence: ['你昨天怎么没扔第二只', '我等了一晚上'] },
      { type: 'truth', stem: '昨天 晚上 ， 年轻 人 扔 了 几 只 鞋 ？', options: ['一 只', '两 只', '一 只 也 没 扔'], answer: 0,
        why: 'He threw one, then put the second down gently.', evidence: ['年轻人刚扔了一只'] },
    ],
  },
  {
    id: 'S49', unit: 10, title: '奶奶爱排队', titleEn: 'Grandma loves a queue', genre: 'story', patternIds: [],
    paragraphs: [
      '只要 看见 有 人 排队 ， 奶奶 就 觉得 那里 在 卖 又 好 又 便宜 的 东西 。 昨天 ， 她 看见 路口 有 很 多 人 排队 ， 马上 站 到 了 最 后面 。 等 了 半天 ， 她 问 前面 的 人 ： “ 这里 卖 什么 啊 ？ ” 那 个 人 说 ： “ 什么 都 不 卖 ， 我们 在 等 公共汽车 。 ”',
    ],
    en: 'Whenever Grandma sees people queuing, she thinks something good and cheap must be on sale. Yesterday she saw a lot of people queuing at the crossroads and went straight to the back of the line. After waiting for ages, she asked the person in front, “What are they selling here?” The person said, “Nothing. We’re waiting for the bus.”',
    questions: [
      { type: 'inference', stem: '奶奶 为什么 去 排队 ？', options: ['她 要 坐 公共汽车', '她 在 等 朋友', '她 想 买 便宜 的 东西'], answer: 2,
        why: 'To her, a queue means a bargain.', evidence: ['奶奶就觉得那里在卖又好又便宜的东西'] },
      { type: 'truth', stem: '其他 人 在 等 什么 ？', options: ['公共汽车', '外卖', '饭馆 开 门'], answer: 0,
        why: '我们在等公共汽车.', evidence: ['我们在等公共汽车'] },
    ],
  },
  {
    id: 'S50', unit: 12, title: '寒假回家', titleEn: 'Home for the winter break', genre: 'story', patternIds: [],
    paragraphs: [
      '寒假 ， 我 终于 回 家 了 。 第一 天 ， 妈妈 说 我 瘦 了 ， 做 了 一 桌子 菜 。 一 个 星期 以后 ， 她 说 ： “ 你 怎么 又 躺 着 玩 手机 ？ 快 去 洗 碗 ！ ” 我 想 ， 妈妈 一定 希望 我 早 一点儿 走 。 可是 我 回 学校 那 天 ， 她 装 了 一 大 箱子 吃 的 ， 重 得 我 几乎 提 不 动 。',
    ],
    en: 'I finally went home for the winter break. On the first day Mum said I had got thin and cooked a whole table of food. A week later she said, “Why are you lying there on your phone again? Go and wash the dishes!” I thought, Mum must be hoping I’ll leave soon. But on the day I went back to university, she packed a big case full of food, so heavy I could hardly lift it.',
    questions: [
      { type: 'inference', stem: '妈妈 真 的 希望 “ 我 ” 早 一点儿 走 吗 ？', options: ['是 的 ， 她 觉得 “ 我 ” 太 胖', '不 是 ， 她 其实 很 关心 “ 我 ”', '是 的 ， 她 工作 太 忙'], answer: 1,
        why: 'The heavy case of food shows how much she cares.', evidence: ['她装了一大箱子吃的'] },
      { type: 'truth', stem: '第一 天 ， 妈妈 做 了 什么 ？', options: ['让 “ 我 ” 洗 碗', '送 “ 我 ” 去 学校', '做 了 很 多 菜'], answer: 2,
        why: '一桌子菜 = a whole table of dishes.', evidence: ['做了一桌子菜'] },
    ],
  },
];
