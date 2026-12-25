// 伴程 v2.0 · 数据层（面向 70 后、80 后、90 后离异再婚单身人士）

const ICONS = {
  users: `<svg class="icon" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  mapPin: `<svg class="icon" viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  wallet: `<svg class="icon" viewBox="0 0 24 24"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
  clock: `<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  home: `<svg class="icon" viewBox="0 0 24 24"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  fileCheck: `<svg class="icon" viewBox="0 0 24 24"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m9 15 2 2 4-4"/></svg>`,
  sprout: `<svg class="icon" viewBox="0 0 24 24"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>`,
  sun: `<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
  check: `<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>`,
  x: `<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
  bookmark: `<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
  shieldCheck: `<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>`,
  lock: `<svg class="icon icon-sm" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  message: `<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`
};

// 8 项核心底线（兼顾 70 后养老/财产边界、80 后孩子/财务、90 后节奏/独立）
const CORE_OPTIONS = [
  { id: "kids_open", title: "孩子问题坦诚一致", desc: "明确是否接受对方有孩及抚养边界", icon: "users" },
  { id: "same_city", title: "同城定居规划稳定", desc: "愿意在当前城市长期安家，不异地", icon: "mapPin" },
  { id: "finance_clear", title: "经济独立账目透明", desc: "婚前财产与日常开销共识清晰", icon: "wallet" },
  { id: "slow_pace", title: "先相处再谈婚嫁", desc: "不急躁催婚，留足舒服的了解周期", icon: "clock" },
  { id: "family_boundary", title: "双方家庭边界清晰", desc: "尊重彼此父母与子女，小家自主做主", icon: "home" },
  { id: "clean_divorce", title: "离异彻底无纠纷", desc: "法律手续完结，无前任感情财务纠葛", icon: "fileCheck" },
  { id: "no_more_kids", title: "生育意愿提前对齐", desc: "对是否再生育达成一致，不事后反悔", icon: "sprout" },
  { id: "lifestyle_sync", title: "作息与情绪稳定", desc: "遇事沟通不冷战，日常相处松弛自在", icon: "sun" }
];

// 针对 70 / 80 / 90 后的快捷底线组合
const QUICK_PRESETS = [
  { label: "70 后常选：离异无纠纷 + 家庭边界清晰", ids: ["clean_divorce", "family_boundary"] },
  { label: "80 后常选：孩子坦诚一致 + 同城定居", ids: ["kids_open", "same_city"] },
  { label: "90 后常选：先相处再婚 + 情绪稳定", ids: ["slow_pace", "lifestyle_sync"] }
];

// 6 位覆盖 70 / 80 / 90 后的真实感示例嘉宾
const SAMPLE_PROFILES = [
  {
    id: "p1",
    name: "陈远",
    age: 48,
    decade: "70 后",
    city: "上海",
    job: "建筑设计总监",
    hasKids: true,
    divorceYears: "5 年",
    status: "离异 5 年，儿子已上大学",
    livingPlan: "上海静安定居，生活节奏平稳",
    activeDaysAgo: 0,
    activeLabel: "今日活跃",
    photo: null,
    quote: "不把过去的委屈带进新关系，各自省心、彼此从容。",
    fallbackBg: "radial-gradient(circle at 80% 20%, rgba(141,229,191,0.18), transparent 55%), linear-gradient(145deg, #171d22 0%, #2a3942 100%)",
    bio: "孩子已经独立上学，自己工作也趋于从容。不抽烟少应酬，喜欢周末爬山和听音乐。期望找一位通透温和、重视健康和生活质量的伴侣，一起走过下半场。",
    expectation: "不把过去的委屈带进新关系，财务与各自子女安排提前讲清楚，彼此省心。",
    lifestyleTags: ["子女已独立", "不抽烟", "重视体检", "周末爬山"],
    traits: ["clean_divorce", "family_boundary", "finance_clear", "same_city", "lifestyle_sync"],
    firstReply: "你好，看到我们都看重家庭边界和清爽关系，挺难得的。平时我工作节奏还算松弛，欢迎慢慢了解。"
  },
  {
    id: "p2",
    name: "许晴",
    age: 47,
    decade: "70 后",
    city: "杭州",
    job: "企业法务顾问",
    hasKids: true,
    divorceYears: "4 年",
    status: "离异 4 年，女儿读高中",
    livingPlan: "杭州西湖区自有住房，无迁移计划",
    activeDaysAgo: 1,
    activeLabel: "昨天活跃",
    photo: null,
    quote: "不强求合二为一，更期待坦诚体面的长期陪伴。",
    fallbackBg: "radial-gradient(circle at 20% 20%, rgba(233,203,208,0.22), transparent 55%), linear-gradient(145deg, #3c262a 0%, #5e3b40 100%)",
    bio: "性格干脆平和，经济完全独立。女儿懂事住校，自己有充足时间阅读、喝茶和旅行。希望再遇一个情绪稳定、各自有生活重心的知己伴侣。",
    expectation: "不强求合二为一，更期待互相尊重、坦诚体面的长期陪伴。",
    lifestyleTags: ["经济独立", "喜欢旅行", "饮茶阅读", "情绪平和"],
    traits: ["clean_divorce", "family_boundary", "finance_clear", "no_more_kids", "lifestyle_sync"],
    firstReply: "你好呀，很高兴通过核验认识你。到了这个年纪，能先把最在意的事对齐确实很安心。"
  },
  {
    id: "p3",
    name: "赵衡",
    age: 41,
    decade: "80 后",
    city: "深圳",
    job: "副主任医师",
    hasKids: true,
    divorceYears: "3 年",
    status: "离异 3 年，女儿随我生活",
    livingPlan: "深圳南山定居，医院附近",
    activeDaysAgo: 0,
    activeLabel: "2 小时前活跃",
    photo: "assets/member-6.jpg",
    fallbackBg: "linear-gradient(135deg, #354e5d 0%, #567385 100%)",
    bio: "工作虽忙但尽量顾家，女儿已上小学很懂事。离婚手续干净利落，无经济纠纷。希望对方同样诚恳踏实，能把家里当作最安心放松的地方。",
    expectation: "不要求对方替我照顾孩子，只要彼此尊重、真诚以待即可。",
    lifestyleTags: ["无不良嗜好", "情绪沉稳", "周末徒步", "重视健康"],
    traits: ["kids_open", "finance_clear", "clean_divorce", "no_more_kids", "family_boundary"],
    firstReply: "你好，刚忙完下午门诊看到消息。很认同「先对齐底线再深入了解」的方式，有空随时聊。"
  },
  {
    id: "p4",
    name: "陆明",
    age: 39,
    decade: "80 后",
    city: "北京",
    job: "产品经理",
    hasKids: true,
    divorceYears: "4 年",
    status: "离异 4 年，儿子随前妻生活",
    livingPlan: "北京朝阳定居，稳定工作",
    activeDaysAgo: 2,
    activeLabel: "2 天前活跃",
    photo: null,
    quote: "提前把孩子和相处节奏讲清楚，生活反而更轻松。",
    fallbackBg: "radial-gradient(circle at 75% 25%, rgba(141,229,191,0.2), transparent 55%), linear-gradient(145deg, #182b25 0%, #284a3e 100%)",
    bio: "每两周会陪孩子吃顿饭、看场电影，与前任沟通边界很清晰。情绪平稳，喜欢做饭和夜跑，很少把工作焦虑带回家，对是否再生育保持开放。",
    expectation: "希望彼此坦诚过去，也能尊重彼此各自的人生阶段与家庭责任。",
    lifestyleTags: ["夜跑健身", "喜欢下厨", "不冷战", "边界清晰"],
    traits: ["kids_open", "same_city", "clean_divorce", "slow_pace", "lifestyle_sync"],
    firstReply: "你好，很高兴认识你。我觉得提前把孩子和相处节奏说清楚特别省心，最近生活节奏怎么样？"
  },
  {
    id: "p5",
    name: "林静",
    age: 34,
    decade: "90 后",
    city: "上海",
    job: "财务主管",
    hasKids: true,
    divorceYears: "2.5 年",
    status: "离异 2.5 年，女儿随我生活",
    livingPlan: "上海徐汇自有住房，长期定居",
    activeDaysAgo: 0,
    activeLabel: "今日活跃",
    photo: "assets/member-1.jpg",
    fallbackBg: "linear-gradient(135deg, #7c3f49 0%, #9f5a66 100%)",
    bio: "平时喜欢做家常菜和晚间散步，周末带女儿去公园。上一段分开是因为理念差异，手续早已办清，希望能遇到情绪稳定、愿意一起经营平淡日子的人。",
    expectation: "不求轰轰烈烈，希望双方对孩子和未来都坦诚，遇事有商有量。",
    lifestyleTags: ["不抽烟", "喜欢烹饪", "作息规律", "周末带娃"],
    traits: ["kids_open", "same_city", "finance_clear", "clean_divorce", "lifestyle_sync"],
    firstReply: "你好，看到我们选的两点底线完全一致。平时周末经常去徐汇滨江散步，很高兴在这里认识你。"
  },
  {
    id: "p6",
    name: "周敏",
    age: 32,
    decade: "90 后",
    city: "成都",
    job: "高校行政",
    hasKids: false,
    divorceYears: "1.5 年",
    status: "离异 1.5 年，无孩",
    livingPlan: "成都高新定居，无迁移计划",
    activeDaysAgo: 1,
    activeLabel: "昨天活跃",
    photo: null,
    quote: "不想再仓促决定，慢慢处出一个舒服的未来。",
    fallbackBg: "radial-gradient(circle at 25% 80%, rgba(210,198,225,0.22), transparent 55%), linear-gradient(145deg, #2d2633 0%, #4b3f54 100%)",
    bio: "性格温和直爽，不爱冷战。寒暑假会安排短途旅行，平时喜欢逛独立书店和养绿植。不想再仓促做决定，更希望慢慢相处出一个舒服的未来。",
    expectation: "更看重日常相处的松弛感和沟通方式，愿意花时间真诚了解。",
    lifestyleTags: ["不抽烟", "爱逛书店", "寒暑假旅行", "养绿植"],
    traits: ["same_city", "slow_pace", "family_boundary", "no_more_kids", "lifestyle_sync"],
    firstReply: "你好呀，很高兴完成核验。不急着赶进度慢慢了解，是我觉得最舒服的方式。"
  }
];

const FAQ_ITEMS = [
  {
    question: "70 后、80 后和 90 后关心的重点差很多，怎么兼顾？",
    answer: "在筛选栏可以直接按「70 后 / 80 后 / 90 后」分层查看，顶部也提供对应年代的常见底线组合。70 后往往更看重家庭边界、财产清爽与健康陪伴；80 后聚焦抚养安排与同城定居；90 后更重视相处节奏与情绪稳定。"
  },
  {
    question: "为什么每次只能选 2 项核心底线，不能一次选十项？",
    answer: "条件列得越多，越容易把真正合适的人提前筛掉。限定 2 项可以帮你理清当下最不可妥协的原则，系统会把它们固定在推荐栏与档案详情中持续对照，大幅减少无效寒暄。"
  },
  {
    question: "初筛阶段不做实名认证，怎么保障正式聊天的真实性？",
    answer: "浏览与初筛阶段无需上传证件，降低心理负担并保护隐私；但一旦双方都表达意向，在进入安全轻聊前必须先完成第三方快捷实名与婚况核验，未核验无法开启私聊。"
  },
  {
    question: "如果不想被同事、亲戚或前任刷到怎么办？",
    answer: "平台默认不对搜索引擎开放个人主页，并规划了「同城隐身」「联系人屏蔽」和「仅双向有意可见完整资料」三层隐私保护，让你更体面地开始下一段关系。"
  }
];
