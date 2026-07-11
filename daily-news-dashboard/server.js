const express = require("express");
const path = require("path");
const fs = require("fs");

// ── 加载 .env ──────────────────────────────────────────
try {
  const envPath = path.join(__dirname, ".env");
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf-8");
    envContent.split("\n").forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return;
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex === -1) return;
      const key = trimmed.slice(0, eqIndex).trim();
      const value = trimmed.slice(eqIndex + 1).trim();
      if (!process.env[key]) process.env[key] = value;
    });
  }
} catch (_) {
  // .env 加载失败不阻断启动
}

const app = express();
const PORT = process.env.PORT || 3000;

// ── 静态文件（兼容 Vercel serverless）─────────────────
app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});
app.use(express.static(__dirname));

// ── 硬编码的 fallback 数据 ──────────────────────────────
const fallbackItems = [
  {
    category: "world",
    categoryLabel: "国际",
    title: "中东冲突再度牵动全球风险偏好",
    summary:
      "美伊相关军事行动与地区警报持续发酵，短期焦点从单点冲突转向能源、航运和区域安全的连锁反应。",
    impact: "油价、避险资产与外交斡旋节奏",
    watch: "是否出现可验证的停火窗口",
    heat: 94,
    sentiment: "高风险",
    accent: "var(--red)",
    tags: ["地缘政治", "能源", "安全"],
  },
  {
    category: "world",
    categoryLabel: "国际",
    title: "欧洲热浪刷新多地纪录，基础设施压力上升",
    summary:
      "高温天气影响交通、电力和公共健康，极端气候已从环境议题变成财政、能源和城市治理议题。",
    impact: "电力调度、医疗资源、旅游出行",
    watch: "高温是否持续进入下一周",
    heat: 81,
    sentiment: "偏负面",
    accent: "var(--gold)",
    tags: ["气候", "能源", "公共健康"],
  },
  {
    category: "china",
    categoryLabel: "国内",
    title: "文旅和演艺消费继续成为地方增长抓手",
    summary:
      "暑期旅游列车、区域赛事、城市演艺等议题集中出现，说明线下消费的竞争点正在从流量转向场景组织能力。",
    impact: "本地服务业、交通组织、城市品牌",
    watch: "热度能否转化为复购和淡季产品",
    heat: 76,
    sentiment: "积极",
    accent: "var(--green)",
    tags: ["文旅", "消费", "区域经济"],
  },
  {
    category: "tech",
    categoryLabel: "科技",
    title: "国产超算与量子通信议题升温",
    summary:
      "超算性能、量子技术与 AI 通信的讨论强化了新型基础设施叙事，市场关注点开始落到生态适配和产业场景。",
    impact: "科研平台、算力产业链、通信安全",
    watch: "商业化应用和开放生态进展",
    heat: 73,
    sentiment: "积极",
    accent: "var(--blue)",
    tags: ["算力", "量子", "AI基础设施"],
  },
  {
    category: "finance",
    categoryLabel: "财经",
    title: "县域直播与小微企业成为政策观察窗口",
    summary:
      "围绕专精特新、小微企业和县域直播的内容增多，反映稳就业、促创新和本地供应链升级仍是经济观察重点。",
    impact: "中小企业融资、就业、供应链效率",
    watch: "平台流量与本地产业是否真正绑定",
    heat: 69,
    sentiment: "审慎积极",
    accent: "var(--aqua)",
    tags: ["县域经济", "小微企业", "就业"],
  },
  {
    category: "tech",
    categoryLabel: "科技",
    title: "AI 上车推动智能汽车体验进入细分竞争",
    summary:
      "车载 AI 从语音助手走向情绪识别、主动服务和安全辅助，下一阶段竞争会围绕可靠性、隐私和场景体验展开。",
    impact: "智能座舱、数据合规、用户体验",
    watch: "高频功能是否真正降低驾驶负担",
    heat: 64,
    sentiment: "中性",
    accent: "var(--green)",
    tags: ["智能汽车", "AI", "数据安全"],
  },
];

const fallbackTrends = [
  { label: "国际", value: 92, color: "var(--red)" },
  { label: "气候", value: 80, color: "var(--gold)" },
  { label: "科技", value: 74, color: "var(--blue)" },
  { label: "消费", value: 70, color: "var(--green)" },
  { label: "财经", value: 66, color: "var(--aqua)" },
];

// ── 分类：加权打分制 ───────────────────────────────────
const categoryRules = [
  {
    category: "china", categoryLabel: "国内", accent: "var(--green)",
    keywords: [
      { w: /中国|国内|我国|全国|国家|中央|国务院|部委|省委|市委/, weight: 10 },
      { w: /北京|上海|深圳|广州|杭州|成都|武汉|南京|天津|重庆/, weight: 6 },
      { w: /广东|江苏|浙江|山东|河南|四川|湖北|湖南|福建/, weight: 4 },
      { w: /春运|高考|医保|社保|公积金|户籍|学区/, weight: 8 },
      { w: /乡村振兴|脱贫|小康|共同富裕/, weight: 8 },
      { w: /两会|人大|政协|党代会/, weight: 10 },
    ],
  },
  {
    category: "world", categoryLabel: "国际", accent: "var(--red)",
    keywords: [
      { w: /国际|全球|世界|外交|联合国|北约|欧盟/, weight: 8 },
      { w: /美国|特朗普|拜登|白宫|五角大楼|国会|华盛顿/, weight: 7 },
      { w: /中东|伊朗|以色列|沙特|巴以|加沙|黎巴嫩|叙利亚/, weight: 9 },
      { w: /俄罗斯|乌克兰|俄乌|基辅|莫斯科|普京|泽连斯基/, weight: 9 },
      { w: /日本|韩国|朝鲜|半岛|东京|首尔|平壤/, weight: 6 },
      { w: /欧洲|英国|法国|德国|欧盟|伦敦|巴黎|柏林/, weight: 5 },
      { w: /战争|冲突|军事|导弹|空袭|制裁|撤军/, weight: 8 },
      { w: /移民|难民|边境/, weight: 5 },
    ],
  },
  {
    category: "finance", categoryLabel: "财经", accent: "var(--aqua)",
    keywords: [
      { w: /财经|经济|金融|财政|货币|央行|通胀|利率/, weight: 10 },
      { w: /股市|A股|沪指|深指|创业板|科创板|恒生|纳斯达克/, weight: 9 },
      { w: /房价|楼市|房地产|房贷|二手房|新房/, weight: 8 },
      { w: /贸易|关税|进出口|供应链|WTO/, weight: 7 },
      { w: /石油|油价|能源|天然气|欧佩克|原油/, weight: 7 },
      { w: /基金|理财|保险|信托|债券|期货/, weight: 6 },
      { w: /就业|失业|裁员|招聘|薪资/, weight: 5 },
      { w: /GDP|PMI|CPI|PPI/, weight: 8 },
    ],
  },
  {
    category: "tech", categoryLabel: "科技", accent: "var(--blue)",
    keywords: [
      { w: /科技|技术|创新|研发|专利/, weight: 6 },
      { w: /人工智能|AI|大模型|GPT|ChatGPT|深度学习|机器学习/, weight: 10 },
      { w: /芯片|半导体|处理器|GPU|英伟达|台积电|中芯/, weight: 9 },
      { w: /5G|6G|通信|卫星|航天|火箭|SpaceX/, weight: 8 },
      { w: /互联网|电商|社交|短视频|直播|字节|腾讯|阿里|美团/, weight: 6 },
      { w: /量子|超算|计算机|服务器/, weight: 9 },
      { w: /新能源|电动车|特斯拉|比亚迪|自动驾驶|智能驾驶/, weight: 7 },
      { w: /苹果|华为|小米|三星|OPPO|vivo|手机/, weight: 5 },
    ],
  },
];

function classifyText(title, description) {
  const text = (title + " " + (description || "")).toLowerCase();
  const scores = {};
  for (const rule of categoryRules) {
    scores[rule.category] = 0;
    for (const { w, weight } of rule.keywords) {
      const matches = (text.match(new RegExp(w.source, "gi")) || []).length;
      scores[rule.category] += matches * weight;
    }
  }

  // 找最高分
  let bestCat = "world";
  let bestScore = 0;
  for (const [cat, score] of Object.entries(scores)) {
    if (score > bestScore) { bestScore = score; bestCat = cat; }
  }

  // 没有任何关键词命中时，根据英文关键词兜底
  if (bestScore === 0) {
    if (/china|chinese|beijing|shanghai/i.test(text)) bestCat = "china";
    else if (/stock|market|economy|trade|oil|bank|fed/i.test(text)) bestCat = "finance";
    else if (/tech|ai\b|chip|google|apple|tesla|spacex/i.test(text)) bestCat = "tech";
    else bestCat = "world";
  }

  const rule = categoryRules.find(r => r.category === bestCat) || categoryRules[1];
  return { category: rule.category, categoryLabel: rule.categoryLabel, accent: rule.accent };
}

// ── 情感分析：多规则打分 ────────────────────────────────
const sentimentRules = [
  { test: /战争|冲突|空袭|导弹|遇难|死亡|恐怖袭击|爆炸|枪击/, label: "高风险", accent: "var(--red)", weight: 10 },
  { test: /制裁|断交|驱逐|警告|谴责|抗议|紧张|危机/, label: "偏负面", accent: "var(--gold)", weight: 6 },
  { test: /暴跌|崩盘|熔断|危机|衰退|萧条|违约|破产/, label: "偏负面", accent: "var(--gold)", weight: 8 },
  { test: /下跌|下滑|回落|走低|低迷|萎缩|裁员/, label: "审慎", accent: "var(--gold)", weight: 4 },
  { test: /突破|创新|纪录|新高|领先|首发|里程碑/, label: "积极", accent: "var(--green)", weight: 7 },
  { test: /增长|复苏|回暖|利好|合作|签署|达成/, label: "积极", accent: "var(--green)", weight: 5 },
  { test: /上市|融资|投资|扩建|扩产|交付/, label: "积极", accent: "var(--green)", weight: 3 },
];

function guessSentiment(title, description) {
  const text = title + " " + (description || "");
  let best = { sentiment: "中性", accent: "var(--blue)", score: 0 };
  for (const rule of sentimentRules) {
    if (rule.test.test(text) && rule.weight > best.score) {
      best = { sentiment: rule.label, accent: rule.accent, score: rule.weight };
    }
  }
  return { sentiment: best.sentiment, accent: best.accent };
}

// ── 智能标签提取 ────────────────────────────────────────
const tagRules = [
  { kw: /人工智能|AI\b|大模型|GPT|ChatGPT|深度学习|机器学习|生成式/, tag: "人工智能" },
  { kw: /芯片|半导体|处理器|GPU|英伟达|台积电|中芯国际|光刻/, tag: "芯片" },
  { kw: /气候|高温|热浪|洪水|暴雨|台风|地震|海啸|极端天气/, tag: "气候" },
  { kw: /能源|石油|油价|天然气|电力|新能源|光伏|风电|储能/, tag: "能源" },
  { kw: /贸易|关税|制裁|出口|进口|供应链|WTO/, tag: "贸易" },
  { kw: /股市|股票|A股|沪指|深指|纳斯达克|道指|标普/, tag: "金融市场" },
  { kw: /战争|冲突|军事|导弹|军队|国防|武器|核/, tag: "安全与军事" },
  { kw: /房地产|房价|楼市|二手房|新房|房贷|购房/, tag: "房地产" },
  { kw: /消费|零售|电商|直播|旅游|餐饮|电影|演出/, tag: "消费" },
  { kw: /健康|医疗|医院|疫情|疫苗|病毒|药品|医保/, tag: "医疗健康" },
  { kw: /汽车|新能源车|电动车|特斯拉|比亚迪|自动驾驶/, tag: "智能汽车" },
  { kw: /教育|学校|高考|大学|考研|留学|学区/, tag: "教育" },
  { kw: /互联网|电商|社交|短视频|字节|腾讯|阿里|美团|百度/, tag: "互联网" },
  { kw: /航天|卫星|火箭|SpaceX|太空|探月|火星/, tag: "航天" },
  { kw: /外交|访问|会谈|峰会|联合声明|协议/, tag: "外交" },
  { kw: /就业|失业|招聘|裁员|薪资|劳动/, tag: "就业" },
  { kw: /通胀|利率|加息|降息|美联储|央行|货币政策/, tag: "货币政策" },
  { kw: /\b(?:Trump|Biden|白宫|国会|参议院|众议院)\b/i, tag: "美国政治" },
];

function extractTags(title, description, category) {
  const text = (title + " " + (description || "")).toLowerCase();
  const scored = [];
  for (const { kw, tag } of tagRules) {
    const matches = (text.match(new RegExp(kw.source, "gi")) || []).length;
    if (matches > 0) {
      // 同类别标签加权
      const catBoost = (category === "tech" && ["人工智能","芯片","互联网","智能汽车","航天"].includes(tag)) ? 2 : 0;
      scored.push({ tag, score: matches + catBoost });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map(s => s.tag);
}

// ── 智能影响面 / 观察点生成 ─────────────────────────────
function generateImpact(category, tags) {
  const templates = {
    china: ["国内政策走向与行业格局", "民生消费与公共服务", "区域经济与地方发展", "社会治理与公共安全"],
    world: ["地缘政治格局与外交关系", "全球供应链与贸易流动", "区域安全与军事态势", "国际舆论与多边机制"],
    finance: ["资本市场与投资者信心", "产业链成本与通胀预期", "企业盈利与融资环境", "就业市场与消费能力"],
    tech: ["技术路线与产业落地", "市场竞争格局与生态", "数据安全与合规治理", "用户体验与商业模式"],
  };
  const pool = templates[category] || ["综合影响与后续演变"];
  const pick = tags.length > 0
    ? `${tags[0]}领域的${pool[0]}`
    : pool[Math.floor(Math.random() * pool.length)];
  return pick;
}

function generateWatch(category, tags, sentiment) {
  const highRisk = sentiment === "高风险" ? "密切关注事态升级风险" : "";
  const templates = {
    china: ["政策细则是否近期出台", "地方执行效果与反馈", "后续配套措施跟进节奏"],
    world: ["多方斡旋是否有实质进展", "是否会波及能源/航运价格", "国际社会下一步反应"],
    finance: ["市场情绪是否延续", "监管层是否有回应", "下一轮数据是否验证趋势"],
    tech: ["产品落地时间表", "竞品与行业反应", "技术标准与监管框架推进"],
  };
  const pool = templates[category] || ["关注后续发展"];
  return highRisk || pool[Math.floor(Math.random() * pool.length)];
}

function computeHeat(publishedAt) {
  // 越新的新闻热度越高
  const hoursAgo = (Date.now() - new Date(publishedAt).getTime()) / 3600000;
  if (hoursAgo < 2) return 85 + Math.floor(Math.random() * 10);
  if (hoursAgo < 6) return 70 + Math.floor(Math.random() * 15);
  if (hoursAgo < 12) return 55 + Math.floor(Math.random() * 20);
  return 40 + Math.floor(Math.random() * 25);
}

// ── RSS 解析器（无依赖，正则解析） ──────────────────────
function parseRSSXml(xml) {
  const items = [];
  const itemBlocks = xml.split(/<item[>\s]/).slice(1);
  for (const block of itemBlocks) {
    const title = (block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i) || [])[1] || "";
    const description = (block.match(/<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/i) || [])[1] || "";
    const link = (block.match(/<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i) || [])[1] || "";
    const pubDate = (block.match(/<pubDate>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/pubDate>/i) || [])[1] || "";
    const cleanDesc = description.replace(/<[^>]+>/g, "").trim();
    if (title.trim()) {
      items.push({ title: title.trim(), description: cleanDesc, link: link.trim(), pubDate: pubDate.trim() });
    }
  }
  return items;
}

// ── 中文 RSS 源 ─────────────────────────────────────────
const RSS_FEEDS = [
  // 新浪新闻国内
  { url: "https://feed.mix.sina.com.cn/api/roll/get?pageid=153&lid=2509&k=&num=15&r=", type: "json" },
  // 新浪新闻国际
  { url: "https://feed.mix.sina.com.cn/api/roll/get?pageid=153&lid=2510&k=&num=10&r=", type: "json" },
  // 新浪新闻科技
  { url: "https://feed.mix.sina.com.cn/api/roll/get?pageid=153&lid=2515&k=&num=10&r=", type: "json" },
  // 新浪新闻财经
  { url: "https://feed.mix.sina.com.cn/api/roll/get?pageid=153&lid=2516&k=&num=10&r=", type: "json" },
];

async function fetchFromRSS() {
  const allItems = [];

  for (const feed of RSS_FEEDS) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);

      const res = await fetch(feed.url + Date.now(), {
        signal: controller.signal,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; NewsDashboard/1.0)" },
      });
      clearTimeout(timeout);

      if (!res.ok) continue;

      if (feed.type === "json") {
        const json = await res.json();
        const list = json?.result?.data || [];
        for (const item of list) {
          if (item.title && item.title.trim()) {
            allItems.push({
              title: item.title.trim(),
              description: (item.intro || item.keywords || "").trim(),
              pubDate: item.ctime ? new Date(parseInt(item.ctime) * 1000).toISOString() : new Date().toISOString(),
              url: item.url || "",
            });
          }
        }
      } else {
        const xml = await res.text();
        const items = parseRSSXml(xml);
        allItems.push(...items);
      }
    } catch (e) {
      // 单个源失败不中断
    }
  }

  if (allItems.length === 0) {
    console.log("[rss] 所有 RSS 源均无数据");
    return null;
  }

  const seen = new Set();
  const items = [];
  for (const article of allItems) {
    const key = article.title.slice(0, 40);
    if (seen.has(key)) continue;
    seen.add(key);

    const catInfo = classifyText(article.title, article.description);
    const sentimentInfo = guessSentiment(article.title, article.description);
    const tags = extractTags(article.title, article.description, catInfo.category);

    items.push({
      category: catInfo.category,
      categoryLabel: catInfo.categoryLabel,
      title: article.title,
      summary: article.description || article.title,
      impact: generateImpact(catInfo.category, tags),
      watch: generateWatch(catInfo.category, tags, sentimentInfo.sentiment),
      heat: computeHeat(article.pubDate),
      sentiment: sentimentInfo.sentiment,
      accent: sentimentInfo.accent,
      tags: tags.length > 0 ? tags : [catInfo.categoryLabel],
      url: article.link || article.url || "",
    });
  }

  console.log(`[rss] 从 RSS 源获取到 ${items.length} 条中文新闻`);
  return items;
}

// ── 从 NewsAPI 拉取数据（作为补充） ─────────────────────
async function fetchFromNewsAPI() {
  const apiKey = process.env.NEWSAPI_KEY;
  if (!apiKey || apiKey === "your_newsapi_key_here") {
    console.log("[newsapi] 未配置 NEWSAPI_KEY，跳过");
    return null;
  }

  try {
    const urls = [
      `https://newsapi.org/v2/top-headlines?country=cn&pageSize=10&apiKey=${apiKey}`,
      `https://newsapi.org/v2/top-headlines?sources=google-news-cn&pageSize=5&apiKey=${apiKey}`,
    ];

    const responses = await Promise.allSettled(urls.map((url) => fetch(url)));
    const articles = [];

    for (const result of responses) {
      if (result.status === "fulfilled" && result.value.ok) {
        const data = await result.value.json();
        if (data.articles) articles.push(...data.articles);
      }
    }

    if (articles.length === 0) return null;

    const seen = new Set();
    const items = [];
    for (const article of articles) {
      if (!article.title || seen.has(article.title.slice(0, 40))) continue;
      seen.add(article.title.slice(0, 40));

      const catInfo = classifyText(article.title, article.description || "");
      const sentimentInfo = guessSentiment(article.title, article.description || "");
      const tags = extractTags(article.title, article.description || "", catInfo.category);

      items.push({
        category: catInfo.category,
        categoryLabel: catInfo.categoryLabel,
        title: article.title,
        summary: article.description || article.title,
        impact: generateImpact(catInfo.category, tags),
        watch: generateWatch(catInfo.category, tags, sentimentInfo.sentiment),
        heat: computeHeat(article.publishedAt),
        sentiment: sentimentInfo.sentiment,
        accent: sentimentInfo.accent,
        tags: tags.length > 0 ? tags : [catInfo.categoryLabel],
        url: article.url || "",
      });
    }

    console.log(`[newsapi] 从 NewsAPI 获取到 ${items.length} 条新闻`);
    return items;
  } catch (err) {
    console.error("[newsapi] 请求失败:", err.message);
    return null;
  }
}

function computeTrends(items) {
  const catMap = {};
  for (const item of items) {
    const cat = item.categoryLabel;
    if (!catMap[cat]) catMap[cat] = { total: 0, count: 0, accent: item.accent };
    catMap[cat].total += item.heat;
    catMap[cat].count += 1;
  }
  return Object.entries(catMap)
    .map(([label, { total, count, accent }]) => ({
      label,
      value: Math.round(total / count),
      color: accent,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
}

// ── API 路由 ────────────────────────────────────────────
app.get("/api/news", async (_req, res) => {
  try {
    // 优先：RSS 中文新闻源（免费，无需 API Key）
    let items = await fetchFromRSS();
    let source = "rss";

    // 补充：NewsAPI（如果有 Key）
    if (!items || items.length < 5) {
      const newsapiItems = await fetchFromNewsAPI();
      if (newsapiItems && newsapiItems.length > 0) {
        if (!items) items = [];
        // 合并去重
        const seen = new Set(items.map(i => i.title.slice(0, 30)));
        for (const ni of newsapiItems) {
          if (!seen.has(ni.title.slice(0, 30))) {
            items.push(ni);
            seen.add(ni.title.slice(0, 30));
          }
        }
        source = source === "rss" ? "rss+newsapi" : "newsapi";
      }
    }

    // 兜底：示例数据
    if (!items || items.length === 0) {
      items = fallbackItems;
      source = "fallback";
    }

    const trends = computeTrends(items);

    res.json({
      updatedAt: new Date().toISOString(),
      source,
      items,
      trends,
    });
  } catch (err) {
    console.error("[news] 接口错误:", err);
    res.json({
      updatedAt: new Date().toISOString(),
      source: "fallback",
      items: fallbackItems,
      trends: fallbackTrends,
    });
  }
});

// ── 启动服务（本地）/ 导出（Vercel）───────────────────
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n📰 每日热点新闻 Dashboard 已启动`);
    console.log(`   打开浏览器访问: http://localhost:${PORT}`);
    console.log(`   新闻源: 新浪新闻 RSS (中文) → NewsAPI (备选) → 示例数据 (兜底)\n`);
    if (!process.env.NEWSAPI_KEY || process.env.NEWSAPI_KEY === "your_newsapi_key_here") {
      console.log("💡 提示: 复制 .env.example 为 .env 并配置 NEWSAPI_KEY 可获取更多新闻源\n");
    }
  });
}

module.exports = app;
