const projects = [
  {
    "id": "study",
    "title": "AI 学习伴侣",
    "status": "进行中",
    "version": "第一版已完成，持续迭代中",
    "summary": "看懂了解析，换一道题还能独立答对吗？从自己的学习资料出发，用诊断、针对性练习和换题复测检验掌握程度。",
    "background": [
      "在自主学习的过程中，我们经常会遇到一个问题——看懂了，却不一定真正掌握了。",
      "面对大量零散的学习资料，很难判断自己的知识盲区，也缺少及时的反馈和针对性的练习。",
      "因此，我尝试设计并开发了一款 AI 学习伴侣，希望通过人工智能，将资料整理、知识诊断、针对性练习和学习复盘串联起来，让学习过程更加清晰、高效。"
    ],
    "route": [
      [
        "导入资料",
        "上传 Word、PPT、PDF 或图片，核对解析出的文字，再选择要练习的知识点。"
      ],
      [
        "知识诊断",
        "通过 3 道诊断题定位薄弱点，记录独立作答、使用提示和答错的差异。"
      ],
      [
        "强化练习",
        "将 6 道练习分配到不同考点，优先训练易错环节。"
      ],
      [
        "实战任务",
        "用 1 个实际场景检验应用能力，例如核对商品型号、报价有效期和交期。"
      ],
      [
        "换题复测",
        "同一考点更换情境。本机版次日安排复测，首次独立通过后间隔 3 天再测。"
      ],
      [
        "学习报告",
        "对照独立答对率、提示使用和复测表现，判断下一轮该练什么。"
      ]
    ],
    "extras": "动态学习计划会根据历史表现调整练习优先级。知识库问答先找出相关原文，再结合选中的片段回答。",
    "shots": [
      {
        "src": "study-shots/01-home.png",
        "title": "今日学习",
        "note": "本机版 · 示例资料"
      },
      {
        "src": "study-shots/02-import.png",
        "title": "资料导入与本地解析",
        "note": "本机版 · 示例资料"
      },
      {
        "src": "study-shots/03-diagnosis.png",
        "title": "前置诊断",
        "note": "公开体验版 · 预设题库与演示作答"
      },
      {
        "src": "study-shots/04-practice.png",
        "title": "针对性练习",
        "note": "公开体验版 · 预设题库与演示作答"
      },
      {
        "src": "study-shots/05-task.png",
        "title": "模拟报价实战",
        "note": "公开体验版 · 预设题库与演示作答"
      },
      {
        "src": "study-shots/06-retest.png",
        "title": "模拟次日复测",
        "note": "公开体验版 · 预设题库与演示作答"
      },
      {
        "src": "study-shots/07-report.png",
        "title": "本次学习报告",
        "note": "公开体验版 · 预设题库与演示作答"
      }
    ],
    "tech": [
      [
        "界面交互",
        [
          "HTML / CSS",
          "搭建学习页面与响应式布局。"
        ],
        [
          "JavaScript",
          "处理答题、反馈和学习记录。"
        ]
      ],
      [
        "学习引擎",
        [
          "分题策略",
          "根据诊断结果与历史表现分配训练任务。"
        ],
        [
          "本地检索",
          "对资料分段，按关键词与词频检索。"
        ]
      ],
      [
        "模型服务",
        [
          "Node.js",
          "组织模型请求，校验返回格式、题量与引用。"
        ],
        [
          "DeepSeek",
          "本机完整版默认使用的模型服务，负责提取知识点、出题和批改。"
        ],
        [
          "RAG",
          "将用户确认的原文片段随问题提交给模型，核对引用来源。"
        ]
      ],
      [
        "资料解析",
        [
          "PDF.js",
          "提取 PDF 文本。"
        ],
        [
          "Tesseract.js",
          "本地识别图片文字。"
        ],
        [
          "JSZip",
          "读取 DOCX 和 PPTX。"
        ],
        [
          "Worker Threads",
          "独立线程通过 CFB 和 Word Extractor 解析旧版 PPT 和 DOC。"
        ]
      ],
      [
        "本地存储",
        [
          "localStorage",
          "保存练习进度与错题。"
        ],
        [
          "IndexedDB",
          "保存个人知识库文档。"
        ]
      ],
      [
        "开发工具",
        [
          "Codex",
          "辅助编程、调试与功能开发。"
        ],
        [
          "GitHub",
          "代码托管与版本管理。"
        ]
      ]
    ],
    "design": [
      [
        "目标用户与需求",
        "我设想了三类使用者。在校学生需要整理课程资料，自学者需要及时反馈，技能提升者希望验证自己能否实际应用。这些是设计阶段的用户假设。"
      ],
      [
        "最小可行版本 · 3＋6＋1",
        "先验证一个问题：换个场景，用户能否独立答对？单轮只安排 3 道诊断、6 道练习和 1 个实战任务，降低开始学习的负担。"
      ],
      [
        "个性化反馈",
        "根据错因和历史表现调整训练内容，再用变式题检验知识迁移。学习报告帮助用户追踪进度与薄弱环节。"
      ],
      [
        "迭代记录 · 发现问题",
        "人工复核时发现，一道 SQL 实战题在题面提前透露了评分细则和部分解法。"
      ],
      [
        "迭代记录 · 修正与验证",
        "调整提示词，将评分要点移入参考答案，展示前过滤评分段落。项目记录中的 8 个接口样例均通过预设程序检查，样本不足以推断整体准确率或学习效果。"
      ]
    ],
    "url": "https://zhoujingzhe364-wq.github.io/zhoujinzhe364-wq.github.io/study-companion/practice.html",
    "demo": "免登录 · 公开版使用预设题库，刷新后重置。个人资料导入、实时模型批改和长期记录属于本机完整版。",
    "review": [
      [
        "从需求到落地",
        "我经历了需求分析、方案设计、开发、测试和迭代。使用 AI 辅助编程时，清晰定义问题、拆解需求和验证结果，是把想法落地的关键。"
      ],
      [
        "产品取舍",
        "固定题量，动态调整分配。模型生成内容，程序控制流程。区分提示后答对和独立答对，避免把记住答案当作掌握知识。"
      ],
      [
        "如何衡量效果",
        "计划用任务完成率观察流程阻力，用独立答题正确率与错题复测通过率衡量掌握情况，用 AI 出题有效率和 7 日留存率跟踪内容质量与持续使用价值。这些是拟定指标，尚无运营数据。"
      ],
      [
        "个人收获",
        "练习了从用户痛点定义 MVP、设计提示词、接入检索增强生成、通过 GitHub 管理版本，以及结合固定样例与人工复核检查模型输出。"
      ],
      [
        "未来方向",
        "完善长期学习记忆和个性化推荐，扩展多学科测试，优化学习数据可视化与移动端体验。"
      ]
    ]
  }
]
const growthData = {
  "person": {
    "nickname": "小飞",
    "hometown": "河北省衡水市",
    "school": "天津工业大学",
    "education": "本科",
    "major": "网络空间安全",
    "tags": "积极　热情　乐观",
    "learning": "AI Agent、产品设计",
    "doing": "搭建自己的个人网站",
    "goal": "找到一份心仪的实习",
    "thought": "让想法落地比想法本身更重要。",
    "email": "1192628916@qq.com",
    "age": 20,
    "about": "我是小飞，来自河北衡水。\n在天津工业大学学习网络空间安全，也在生活中学习如何成为更好的自己。\n保持热情，保持好奇，保持乐观。慢慢探索，慢慢成长。",
    "chat": [
      [
        "你是一个怎样的人？",
        "一个对世界保持好奇，对生活保持热情的人。\n\n喜欢探索未知，也享受平凡生活中的小确幸。希望自己永远有勇气尝试，有能力改变，有耐心成长。"
      ],
      [
        "为什么对 AI 和产品感兴趣？",
        "我喜欢探索新鲜事物，而 AI 让我看到了很多以前想象不到的可能性。产品设计则让我有机会把这些可能性变成真实、有用的东西。"
      ],
      [
        "平时有什么兴趣爱好？",
        "喜欢旅行，去不同的城市感受不同的生活。\n\n喜欢运动，让身体保持活力；喜欢阅读，让思想保持丰富。也喜欢研究 AI 和新科技，探索未来的无限可能。\n\n在路上认识世界，在独处中认识自己。"
      ],
      [
        "你对未来有什么规划？",
        "不想过早给未来设限。趁着年轻，多尝试、多体验、多学习，找到真正热爱且愿意长期坚持的事情。"
      ],
      [
        "有什么想对我说的吗？",
        "谢谢你愿意花时间了解我。\n\n无论此刻的你正处于人生的哪个阶段，都希望你能坚定地走自己的路，慢一点也没关系。"
      ]
    ]
  },
  "jobs": [
    {
      "id": "ops",
      "title": "天津鼎新志成科技公司",
      "role": "运维实习生",
      "period": "2026.07 — 2026.09",
      "tags": "网络安全、Excel、数据整理、问题排查",
      "duties": "使用 Excel 整理每日攻击 IP 记录，完成信息录入、核对与汇总。\n参与暑期网络安全保障工作，检查设备运行状态，协助处理安全事件。",
      "reflection": "通过这段实习，我对网络安全相关的实际工作有了更直观的认识，也锻炼了自己的数据整理和问题处理能力，让我在做事时更加细心、严谨。"
    }
  ],
  "skills": [
    {
      "title": "Prompt",
      "branch": "AI 应用能力",
      "hidden": false,
      "description": "调整出题提示词，将评分细则移入参考答案。",
      "links": [
        "study"
      ]
    },
    {
      "title": "RAG",
      "branch": "AI 应用能力",
      "hidden": false,
      "description": "从学习资料中检索相关片段，辅助回答并核对引用。",
      "links": [
        "study"
      ]
    },
    {
      "title": "AI 编程",
      "branch": "AI 应用能力",
      "hidden": false,
      "description": "用 Codex 辅助开发、调试和迭代学习伴侣。",
      "links": [
        "study"
      ]
    },
    {
      "title": "需求分析",
      "branch": "产品能力",
      "hidden": false,
      "description": "从学习者难以判断掌握程度的问题出发，设计诊断与复测。",
      "links": [
        "study"
      ]
    },
    {
      "title": "产品迭代",
      "branch": "产品能力",
      "hidden": false,
      "description": "根据人工复核发现的问题，调整出题提示和展示规则。",
      "links": [
        "study"
      ]
    },
    {
      "title": "Excel",
      "branch": "数据分析",
      "hidden": false,
      "description": "整理、核对和汇总每日安全记录。",
      "links": [
        "ops"
      ]
    },
    {
      "title": "Python",
      "branch": "数据分析",
      "hidden": false,
      "description": "",
      "links": []
    },
    {
      "title": "SQL",
      "branch": "数据分析",
      "hidden": false,
      "description": "",
      "links": []
    },
    {
      "title": "网络安全",
      "branch": "技术能力",
      "hidden": false,
      "description": "参与暑期保障工作，检查设备运行状态。",
      "links": [
        "ops"
      ]
    },
    {
      "title": "HTML",
      "branch": "技术能力",
      "hidden": false,
      "description": "组织学习表单、答题区域和报告页面。",
      "links": [
        "study"
      ]
    },
    {
      "title": "CSS",
      "branch": "技术能力",
      "hidden": false,
      "description": "为学习页面设计响应式布局。",
      "links": [
        "study"
      ]
    },
    {
      "title": "JavaScript",
      "branch": "技术能力",
      "hidden": false,
      "description": "处理答题反馈、练习分配和进度记录。",
      "links": [
        "study"
      ]
    },
    {
      "title": "问题解决",
      "branch": "综合能力",
      "hidden": false,
      "description": "协助排查和处理安全事件。",
      "links": [
        "ops"
      ]
    }
  ],
  "trips": [
    {
      "title": "天津",
      "en": "Tianjin",
      "lon": 117.2,
      "lat": 39.13,
      "year": "2026",
      "art": "covers/0.png"
    },
    {
      "title": "衡水",
      "en": "Hengshui",
      "lon": 115.67,
      "lat": 37.74,
      "year": "2026",
      "art": "covers/1.png"
    },
    {
      "title": "沧州",
      "en": "Cangzhou",
      "lon": 116.84,
      "lat": 38.3,
      "year": "2026",
      "art": "covers/2.png"
    },
    {
      "title": "德州",
      "en": "Dezhou",
      "lon": 116.36,
      "lat": 37.44,
      "year": "2026",
      "art": "covers/3.png"
    },
    {
      "title": "沈阳",
      "en": "Shenyang",
      "lon": 123.43,
      "lat": 41.8,
      "year": "2026",
      "art": "covers/4.png"
    },
    {
      "title": "大连",
      "en": "Dalian",
      "lon": 121.61,
      "lat": 38.91,
      "year": "2026",
      "art": "covers/5.png"
    },
    {
      "title": "唐山",
      "en": "Tangshan",
      "lon": 118.18,
      "lat": 39.63,
      "year": "2026",
      "art": "covers/6.png"
    },
    {
      "title": "北京",
      "en": "Beijing",
      "lon": 116.41,
      "lat": 39.9,
      "year": "2025",
      "art": "covers/7.png"
    },
    {
      "title": "淄博",
      "en": "Zibo",
      "lon": 118.05,
      "lat": 36.81,
      "year": "2025",
      "art": "covers/8.png"
    },
    {
      "title": "石家庄",
      "en": "Shijiazhuang",
      "lon": 114.51,
      "lat": 38.04,
      "year": "2025",
      "art": "covers/9.png"
    },
    {
      "title": "济南",
      "en": "Jinan",
      "lon": 117.12,
      "lat": 36.65,
      "year": "2025",
      "art": "covers/10.png"
    },
    {
      "title": "青岛",
      "en": "Qingdao",
      "lon": 120.38,
      "lat": 36.07,
      "year": "2025",
      "art": "covers/11.png"
    },
    {
      "title": "苏州",
      "en": "Suzhou",
      "lon": 120.58,
      "lat": 31.3,
      "year": "2025",
      "art": "covers/12.png"
    },
    {
      "title": "徐州",
      "en": "Xuzhou",
      "lon": 117.28,
      "lat": 34.21,
      "year": "2025",
      "art": "covers/13.png"
    },
    {
      "title": "秦皇岛",
      "en": "Qinhuangdao",
      "lon": 119.6,
      "lat": 39.94,
      "year": "2024",
      "art": "covers/14.png"
    }
  ],
  "interests": [
    {
      "id": "sport",
      "title": "运动健身",
      "items": [
        "健身房力量训练",
        "篮球",
        "游泳"
      ],
      "notes": []
    },
    {
      "id": "read",
      "title": "阅读",
      "items": [
        "心理学",
        "历史人文",
        "小说文学",
        "经济与金融",
        "社会学"
      ],
      "notes": []
    },
    {
      "id": "ai",
      "title": "AI 与科技",
      "items": [
        "AI 大模型",
        "AI Agent 智能体",
        "AI 编程与独立开发",
        "AI 产品设计",
        "AI 自动化工作流",
        "前沿科技资讯",
        "AI 创业与商业模式"
      ],
      "notes": []
    }
  ],
  "essays": []
}
