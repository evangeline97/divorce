import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ShieldAlert,
  PhoneCall,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Copy,
  ExternalLink,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Shield,
  MessageSquare,
  Lock,
  Heart,
  FileCheck,
  Building2,
  Scale,
  Users,
  MapPin,
  ListTodo,
  Download,
  Printer,
  HelpCircle,
  TrendingUp,
  Share2,
  RefreshCw,
  Info,
  CheckSquare,
  Square,
  Check,
  Target,
  Plus,
  Trash2
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CustomTimelineEvent {
  id: string;
  title: string;
  date: string;
}

interface DivorceHelpStationViewProps {
  onBack?: () => void;
  onBackToWelcome?: () => void;
  initialTab?: ModuleTab;
}

export type ModuleTab =
  | 'safety'
  | 'property'
  | 'children'
  | 'facts'
  | 'demands'
  | 'pack'
  | 'resources'
  | 'tracker';

// Module 1 Safety Questions
const SAFETY_QUESTIONS = [
  { id: 'violence', text: '对方是否有暴力、肢体打骂、人身威胁或强行控制行为？' },
  { id: 'restriction', text: '对方是否限制您使用手机、银行卡、身份证或人身自由？' },
  { id: 'child_risk', text: '对方是否可能强行带走孩子、藏匿孩子或阻止您见孩子？' },
  { id: 'knows_divorce', text: '对方是否已知晓您有离婚打算或准备诉诸法律？' },
  { id: 'safe_place', text: '您是否有可以安全暂住的地点（如娘家、亲友家、庇护所等）？', isPositive: true },
  { id: 'trusted_contact', text: '您是否有可信赖的紧急联系人（能随时响应求助）？', isPositive: true },
  { id: 'need_external', text: '您当前是否急需外部干预（如警方、妇联庇护或保护令）？' },
];

// Module 2 Property Categories
const PROPERTY_CATEGORIES = [
  { id: 'housing', name: '房产（商品房/福利房/自建房）' },
  { id: 'car', name: '车辆（私家车/经营用车）' },
  { id: 'bank', name: '银行存款及个人账户' },
  { id: 'pay_apps', name: '微信零钱及支付宝账户' },
  { id: 'investment', name: '股票、基金及理财产品' },
  { id: 'insurance', name: '商业保险（人寿/年金/储蓄险等）' },
  { id: 'gongjijin', name: '住房公积金及职业年金' },
  { id: 'company', name: '公司、店铺股份及股权权益' },
  { id: 'business_income', name: '店铺经营收入与个体户进出账' },
  { id: 'lent_money', name: '借给别人的钱（债权）' },
  { id: 'joint_debt', name: '夫妻共同债务（房贷/车贷/共同借款）' },
  { id: 'personal_debt', name: '对方个人私下举债/网贷' },
  { id: 'valuables', name: '贵重物品（首饰/名表/收藏品等）' },
  { id: 'land_contract', name: '农村土地承包经营权及收益' },
  { id: 'zhaijidi', name: '宅基地及农村自建房屋' },
  { id: 'collective_share', name: '集体经济组织分红与征地补偿款' },
  { id: 'unknown_assets', name: '可能存在但自己完全不了解的隐匿财产' },
];

type PropertyStatus = 'exact' | 'rough' | 'has_doc' | 'unknown' | 'need_ask';

const PROPERTY_STATUS_OPTIONS: { value: PropertyStatus; label: string; color: string }[] = [
  { value: 'exact', label: '我知道具体情况', color: 'bg-[#2DAA75] text-white' },
  { value: 'rough', label: '我只知道大概', color: 'bg-[#FFE600] text-[#181816]' },
  { value: 'has_doc', label: '我有相关材料', color: 'bg-[#704CFF] text-white' },
  { value: 'unknown', label: '我完全不清楚', color: 'bg-[#FF1744] text-white' },
  { value: 'need_ask', label: '需要询问专业人士', color: 'bg-[#181816] text-white' },
];

// Module 4 Material Items
const MATERIAL_CATEGORIES = [
  {
    cat: '身份和婚姻材料',
    items: ['身份证/居住证', '结婚证/离婚证', '双方户口本', '居住证明/房屋租赁合同'],
  },
  {
    cat: '房产及贷款材料',
    items: ['房产证/不动产权证', '购房合同/预售合同', '银行按揭贷款合同', '还贷银行流水/收据'],
  },
  {
    cat: '银行和转账记录',
    items: ['银行卡流水账单', '微信支付导出流水', '支付宝交易明细', '大额转账凭证/借条'],
  },
  {
    cat: '保险、投资和公司材料',
    items: ['商业保险保单存单', '股票/基金账户开户及交割单', '公司营业执照/股权工商信息', '公司财务报表/分红记录'],
  },
  {
    cat: '孩子教育及医疗支出',
    items: ['孩子出生医学证明', '学费缴费收据/培训班发票', '医疗费用凭证/保险报销单', '日常养育主要支出账单'],
  },
  {
    cat: '抚养费支付记录',
    items: ['过往抚养费转账记录', '对方承诺支付的微信对话', '断付抚养费的时间节点记录'],
  },
  {
    cat: '报警、病历、照片和沟通记录',
    items: ['110报警回执/受案回执', '医院验伤诊断书/病历', '伤痕/家暴现场照片或视频', '威胁骚扰聊天记录截图/录音'],
  },
  {
    cat: '土地承包、宅基地及集体权益',
    items: ['土地承包经营权证', '宅基地使用权证/审批表', '集体经济组织成员身份证明', '村委会/集体分红发放凭证'],
  },
  {
    cat: '已签署的协议、调解书或判决书',
    items: ['婚内财产协议/分居协议', '人民调解委员会调解协议书', '法院民事判决书/调解书'],
  },
];

type MaterialStatus = 'owned' | 'know_where' | 'obtainable' | 'missing' | 'need_ask';

const MATERIAL_STATUS_OPTIONS: { value: MaterialStatus; label: string; color: string }[] = [
  { value: 'owned', label: '已经拥有', color: 'bg-[#2DAA75] text-white' },
  { value: 'know_where', label: '知道在哪里', color: 'bg-[#FFE600] text-[#181816]' },
  { value: 'obtainable', label: '可能能够依法取得', color: 'bg-[#704CFF] text-white' },
  { value: 'missing', label: '暂时没有', color: 'bg-[#FF1744] text-white' },
  { value: 'need_ask', label: '需要询问专业人士', color: 'bg-[#181816] text-white' },
];

// Module 5 Demands List
const DEMAND_OPTIONS = [
  { id: 'safety', label: '首先保护自己和孩子的安全' },
  { id: 'divorce_fast', label: '尽快解除婚姻关系' },
  { id: 'property_clear', label: '查清家庭财产' },
  { id: 'housing', label: '解决住房问题' },
  { id: 'child_custody', label: '争取合理的孩子安排（抚养权/照顾）' },
  { id: 'child_support', label: '获得稳定抚养费' },
  { id: 'joint_debt', label: '处理共同债务，避免背负不合理债务' },
  { id: 'hukou_land', label: '处理户口和农村土地/分红权益' },
  { id: 'stop_harassment', label: '要求对方停止骚扰与威胁' },
  { id: 'enforce_agreement', label: '执行已有协议、调解书或判决' },
];

export const DivorceHelpStationView: React.FC<DivorceHelpStationViewProps> = ({
  onBack,
  onBackToWelcome,
  initialTab = 'safety',
}) => {
  const [activeTab, setActiveTab] = useState<ModuleTab>(initialTab);
  const [top3Warning, setTop3Warning] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Quick exit handler
  const handleQuickExit = () => {
    window.location.href = 'https://www.baidu.com';
  };

  // State Module 1: Safety
  const [safetyAnswers, setSafetyAnswers] = useState<Record<string, boolean>>({
    violence: false,
    restriction: false,
    child_risk: false,
    knows_divorce: true,
    safe_place: true,
    trusted_contact: true,
    need_external: false,
  });

  // Calculate safety recommendation
  const getSafetyRecommendation = () => {
    if (safetyAnswers.violence || safetyAnswers.restriction || safetyAnswers.need_external) {
      return {
        type: 'danger',
        title: '🔴 存在紧急危险，优先保护人身安全',
        color: 'bg-[#FF1744] text-white border-[#181816]',
        desc: '建议优先拨打 110 报警、寻求妇联 12338 庇护或向法院申请人身安全保护令，切勿单独与对方在封闭空间协商！',
      };
    }
    if (safetyAnswers.child_risk || !safetyAnswers.safe_place) {
      return {
        type: 'urgent_help',
        title: '🟠 建议尽快寻求专业帮助',
        color: 'bg-[#FF9100] text-[#181816] border-[#181816]',
        desc: '涉及到孩子藏匿风险或暂无安全住处，建议联系当地妇联、社区或法律援助中心寻求临时支持。',
      };
    }
    if (safetyAnswers.knows_divorce && !safetyAnswers.trusted_contact) {
      return {
        type: 'caution',
        title: '🟡 建议避免单独协商',
        color: 'bg-[#FFE600] text-[#181816] border-[#181816]',
        desc: '对方已知晓离婚且无紧急危险，但沟通可能存在言语冲突，建议沟通时有信任的家人或律师陪同。',
      };
    }
    return {
      type: 'normal',
      title: '🟢 当前可以继续普通准备',
      color: 'bg-[#2DAA75] text-white border-[#181816]',
      desc: '人身环境暂属安全，可以冷静按部就班梳理财产、事实时间线与证据材料。',
    };
  };

  // State Module 2: Property Map
  const [propertyMap, setPropertyMap] = useState<Record<string, PropertyStatus>>({
    housing: 'rough',
    car: 'exact',
    bank: 'unknown',
    pay_apps: 'exact',
    investment: 'unknown',
    insurance: 'need_ask',
    gongjijin: 'rough',
    company: 'unknown',
    business_income: 'unknown',
    lent_money: 'unknown',
    joint_debt: 'has_doc',
    personal_debt: 'unknown',
    valuables: 'exact',
    land_contract: 'unknown',
    zhaijidi: 'unknown',
    collective_share: 'unknown',
    unknown_assets: 'unknown',
  });

  // State Module 3: Children & Life
  const [childrenState, setChildrenState] = useState({
    caregiver: '用户本人（母亲）主要照顾',
    expenses: '用户独自承担大部分医疗与学费',
    companionship: '对方极少参与日常生活与学校活动',
    housingSchool: '孩子目前在当地就读公立小学，跟随用户居住',
    paymentStatus: '对方已停止支付抚养费约6个月',
    userIncome: '自由职业/兼职，收入不够稳定',
    stableHousing: '目前租房，租期还剩半个月',
    needSupport: '急需临时生活与抚养费追索支持',
    desiredState: '维持孩子现有学校与生活环境不被打扰，获取稳定抚养费',
  });

  // State Module 4: Facts & Materials
  const [marriageTimeline, setMarriageTimeline] = useState({
    weddingDate: '2018年05月',
    childBirthDate: '2019年08月',
    housePurchaseDate: '2020年11月',
    conflictDate: '2023年04月',
    separationDate: '2023年09月（分居至今约11个月）',
    stopPaymentDate: '2024年02月',
    proposeDivorceDate: '2024年05月',
    signedAgreementDate: '暂未签署任何协议',
  });

  // Custom Timeline Events
  const [customEvents, setCustomEvents] = useState<CustomTimelineEvent[]>([
    { id: '1', title: '第一次报警/出警记录', date: '2023年06月' },
  ]);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState('');

  const handleAddCustomEvent = () => {
    if (!newEventTitle.trim()) return;
    const newEv: CustomTimelineEvent = {
      id: Date.now().toString(),
      title: newEventTitle.trim(),
      date: newEventDate.trim() || '未填日期',
    };
    setCustomEvents([...customEvents, newEv]);
    setNewEventTitle('');
    setNewEventDate('');
  };

  const handleDeleteCustomEvent = (id: string) => {
    setCustomEvents(customEvents.filter((ev) => ev.id !== id));
  };

  const handleUpdateCustomEvent = (id: string, field: 'title' | 'date', value: string) => {
    setCustomEvents(
      customEvents.map((ev) => (ev.id === id ? { ...ev, [field]: value } : ev))
    );
  };

  const [materialMap, setMaterialMap] = useState<Record<string, MaterialStatus>>({
    '身份证/居住证': 'owned',
    '结婚证/离婚证': 'owned',
    '双方户口本': 'know_where',
    '居住证明/房屋租赁合同': 'owned',
    '孩子出生医学证明': 'owned',
    '微信支付导出流水': 'owned',
    '110报警回执/受案回执': 'missing',
    '房产证/不动产权证': 'know_where',
    '银行卡流水账单': 'obtainable',
    '学费缴费收据/发票': 'owned',
    '威胁骚扰聊天记录截图/录音': 'owned',
  });

  // State Module 5: Demands
  const [selectedDemands, setSelectedDemands] = useState<string[]>([
    'safety',
    'child_custody',
    'child_support',
    'housing',
    'property_clear',
  ]);
  const [top3Demands, setTop3Demands] = useState<string[]>([
    'safety',
    'child_custody',
    'child_support',
  ]);
  const [negotiableItems, setNegotiableItems] = useState('财产分割比例可微调，家电车位可放弃');
  const [nonNegotiableItems, setNonNegotiableItems] = useState('孩子的抚养权归我，对方必须按月支付抚养费并保证探视安全');
  const [keyQuestions, setKeyQuestions] = useState('对方隐匿公司流水该如何向法院申请调取？我不符合法援能否申请缓交诉讼费？');

  // State Module 6: Location & Resource Center
  const [location, setLocation] = useState({
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
  });
  const [financialStatus, setFinancialStatus] = useState<'low' | 'medium' | 'high'>('low');

  // Legal Aid Eligibility Assessment
  const getLegalAidAssessment = () => {
    if (financialStatus === 'low') {
      return {
        tag: '可能符合',
        badgeColor: 'bg-[#2DAA75] text-white',
        desc: `根据《法律援助法》及${location.province}相关规定，无独立经济来源或家庭人均收入低于当地低保/低收入标准的当事人，在请求给付抚养费、追索婚姻财产或遭遇家暴时，可能符合法律援助条件。`,
      };
    }
    return {
      tag: '需要当地机构进一步确认',
      badgeColor: 'bg-[#FFE600] text-[#181816]',
      desc: '各省、自治区、直辖市根据当地经济确定经济困难标准。建议直接拨打 12348 咨询或前往区县法律援助中心现场窗口审核。',
    };
  };

  // State Module 8: Action Tracker & Feedback Loop
  const [actionProgress, setActionProgress] = useState<Record<string, boolean>>({
    pack_done: true,
    called_12348: false,
    contacted_aid_center: false,
    asked_supplements: false,
    submitted_app: false,
    booked_lawyer: false,
    applied_mediation: false,
  });

  const [expandedBottlenecks, setExpandedBottlenecks] = useState<Record<string, boolean>>({});

  const toggleBottleneck = (id: string) => {
    const next = !expandedBottlenecks[id];
    setExpandedBottlenecks(prev => ({ ...prev, [id]: next }));
    if (next) {
      confetti({ particleCount: 25, spread: 50 });
    }
  };

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Scroll to top automatically when activeTab changes, and scroll active tab into view center
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (tabRefs.current[activeTab]) {
      tabRefs.current[activeTab]?.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeTab]);

  const [copiedPack, setCopiedPack] = useState(false);
  const [copiedFullDoc, setCopiedFullDoc] = useState(false);

  const getFullDocumentText = () => {
    const top3Str = top3Demands.map(id => DEMAND_OPTIONS.find(d => d.id === id)?.label).join('、');
    const ownedDocs = Object.entries(materialMap).filter(([_, st]) => st === 'owned').map(([k]) => k).join('、');
    const missingDocs = Object.entries(materialMap).filter(([_, st]) => st === 'missing' || st === 'obtainable').map(([k]) => k).join('、');

    const propertyItemsStr = PROPERTY_CATEGORIES.map(cat => {
      const st = propertyMap[cat.id] || 'unknown';
      const label = PROPERTY_STATUS_OPTIONS.find(o => o.value === st)?.label || '未设置';
      return `  - ${cat.name}: ${label}`;
    }).join('\n');

    const customEventsStr = customEvents.length > 0
      ? customEvents.map(ev => `  - ${ev.title}: ${ev.date}`).join('\n')
      : '  - 暂无自定义新增事件';

    return `================================================
           《我的离婚准备包》档案文档
================================================

一、当事人情况说明 (摘要)
------------------------------------------------
· 当事人位置：${location.province} ${location.city} ${location.district}
· 婚姻状态与分居节点：${marriageTimeline.weddingDate} 登记结婚 | ${marriageTimeline.separationDate}
· 子女与照顾归属：${childrenState.caregiver}，${childrenState.housingSchool}
· 经济与抚养费状况：当事人收入 [${childrenState.userIncome}]，对方支付状态 [${childrenState.paymentStatus}]
· 安全评估与建议：${getSafetyRecommendation().title}
· 前三大核心诉求：${top3Str || '未选择'}

二、婚姻重要事件时间线
------------------------------------------------
· 登记结婚时间：${marriageTimeline.weddingDate}
· 孩子出生时间：${marriageTimeline.childBirthDate}
· 购房/借贷节点：${marriageTimeline.housePurchaseDate}
· 分居节点：${marriageTimeline.separationDate}
· 停止支付抚养费节点：${marriageTimeline.stopPaymentDate}
· 提出离婚/协议节点：${marriageTimeline.proposeDivorceDate}
自定义增加重要事件：
${customEventsStr}

三、家庭财产地图清单
------------------------------------------------
${propertyItemsStr}

四、材料准备分类清单
------------------------------------------------
【已经拥有/掌握在手中的材料】：
  ${ownedDocs || '暂无'}

【缺失或需要专业调取的材料】：
  ${missingDocs || '暂无'}

五、核心诉求与谈判底线
------------------------------------------------
· 前三大核心目标：${top3Str || '未选择'}
· 我暂时可以协商妥协的事项：${negotiableItems || '无'}
· 我绝对不能接受/底线红线事项：${nonNegotiableItems || '无'}
· 向专业人士请教的核心问题：${keyQuestions || '无'}

六、建议您近期优先完成的三件事
------------------------------------------------
1. 整理现有纸质材料包：将已有的身份证、结婚证/判决书、孩子出生证明及收据原件复印并妥善留存。
2. 携带本准备包联系 12348：向当地 12348 公共法律服务热线或法援中心咨询经济困难认定与材料补充。
3. 专业审核前切勿盲目签字：在未经专业律师或法律援助人员审核前，不签署任何无法完全理解后果的财产协议。

七、求助沟通稿 (拨打电话或现场咨询时照着念)
------------------------------------------------
“您好！我和对方于${marriageTimeline.weddingDate}结婚，目前处于${marriageTimeline.separationDate}状态。我们有孩子，目前由${childrenState.caregiver}照顾。我现在最需要解决的是：${top3Str}。我已经掌握的材料包括${ownedDocs}。作为婚姻中的弱势方，我想咨询是否符合法律援助申请条件或可以获得专业法律协助。请问我应该向哪个机构申请，还需要准备什么材料？”

================================================
生成时间: ${new Date().toLocaleDateString('zh-CN')}
用于向 12348、妇联、社区或法援律师快速出示与沟通
================================================`;
  };

  const handleCopyFullDocument = () => {
    navigator.clipboard.writeText(getFullDocumentText());
    setCopiedFullDoc(true);
    setTimeout(() => setCopiedFullDoc(false), 2000);
  };

  const handleCopyScript = () => {
    const scriptText = `【求助沟通稿 (可照着念)】
我和对方于${marriageTimeline.weddingDate}结婚，目前处于${marriageTimeline.separationDate}状态。
我们有${childrenState.companionship ? '1名' : '子女'}孩子，目前由${childrenState.caregiver}。
我现在最需要解决的是：${top3Demands.map(id => DEMAND_OPTIONS.find(d => d.id === id)?.label).join('、')}。
我已经掌握的材料包括：${Object.entries(materialMap).filter(([_, st]) => st === 'owned').map(([k]) => k).join('、')}。
我作为婚姻中的弱势方，想咨询是否符合法律援助申请条件或可以获得专业法律协助。
请问我应该向哪个机构申请，还需要准备什么材料？`;
    navigator.clipboard.writeText(scriptText);
    setCopiedPack(true);
    setTimeout(() => setCopiedPack(false), 2000);
  };

  const [copiedStationUrl, setCopiedStationUrl] = useState(false);
  const [isLawyerModalOpen, setIsLawyerModalOpen] = useState(false);
  const [lawyerContact, setLawyerContact] = useState('');
  const [lawyerSubmitSuccess, setLawyerSubmitSuccess] = useState(false);

  const handleShareStation = async () => {
    try {
      const shareUrl = `${window.location.origin}${window.location.pathname}`;
      const shareText = `离婚准备包｜安心防坑准备站\n帮助弱势方梳理财产、孩子安排与维权路径\n👉 点击直接使用：${shareUrl}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
    } catch (e) {
      console.warn(e);
    }
    setCopiedStationUrl(true);
    setTimeout(() => setCopiedStationUrl(false), 2000);
  };

  return (
    <div className="w-full min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-sans pb-24">
      
      {/* Top Header Bar - Deep Trust Navy */}
      <div className="bg-[#0F172A] text-white py-3.5 px-4 sm:px-8 sticky top-0 z-50 border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Brand/App Title */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center font-black border border-teal-400/30 shadow-sm">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <span className="font-black text-base sm:text-lg text-white tracking-wide block leading-none">
                离婚准备包 <span className="text-xs text-teal-300 font-medium ml-1.5 hidden sm:inline">| 安心防坑准备站</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onBackToWelcome && (
              <button
                onClick={onBackToWelcome}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs sm:text-sm border border-slate-700 flex items-center gap-1.5 transition cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4 text-teal-400" />
                <span className="hidden sm:inline">返回安抚页</span>
                <span className="sm:hidden">安抚页</span>
              </button>
            )}

            {/* Join as Lawyer */}
            <button
              onClick={() => setIsLawyerModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm border border-purple-500 flex items-center gap-1.5 transition cursor-pointer shrink-0"
            >
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">我是离婚律师</span>
              <span className="sm:hidden">律师入驻</span>
            </button>
            
            {/* Share Station URL */}
            <button
              onClick={handleShareStation}
              title="复制专属分享网址"
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs sm:text-sm border border-slate-700 flex items-center gap-1.5 transition cursor-pointer shrink-0"
            >
              <Share2 className="w-4 h-4 text-teal-400" />
              <span>{copiedStationUrl ? '已复制网址' : '分享'}</span>
            </button>

            {/* Quick Exit Button -> Privacy Protection */}
            <button
              onClick={onBack || handleQuickExit}
              title="快速离开当前页面，跳转至安全页面"
              className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm border border-rose-500/30 flex items-center gap-1.5 transition cursor-pointer shadow-sm shrink-0"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>安全退出</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Body Container */}
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-6 sm:pt-8 flex-1 space-y-6">

        {/* Navigation Tabs Bar */}
        <div className="bg-white/90 backdrop-blur p-2 rounded-2xl border border-slate-200/90 shadow-sm flex items-center gap-1.5 sm:gap-2 overflow-x-auto text-xs font-bold scrollbar-none">
          <button
            ref={(el) => { tabRefs.current['safety'] = el; }}
            onClick={() => setActiveTab('safety')}
            className={`px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'safety' ? 'bg-rose-600 text-white font-black shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>1. 我的安全</span>
          </button>

          <button
            ref={(el) => { tabRefs.current['property'] = el; }}
            onClick={() => setActiveTab('property')}
            className={`px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'property' ? 'bg-indigo-600 text-white font-black shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>2. 财产地图</span>
          </button>

          <button
            ref={(el) => { tabRefs.current['children'] = el; }}
            onClick={() => setActiveTab('children')}
            className={`px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'children' ? 'bg-pink-600 text-white font-black shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>3. 孩子与生活</span>
          </button>

          <button
            ref={(el) => { tabRefs.current['facts'] = el; }}
            onClick={() => setActiveTab('facts')}
            className={`px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'facts' ? 'bg-teal-600 text-white font-black shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>4. 事实与证据</span>
          </button>

          <button
            ref={(el) => { tabRefs.current['demands'] = el; }}
            onClick={() => setActiveTab('demands')}
            className={`px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'demands' ? 'bg-amber-600 text-white font-black shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>5. 我的诉求</span>
          </button>

          <button
            ref={(el) => { tabRefs.current['pack'] = el; }}
            onClick={() => setActiveTab('pack')}
            className={`px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'pack' ? 'bg-emerald-600 text-white font-black shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 fill-current" />
            <span>6. 我的准备包</span>
          </button>

          <button
            ref={(el) => { tabRefs.current['resources'] = el; }}
            onClick={() => setActiveTab('resources')}
            className={`px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'resources' ? 'bg-slate-900 text-white font-black shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <PhoneCall className="w-3.5 h-3.5 text-teal-400" />
            <span>7. 沟通稿与法援资源</span>
          </button>

          <button
            ref={(el) => { tabRefs.current['tracker'] = el; }}
            onClick={() => setActiveTab('tracker')}
            className={`px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'tracker' ? 'bg-blue-600 text-white font-black shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>8. 行动进度</span>
          </button>
          
        </div>

        {/* TAB 1: SAFETY MODULE */}
        {activeTab === 'safety' && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Questions List */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#181816] space-y-6 shadow-brutal-sm">
              <div className="flex items-center justify-between border-b pb-4 border-[#181816]/10">
                <div>
                  <h2 className="text-lg font-black text-[#181816] font-display-creative flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-[#FF1744]" />
                    <span>判断人身安全与控制风险（点击选择）</span>
                  </h2>
                  <p className="text-xs text-[#181816]/70 mt-1">
                    系统根据实际情况提供行动边界建议，协助您在安全的前提下开展准备。
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {SAFETY_QUESTIONS.map((q) => {
                  const val = safetyAnswers[q.id];
                  return (
                    <div
                      key={q.id}
                      onClick={() => setSafetyAnswers({ ...safetyAnswers, [q.id]: !val })}
                      className={`p-4 rounded-2xl border-2 text-xs sm:text-sm font-black flex items-center justify-between gap-4 cursor-pointer transition ${
                        val
                          ? q.isPositive
                            ? 'bg-[#2DAA75]/15 border-[#2DAA75] text-[#181816]'
                            : 'bg-[#FF1744]/15 border-[#FF1744] text-[#FF1744]'
                          : 'bg-[#FAF7F2] border-[#181816]/20 text-[#181816]/70 hover:border-[#181816]'
                      }`}
                    >
                      <span>{q.text}</span>
                      <div className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 ${
                        val
                          ? q.isPositive
                            ? 'bg-[#2DAA75] text-white'
                            : 'bg-[#FF1744] text-white'
                          : 'bg-black/10 text-[#181816]'
                      }`}>
                        {val ? (q.isPositive ? '具备安全保障' : '存在此情况') : '未发生 / 否'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recommendation Result Banner (Placed after selection) */}
            {(() => {
              const rec = getSafetyRecommendation();
              return (
                <div className={`p-6 rounded-3xl border-3 ${rec.color} space-y-3 shadow-brutal`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black tracking-wider uppercase">模块一：安全风险综合判断</span>
                    <span className="text-xs font-mono bg-black/20 px-2.5 py-1 rounded-full text-white font-bold">
                      非评分逻辑 · 保护第一
                    </span>
                  </div>
                  <h2 className="text-xl font-black font-display-creative">{rec.title}</h2>
                  <p className="text-xs sm:text-sm leading-relaxed font-medium">{rec.desc}</p>
                </div>
              );
            })()}

            {/* Emergency Hotline Action Box */}
            <div className="bg-[#FFF0F2] p-6 rounded-3xl border-2 border-[#FF1744] space-y-4">
              <div className="flex items-center gap-3 text-[#FF1744] font-black text-sm">
                <AlertTriangle className="w-5 h-5" />
                <span>紧急维权资源直接拨号</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href="tel:110"
                  className="p-4 bg-white rounded-2xl border-2 border-[#FF1744] flex items-center justify-between hover:bg-[#FF1744] hover:text-white transition group"
                >
                  <div>
                    <div className="font-black text-sm text-[#FF1744] group-hover:text-white">110 人身安全报警</div>
                    <div className="text-xs text-[#181816]/60 group-hover:text-white/80">遇暴力打骂威胁请第一时间拨打</div>
                  </div>
                  <PhoneCall className="w-5 h-5 text-[#FF1744] group-hover:text-white" />
                </a>

                <a
                  href="tel:12338"
                  className="p-4 bg-white rounded-2xl border-2 border-[#EC4899] flex items-center justify-between hover:bg-[#EC4899] hover:text-white transition group"
                >
                  <div>
                    <div className="font-black text-sm text-[#EC4899] group-hover:text-white">12338 妇联维权热线</div>
                    <div className="text-xs text-[#181816]/60 group-hover:text-white/80">寻求庇护救助与妇联维权指导</div>
                  </div>
                  <PhoneCall className="w-5 h-5 text-[#EC4899] group-hover:text-white" />
                </a>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveTab('property')}
                className="px-8 py-3.5 rounded-2xl bg-[#704CFF] text-white font-black text-sm hover:bg-[#5C3BD9] border-2 border-[#181816] shadow-brutal transition flex items-center gap-2 cursor-pointer"
              >
                <span>下一步：梳理家庭财产地图 &rarr;</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: FAMILY PROPERTY MAP */}
        {activeTab === 'property' && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Header Description */}
            <div className="bg-[#704CFF] text-white p-6 rounded-3xl border-3 border-[#181816] shadow-brutal space-y-2">
              <h2 className="text-xl font-black font-display-creative flex items-center gap-2">
                <Building2 className="w-6 h-6 text-[#FFE600]" />
                <span>模块二：家庭财产地图</span>
              </h2>
              <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-medium">
                先帮助您看见“家里到底有什么”，而不是直接预测能分多少。请逐项选择您对该项财产的了解程度。
              </p>
            </div>

            {/* Safety Warning Banner */}
            <div className="bg-[#FFF0F2] border-2 border-[#FF1744] p-4 rounded-2xl text-xs sm:text-sm font-bold text-[#FF1744] flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <span>
                <strong>法律与安全边界声明：</strong> 本产品严禁并拒绝教导用户非法登录他人账户、偷拍私密文档、盗取私密材料或恶意隐匿/转移财产。所有材料均应依法合规获取或申请法院开具调查令。
              </span>
            </div>

            {/* Property Category List */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#181816] space-y-6 shadow-brutal-sm">
              <div className="space-y-4">
                {PROPERTY_CATEGORIES.map((item) => {
                  const currentStatus = propertyMap[item.id] || 'unknown';
                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl border-2 border-[#181816]/15 bg-[#FAF7F2] space-y-3"
                    >
                      <div className="font-black text-sm text-[#181816] flex items-center justify-between">
                        <span>{item.name}</span>
                        <span className="text-xs font-mono text-[#181816]/60">ID: {item.id}</span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {PROPERTY_STATUS_OPTIONS.map((opt) => {
                          const isSelected = currentStatus === opt.value;
                          return (
                            <button
                              key={opt.value}
                              onClick={() => setPropertyMap({ ...propertyMap, [item.id]: opt.value })}
                              className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black transition cursor-pointer ${
                                isSelected
                                  ? `${opt.color} border-[#181816] shadow-sm`
                                  : 'bg-white text-[#181816]/70 border-[#181816]/20 hover:border-[#181816]'
                              }`}
                            >
                              {isSelected ? '✓ ' : ''}{opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => setActiveTab('safety')}
                className="px-6 py-3 rounded-2xl bg-white text-[#181816] font-extrabold text-xs border-2 border-[#181816] hover:bg-[#FAF7F2] transition cursor-pointer"
              >
                &larr; 返回上一步
              </button>
              <button
                onClick={() => setActiveTab('children')}
                className="px-8 py-3.5 rounded-2xl bg-[#EC4899] text-white font-black text-sm hover:bg-[#DB2777] border-2 border-[#181816] shadow-brutal transition flex items-center gap-2 cursor-pointer"
              >
                <span>下一步：孩子与生活安排 &rarr;</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: CHILDREN & LIFE ARRANGEMENTS */}
        {activeTab === 'children' && (
          <div className="space-y-6 animate-fadeIn">
            
            <div className="bg-[#EC4899] text-white p-6 rounded-3xl border-3 border-[#181816] shadow-brutal space-y-2">
              <h2 className="text-xl font-black font-display-creative flex items-center gap-2">
                <Heart className="w-6 h-6 text-[#FFE600]" />
                <span>模块三：孩子与生活安排</span>
              </h2>
              <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-medium">
                整理照顾事实、支出凭证与维持孩子生活稳定的实际诉求。*产品只帮助整理客观事实，不直接承诺抚养权结果。
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#181816] space-y-6 shadow-brutal-sm text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                
                <div className="space-y-2">
                  <label className="font-black text-[#181816] block">1. 孩子目前主要由谁照顾？</label>
                  <input
                    type="text"
                    value={childrenState.caregiver}
                    onChange={(e) => setChildrenState({ ...childrenState, caregiver: e.target.value })}
                    className="w-full p-3 rounded-xl border-2 border-[#181816]/30 bg-[#FAF7F2] font-bold focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="font-black text-[#181816] block">2. 日常教育和医疗费用负担情况？</label>
                  <input
                    type="text"
                    value={childrenState.expenses}
                    onChange={(e) => setChildrenState({ ...childrenState, expenses: e.target.value })}
                    className="w-full p-3 rounded-xl border-2 border-[#181816]/30 bg-[#FAF7F2] font-bold focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="font-black text-[#181816] block">3. 双方陪伴孩子的实际情况？</label>
                  <input
                    type="text"
                    value={childrenState.companionship}
                    onChange={(e) => setChildrenState({ ...childrenState, companionship: e.target.value })}
                    className="w-full p-3 rounded-xl border-2 border-[#181816]/30 bg-[#FAF7F2] font-bold focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="font-black text-[#181816] block">4. 孩子的居住和上学安排？</label>
                  <input
                    type="text"
                    value={childrenState.housingSchool}
                    onChange={(e) => setChildrenState({ ...childrenState, housingSchool: e.target.value })}
                    className="w-full p-3 rounded-xl border-2 border-[#181816]/30 bg-[#FAF7F2] font-bold focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="font-black text-[#181816] block">5. 对方是否持续支付费用？</label>
                  <select
                    value={childrenState.paymentStatus}
                    onChange={(e) => setChildrenState({ ...childrenState, paymentStatus: e.target.value })}
                    className="w-full p-3 rounded-xl border-2 border-[#181816]/30 bg-[#FAF7F2] font-bold focus:bg-white focus:outline-none"
                  >
                    <option value="按时按额持续支付">按时按额持续支付</option>
                    <option value="断断续续，拖延支付">断断续续，拖延支付</option>
                    <option value="已停止支付抚养费（3-6个月）">已停止支付抚养费（3-6个月）</option>
                    <option value="已长期完全拒绝支付（半年以上）">已长期完全拒绝支付（半年以上）</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="font-black text-[#181816] block">6. 用户离婚后的独立收入来源？</label>
                  <input
                    type="text"
                    value={childrenState.userIncome}
                    onChange={(e) => setChildrenState({ ...childrenState, userIncome: e.target.value })}
                    className="w-full p-3 rounded-xl border-2 border-[#181816]/30 bg-[#FAF7F2] font-bold focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="col-span-1 sm:col-span-2 space-y-2">
                  <label className="font-black text-[#181816] block">7. 您最希望维持的孩子生活状态与诉求？</label>
                  <textarea
                    rows={2}
                    value={childrenState.desiredState}
                    onChange={(e) => setChildrenState({ ...childrenState, desiredState: e.target.value })}
                    className="w-full p-3 rounded-xl border-2 border-[#181816]/30 bg-[#FAF7F2] font-bold focus:bg-white focus:outline-none"
                  />
                </div>

              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => setActiveTab('property')}
                className="px-6 py-3 rounded-2xl bg-white text-[#181816] font-extrabold text-xs border-2 border-[#181816] hover:bg-[#FAF7F2] transition cursor-pointer"
              >
                &larr; 返回上一步
              </button>
              <button
                onClick={() => setActiveTab('facts')}
                className="px-8 py-3.5 rounded-2xl bg-[#2DAA75] text-white font-black text-sm hover:bg-[#228B5E] border-2 border-[#181816] shadow-brutal transition flex items-center gap-2 cursor-pointer"
              >
                <span>下一步：事实时间线与证据清单 &rarr;</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: FACTS, TIMELINE & MATERIALS */}
        {activeTab === 'facts' && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Timeline Sub-section */}
            <div className="bg-[#2DAA75] text-white p-6 rounded-3xl border-3 border-[#181816] shadow-brutal space-y-2">
              <h2 className="text-xl font-black font-display-creative flex items-center gap-2">
                <FileText className="w-6 h-6 text-[#FFE600]" />
                <span>模块四：婚姻事件时间线与材料清单</span>
              </h2>
              <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-medium">
                将零散记忆转化为法援律师或法院快速读懂的时间线与材料地图。
              </p>
            </div>

            {/* Timeline Input Card */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#181816] space-y-6 shadow-brutal-sm">
              <h3 className="text-base font-black text-[#181816] font-display-creative flex items-center gap-2 border-b pb-3 border-[#181816]/10">
                <Clock className="w-5 h-5 text-[#704CFF]" />
                <span>1. 婚姻关键事件时间线</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="space-y-1">
                  <label className="font-bold text-[#181816]">登记结婚时间：</label>
                  <input
                    type="text"
                    value={marriageTimeline.weddingDate}
                    onChange={(e) => setMarriageTimeline({ ...marriageTimeline, weddingDate: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-[#181816]/30 font-bold bg-[#FAF7F2]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#181816]">子女出生时间：</label>
                  <input
                    type="text"
                    value={marriageTimeline.childBirthDate}
                    onChange={(e) => setMarriageTimeline({ ...marriageTimeline, childBirthDate: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-[#181816]/30 font-bold bg-[#FAF7F2]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#181816]">购房/重大借款时间：</label>
                  <input
                    type="text"
                    value={marriageTimeline.housePurchaseDate}
                    onChange={(e) => setMarriageTimeline({ ...marriageTimeline, housePurchaseDate: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-[#181816]/30 font-bold bg-[#FAF7F2]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#181816]">开始分居时间：</label>
                  <input
                    type="text"
                    value={marriageTimeline.separationDate}
                    onChange={(e) => setMarriageTimeline({ ...marriageTimeline, separationDate: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-[#181816]/30 font-bold bg-[#FAF7F2]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#181816]">停付抚养费/家暴节点：</label>
                  <input
                    type="text"
                    value={marriageTimeline.stopPaymentDate}
                    onChange={(e) => setMarriageTimeline({ ...marriageTimeline, stopPaymentDate: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-[#181816]/30 font-bold bg-[#FAF7F2]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#181816]">提出离婚或开具文书时间：</label>
                  <input
                    type="text"
                    value={marriageTimeline.proposeDivorceDate}
                    onChange={(e) => setMarriageTimeline({ ...marriageTimeline, proposeDivorceDate: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-[#181816]/30 font-bold bg-[#FAF7F2]"
                  />
                </div>
              </div>

              {/* Custom Timeline Events Manager */}
              <div className="pt-4 border-t-2 border-dashed border-[#181816]/20 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-xs sm:text-sm text-[#181816] flex items-center gap-2 font-display-creative">
                    <Sparkles className="w-4 h-4 text-[#704CFF] fill-[#704CFF]/20" />
                    <span>自定义增加重要事件（如：报警、就医、协议、财产变动等）</span>
                  </h4>
                  <span className="text-[11px] font-bold text-[#704CFF] bg-[#704CFF]/10 px-2.5 py-0.5 rounded-full">
                    已增加 {customEvents.length} 项
                  </span>
                </div>

                {/* List of custom events */}
                {customEvents.length > 0 && (
                  <div className="space-y-2.5">
                    {customEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-3 bg-[#FAF7F2] rounded-2xl border-2 border-[#181816]/20 flex flex-col sm:flex-row items-center gap-2 sm:gap-3"
                      >
                        <div className="w-full sm:w-1/2">
                          <input
                            type="text"
                            value={ev.title}
                            onChange={(e) => handleUpdateCustomEvent(ev.id, 'title', e.target.value)}
                            placeholder="事件说明"
                            className="w-full p-2 rounded-xl border border-[#181816]/30 font-bold bg-white text-xs sm:text-sm"
                          />
                        </div>
                        <div className="w-full sm:w-2/5">
                          <input
                            type="text"
                            value={ev.date}
                            onChange={(e) => handleUpdateCustomEvent(ev.id, 'date', e.target.value)}
                            placeholder="发生时间节点"
                            className="w-full p-2 rounded-xl border border-[#181816]/30 font-bold bg-white text-xs sm:text-sm"
                          />
                        </div>
                        <div className="w-full sm:w-auto flex justify-end shrink-0">
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomEvent(ev.id)}
                            className="px-3 py-1.5 rounded-xl bg-[#FF1744]/10 text-[#FF1744] hover:bg-[#FF1744] hover:text-white font-black text-xs transition cursor-pointer flex items-center gap-1 border border-[#FF1744]/30"
                            title="删除事件"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>删除</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Event Form */}
                <div className="p-4 bg-[#704CFF]/5 rounded-2xl border-2 border-dashed border-[#704CFF]/30 space-y-3">
                  <div className="text-xs font-black text-[#704CFF] flex items-center gap-1.5">
                    <Plus className="w-4 h-4" />
                    <span>自定义添加新事件</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                    <input
                      type="text"
                      value={newEventTitle}
                      onChange={(e) => setNewEventTitle(e.target.value)}
                      placeholder="事件名称 (如: 第一次报警受案记录)"
                      className="sm:col-span-2 p-2.5 rounded-xl border-2 border-[#181816]/30 font-bold bg-white text-xs sm:text-sm"
                    />
                    <input
                      type="text"
                      value={newEventDate}
                      onChange={(e) => setNewEventDate(e.target.value)}
                      placeholder="发生时间 (如: 2023年06月)"
                      className="sm:col-span-2 p-2.5 rounded-xl border-2 border-[#181816]/30 font-bold bg-white text-xs sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomEvent}
                      className="sm:col-span-1 px-4 py-2.5 rounded-xl bg-[#704CFF] text-white font-black text-xs sm:text-sm hover:bg-[#5C3BD9] transition cursor-pointer flex items-center justify-center gap-1 shadow-brutal-sm"
                    >
                      <Plus className="w-4 h-4" />
                      <span>添加事件</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Material Checklist Card */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#181816] space-y-6 shadow-brutal-sm">
              <h3 className="text-base font-black text-[#181816] font-display-creative flex items-center gap-2 border-b pb-3 border-[#181816]/10">
                <FileCheck className="w-5 h-5 text-[#2DAA75]" />
                <span>2. 维权材料分布标记（点击更新状态）</span>
              </h3>

              <div className="space-y-6">
                {MATERIAL_CATEGORIES.map((catGroup) => (
                  <div key={catGroup.cat} className="space-y-3">
                    <h4 className="font-black text-xs sm:text-sm text-[#704CFF] font-typewriter uppercase tracking-wider">
                      ▪ {catGroup.cat}
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {catGroup.items.map((docItem) => {
                        const st = materialMap[docItem] || 'missing';
                        return (
                          <div
                            key={docItem}
                            className="p-3.5 rounded-2xl border-2 border-[#181816]/15 bg-[#FAF7F2] space-y-2"
                          >
                            <div className="font-black text-xs text-[#181816] flex items-center justify-between">
                              <span>{docItem}</span>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              {MATERIAL_STATUS_OPTIONS.map((opt) => {
                                const isSel = st === opt.value;
                                return (
                                  <button
                                    key={opt.value}
                                    onClick={() => setMaterialMap({ ...materialMap, [docItem]: opt.value })}
                                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-black transition cursor-pointer ${
                                      isSel
                                        ? `${opt.color} border-[#181816] shadow-sm`
                                        : 'bg-white text-[#181816]/70 border-[#181816]/20 hover:border-[#181816]'
                                    }`}
                                  >
                                    {isSel ? '✓ ' : ''}{opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => setActiveTab('children')}
                className="px-6 py-3 rounded-2xl bg-white text-[#181816] font-extrabold text-xs border-2 border-[#181816] hover:bg-[#FAF7F2] transition cursor-pointer"
              >
                &larr; 返回上一步
              </button>
              <button
                onClick={() => setActiveTab('demands')}
                className="px-8 py-3.5 rounded-2xl bg-[#FF9100] text-[#181816] font-black text-sm hover:bg-[#E08000] border-2 border-[#181816] shadow-brutal transition flex items-center gap-2 cursor-pointer"
              >
                <span>下一步：整理我的核心诉求 &rarr;</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 5: DEMANDS & GOALS */}
        {activeTab === 'demands' && (
          <div className="space-y-6 animate-fadeIn">
            
            <div className="bg-[#FF9100] text-[#181816] p-6 rounded-3xl border-3 border-[#181816] shadow-brutal space-y-2">
              <h2 className="text-xl font-black font-display-creative flex items-center gap-2">
                <Target className="w-6 h-6 text-[#181816]" />
                <span>模块五：我的诉求与协商边界</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#181816]/90 leading-relaxed font-bold">
                帮助您从“我什么都想要”的焦虑情绪中提炼出前三大核心目标、可被妥协事项与不可触碰底线。
              </p>
            </div>

            {/* Demand Picker */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#181816] space-y-6 shadow-brutal-sm">
              <h3 className="text-base font-black text-[#181816] font-display-creative flex items-center gap-2">
                <span>1. 选择并勾选您关心的事项（点击多选）</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEMAND_OPTIONS.map((item) => {
                  const isChecked = selectedDemands.includes(item.id);
                  const isTop3 = top3Demands.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-2xl border-2 transition flex items-center justify-between gap-3 ${
                        isChecked
                          ? 'bg-[#FFE600]/30 border-[#181816]'
                          : 'bg-[#FAF7F2] border-[#181816]/15 hover:border-[#181816]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (isChecked) {
                            setSelectedDemands(selectedDemands.filter((id) => id !== item.id));
                            setTop3Demands(top3Demands.filter((id) => id !== item.id));
                          } else {
                            setSelectedDemands([...selectedDemands, item.id]);
                            if (top3Demands.length < 3) {
                              setTop3Demands([...top3Demands, item.id]);
                            }
                          }
                        }}
                        className="flex items-center gap-2 text-xs sm:text-sm font-black text-[#181816] cursor-pointer text-left flex-1"
                      >
                        {isChecked ? (
                          <CheckSquare className="w-5 h-5 text-[#2DAA75] shrink-0" />
                        ) : (
                          <Square className="w-5 h-5 text-[#181816]/30 shrink-0" />
                        )}
                        <span>{item.label}</span>
                      </button>

                      {isChecked && (
                        <button
                          type="button"
                          onClick={() => {
                            if (isTop3) {
                              setTop3Warning(false);
                              setTop3Demands(top3Demands.filter((id) => id !== item.id));
                            } else {
                              if (top3Demands.length >= 3) {
                                setTop3Warning(true);
                                setTimeout(() => setTop3Warning(false), 2500);
                                return;
                              }
                              setTop3Warning(false);
                              setTop3Demands([...top3Demands, item.id]);
                            }
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition cursor-pointer shrink-0 border ${
                            isTop3
                              ? 'bg-[#FF1744] text-white border-[#FF1744]'
                              : 'bg-white text-[#181816]/70 border-[#181816]/30 hover:bg-[#181816] hover:text-white'
                          }`}
                        >
                          {isTop3 ? '★ 前三大目标' : '设为前三大目标'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              {top3Warning && (
                <div className="p-3 rounded-xl bg-[#FFF0F2] border-2 border-[#FF1744] text-xs font-black text-[#FF1744]">
                  最多设置前 3 个最重要的核心目标，请先取消一个再选择。
                </div>
              )}
            </div>

            {/* Boundaries & Questions */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#181816] space-y-5 shadow-brutal-sm text-xs sm:text-sm">
              <div className="space-y-2">
                <label className="font-black text-[#181816] block">2. 我暂时可以协商妥协的事项：</label>
                <input
                  type="text"
                  value={negotiableItems}
                  onChange={(e) => setNegotiableItems(e.target.value)}
                  className="w-full p-3 rounded-xl border-2 border-[#181816]/30 bg-[#FAF7F2] font-bold"
                />
              </div>

              <div className="space-y-2">
                <label className="font-black text-[#181816] block">3. 我绝对不能接受/底线红线事项：</label>
                <input
                  type="text"
                  value={nonNegotiableItems}
                  onChange={(e) => setNonNegotiableItems(e.target.value)}
                  className="w-full p-3 rounded-xl border-2 border-[#181816]/30 bg-[#FAF7F2] font-bold"
                />
              </div>

              <div className="space-y-2">
                <label className="font-black text-[#181816] block">4. 我最需要专业人士/法援律师解答的问题：</label>
                <textarea
                  rows={2}
                  value={keyQuestions}
                  onChange={(e) => setKeyQuestions(e.target.value)}
                  className="w-full p-3 rounded-xl border-2 border-[#181816]/30 bg-[#FAF7F2] font-bold"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => setActiveTab('facts')}
                className="px-6 py-3 rounded-2xl bg-white text-[#181816] font-extrabold text-xs border-2 border-[#181816] hover:bg-[#FAF7F2] transition cursor-pointer"
              >
                &larr; 返回上一步
              </button>
              <button
                onClick={() => {
                  setActiveTab('pack');
                  confetti({ particleCount: 70, spread: 80 });
                }}
                className="px-9 py-4 rounded-2xl bg-[#FFE600] text-[#181816] font-black text-sm hover:bg-[#E6CF00] border-2 border-[#181816] shadow-brutal transition flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-5 h-5 fill-current" />
                <span>生成《我的离婚准备包》 &rarr;</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 6: CORE DELIVERABLE - MY DIVORCE PREP PACK */}
        {activeTab === 'pack' && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Banner */}
            <div className="bg-[#FFE600] border-3 border-[#181816] p-6 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-brutal">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#181816] text-[#FFE600] flex items-center justify-center shrink-0 font-bold shadow-brutal-sm">
                  <Sparkles className="w-7 h-7 fill-current" />
                </div>
                <div>
                  <h2 className="font-black text-lg sm:text-xl text-[#181816]">
                    您的《我的离婚准备包》生成完毕！
                  </h2>
                  <p className="text-xs sm:text-sm text-[#181816]/90 font-bold mt-0.5">
                    已整理为标准规范文档，支持一键复制完整内容或直接打印出示。
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={handleCopyFullDocument}
                  className="px-5 py-2.5 rounded-xl bg-[#704CFF] text-white font-black text-xs hover:bg-[#5C3BD9] transition flex items-center gap-1.5 cursor-pointer shadow-brutal-sm border-2 border-[#181816]"
                >
                  <Copy className="w-4 h-4" />
                  <span>{copiedFullDoc ? '已复制完整文档！' : '一键复制完整准备包文档'}</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2.5 rounded-xl bg-white text-[#181816] font-black text-xs border-2 border-[#181816] hover:bg-gray-100 transition flex items-center gap-1.5 cursor-pointer shadow-brutal-sm"
                >
                  <Printer className="w-4 h-4" />
                  <span>打印本文档</span>
                </button>
              </div>
            </div>

            {/* Deliverable 1: 一页情况说明 */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#181816] space-y-4 shadow-brutal-sm">
              <div className="flex items-center justify-between border-b pb-3 border-[#181816]/10">
                <h3 className="text-base font-black font-display-creative text-[#181816] flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#704CFF]" />
                  <span>一页情况说明 (情况摘要)</span>
                </h3>
                <span className="text-xs font-mono text-[#181816]/60 font-bold">可直接展示给维权人员</span>
              </div>

              <div className="bg-[#FAF7F2] p-5 rounded-2xl border-2 border-[#181816]/20 font-mono text-xs sm:text-sm leading-relaxed space-y-2 text-[#181816]">
                <div>📍 <strong>当事人位置：</strong>{location.province} {location.city} {location.district}</div>
                <div>婚姻状态：{marriageTimeline.separationDate}</div>
                <div>👶 <strong>子女与照顾：</strong>{childrenState.caregiver}，{childrenState.housingSchool}</div>
                <div>💰 <strong>经济与抚养费：</strong>收入状态[{childrenState.userIncome}]，对方[{childrenState.paymentStatus}]</div>
                <div>⚠️ <strong>安全与主要担忧：</strong>{getSafetyRecommendation().title}</div>
                <div>希望解决的问题：{top3Demands.map(id => DEMAND_OPTIONS.find(d => d.id === id)?.label).join('、')}</div>
              </div>
            </div>

            {/* Complete Document Card */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border-3 border-[#181816] space-y-4 shadow-brutal">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4 border-[#181816]/10">
                <div>
                  <h3 className="text-base sm:text-lg font-black font-display-creative text-[#181816] flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#704CFF]" />
                    <span>📄 《我的离婚准备包》完整文档 (一键复制)</span>
                  </h3>
                  <p className="text-xs text-[#181816]/70 font-medium mt-0.5">
                    包含当事人摘要、时间线、财产地图、材料清单与求助话术，可复制发送或出示给 12348、妇联或律师。
                  </p>
                </div>
                <button
                  onClick={handleCopyFullDocument}
                  className="px-5 py-2 rounded-xl bg-[#704CFF] text-white font-black text-xs hover:bg-[#5C3BD9] transition flex items-center justify-center gap-1.5 cursor-pointer shadow-brutal-sm shrink-0"
                >
                  <Copy className="w-4 h-4" />
                  <span>{copiedFullDoc ? '已成功复制全文！' : '一键复制完整准备包文档'}</span>
                </button>
              </div>

              {/* Text Document Content Box */}
              <div className="bg-[#FAF7F2] p-5 rounded-2xl border-2 border-[#181816]/30 font-mono text-xs sm:text-sm leading-relaxed text-[#181816] max-h-96 overflow-y-auto whitespace-pre-wrap select-all shadow-inner">
                {getFullDocumentText()}
              </div>
            </div>

            {/* Bottom Navigation for Pack Tab */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-2">
              <button
                onClick={() => setActiveTab('demands')}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-white text-[#181816] font-extrabold text-xs border-2 border-[#181816] hover:bg-[#FAF7F2] transition cursor-pointer"
              >
                &larr; 修改表达与诉求
              </button>
              <button
                onClick={() => setActiveTab('resources')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-[#181816] text-white font-black text-sm hover:bg-[#333330] border-2 border-[#181816] shadow-brutal transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <PhoneCall className="w-4 h-4 text-[#FFE600]" />
                <span>查看优先三件事、沟通稿与法援资源 (进入单独页) &rarr;</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 7: LEGAL AID RESOURCE CENTER & SPEECH SCRIPT & PRIORITY ACTIONS (DEDICATED PAGE) */}
        {activeTab === 'resources' && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Deliverable 6: 三步行动建议 */}
            <div className="bg-[#181816] text-white p-6 sm:p-8 rounded-3xl border-3 border-[#181816] space-y-4 shadow-brutal">
              <h3 className="text-base font-black font-display-creative text-[#FFE600] flex items-center gap-2">
                <ArrowRight className="w-5 h-5" />
                <span>建议您近期优先完成的三件事</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
                <div className="bg-white/10 p-4 rounded-2xl border border-white/20 space-y-1">
                  <div className="font-black text-[#FFE600]">第一步</div>
                  <div className="font-bold text-white">整理现有纸质材料包</div>
                  <p className="text-xs text-white/70">将已有的身份证、结婚证/判决书、孩子出生证明及收据原件复印并妥善留存。</p>
                </div>

                <div className="bg-white/10 p-4 rounded-2xl border border-white/20 space-y-1">
                  <div className="font-black text-[#FFE600]">第二步</div>
                  <div className="font-bold text-white">携带本准备包联系 12348</div>
                  <p className="text-xs text-white/70">向当地 12348 公共法律服务热线或法援中心咨询法律援助条件与材料补充。</p>
                </div>

                <div className="bg-white/10 p-4 rounded-2xl border border-white/20 space-y-1">
                  <div className="font-black text-[#FFE600]">第三步</div>
                  <div className="font-bold text-white">专业审核前切勿盲目签字</div>
                  <p className="text-xs text-white/70">在未经专业律师或法律援助人员审核前，不签署任何无法完全理解后果的财产协议。</p>
                </div>
              </div>
            </div>

            {/* Deliverable 7: 求助沟通稿 */}
            <div className="bg-[#FFF0F5] border-2 border-[#EC4899] p-6 rounded-3xl space-y-3 shadow-brutal-sm">
              <div className="flex items-center justify-between">
                <h4 className="font-black text-sm text-[#EC4899] font-typewriter uppercase tracking-wider flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  <span>求助沟通稿 (拨打电话或现场咨询时照着念)</span>
                </h4>
                <button
                  onClick={handleCopyScript}
                  className="px-3.5 py-1.5 rounded-xl bg-[#EC4899] text-white font-black text-xs hover:bg-[#DB2777] transition cursor-pointer flex items-center gap-1 shadow-sm"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedPack ? '已复制' : '复制求助脚本'}</span>
                </button>
              </div>

              <p className="text-xs sm:text-sm text-[#181816] font-mono leading-relaxed italic bg-white p-4 rounded-2xl border border-[#EC4899]/30">
                “您好！我和对方于{marriageTimeline.weddingDate}结婚，目前处于{marriageTimeline.separationDate}状态。我们有孩子，目前由{childrenState.caregiver}照顾。我现在最需要解决的是：{top3Demands.map(id => DEMAND_OPTIONS.find(d => d.id === id)?.label).join('、')}。我已经掌握的材料包括{Object.entries(materialMap).filter(([_, st]) => st === 'owned').map(([k]) => k).join('、')}。作为婚姻中的弱势方，我想咨询是否符合法律援助申请条件或可以获得专业法律协助。请问我应该向哪个机构申请，还需要准备什么材料？”
              </p>
            </div>

            {/* Deliverable 8: Legal Aid Resource Center */}
            <div className="space-y-6">
              <div className="bg-[#181816] text-white p-6 rounded-3xl border-3 border-[#181816] shadow-brutal space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono bg-[#FFE600] text-[#181816] px-2.5 py-1 rounded-full font-extrabold">
                    精准匹配的官方法律援助与维权资源中心
                  </span>
                  <span className="text-xs text-white/70">同页直接拨打求助</span>
                </div>
                <h3 className="text-lg sm:text-xl font-black font-display-creative flex items-center gap-2 text-white">
                  <PhoneCall className="w-6 h-6 text-[#FFE600]" />
                  <span>官方法律援助与维权资源中心</span>
                </h3>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-medium">
                  结合上方的求助沟通稿，快速对接当地 12348、妇联与法院立案大厅。
                </p>
              </div>

              {/* LAYER 1: Official Public Legal Service */}
              <div className="bg-white p-6 rounded-3xl border-2 border-[#181816] space-y-4 shadow-brutal-sm">
                <h3 className="text-base font-black font-display-creative text-[#704CFF] flex items-center gap-2 border-b pb-3 border-[#181816]/10">
                  <Building2 className="w-5 h-5" />
                  <span>第一层：官方公共法律服务通道</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="p-5 bg-[#FAF7F2] rounded-2xl border-2 border-[#181816]/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm text-[#181816]">12348 中国公共法律服务热线</span>
                      <a href="tel:12348" className="px-3 py-1 rounded-xl bg-[#704CFF] text-white font-black hover:bg-[#5C3BD9] text-xs">
                        拨打 12348
                      </a>
                    </div>
                    <p className="text-xs text-[#181816]/80 leading-relaxed">
                      司法部设立的 7×24 小时免费法律咨询热线，可直接查询{location.city}{location.district}法律援助中心地址与受理要求。
                    </p>
                  </div>

                  <div className="p-5 bg-[#FAF7F2] rounded-2xl border-2 border-[#181816]/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm text-[#181816]">中国法律服务网 (12348.gov.cn)</span>
                      <a
                        href="https://www.12348.gov.cn"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 rounded-xl bg-[#181816] text-white font-black hover:bg-black/80 text-xs flex items-center gap-1"
                      >
                        <span>访问官网</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <p className="text-xs text-[#181816]/80 leading-relaxed">
                      免费在线提交法律问题、查询各地法律援助机构名录、核查律师执业资质。
                    </p>
                  </div>
                </div>
              </div>

              {/* LAYER 2: Women Rights Resources */}
              <div className="bg-white p-6 rounded-3xl border-2 border-[#181816] space-y-4 shadow-brutal-sm">
                <h3 className="text-base font-black font-display-creative text-[#EC4899] flex items-center gap-2 border-b pb-3 border-[#181816]/10">
                  <Users className="w-5 h-5" />
                  <span>第二层：全国妇联与妇联维权体系</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="p-5 bg-[#FFF0F5] rounded-2xl border-2 border-[#EC4899]/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm text-[#EC4899]">12338 妇联维权公益热线</span>
                      <a href="tel:12338" className="px-3 py-1 rounded-xl bg-[#EC4899] text-white font-black hover:bg-[#DB2777] text-xs">
                        拨打 12338
                      </a>
                    </div>
                    <p className="text-xs text-[#181816]/80 leading-relaxed">
                      全国妇联设立的妇女儿童维权热线，提供法律咨询、心理辅导、反家暴临时庇护转介与困难妇女帮扶。
                    </p>
                  </div>

                  <div className="p-5 bg-[#FAF7F2] rounded-2xl border-2 border-[#181816]/20 space-y-3">
                    <span className="font-black text-sm text-[#181816]">社区“妇女之家”与维权站点</span>
                    <p className="text-xs text-[#181816]/80 leading-relaxed">
                      前往{location.district}当地街道/社区妇女之家，可寻求驻场人民调解员进行婚姻家庭矛盾预防调解。
                    </p>
                  </div>
                </div>
              </div>

              {/* LAYER 3: Court & Online Litigation */}
              <div className="bg-white p-6 rounded-3xl border-2 border-[#181816] space-y-4 shadow-brutal-sm">
                <h3 className="text-base font-black font-display-creative text-[#2DAA75] flex items-center gap-2 border-b pb-3 border-[#181816]/10">
                  <Scale className="w-5 h-5" />
                  <span>第三层：人民法院在线诉讼与调解</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="p-5 bg-[#2DAA75]/10 rounded-2xl border-2 border-[#2DAA75]/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm text-[#2DAA75]">人民法院在线服务（小程序）</span>
                      <span className="text-[11px] font-mono font-bold bg-white px-2 py-0.5 rounded border">微信搜索</span>
                    </div>
                    <p className="text-xs text-[#181816]/80 leading-relaxed">
                      最高人民法院官方小程序，支持线上跨诉立案、证据提交、在线视频调解与案件进度即时接收。
                    </p>
                  </div>

                  <div className="p-5 bg-[#FAF7F2] rounded-2xl border-2 border-[#181816]/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm text-[#181816]">12368 诉讼服务热线</span>
                      <a href="tel:12368" className="px-3 py-1 rounded-xl bg-[#2DAA75] text-white font-black hover:bg-[#228B5E] text-xs">
                        拨打 12368
                      </a>
                    </div>
                    <p className="text-xs text-[#181816]/80 leading-relaxed">
                      全国法院统一诉讼服务热线，查询诉讼费收取标准、立案管辖法院与判决/调解书强制执行进度。
                    </p>
                  </div>
                </div>
              </div>

              {/* LAYER 4: Professional Service Recommendations */}
              <div className="bg-white p-6 rounded-3xl border-2 border-[#181816] space-y-4 shadow-brutal-sm">
                <h3 className="text-base font-black font-display-creative text-[#181816] flex items-center gap-2 border-b pb-3 border-[#181816]/10">
                  <Sparkles className="w-5 h-5 text-[#FFE600]" />
                  <span>第四层：专业服务推荐</span>
                </h3>

                <div className="p-6 bg-[#FAF7F2] rounded-2xl border-2 border-dashed border-[#181816]/20 text-center space-y-1">
                  <div className="font-black text-sm sm:text-base text-[#181816]/80">待联系 ，后续上线。</div>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => setActiveTab('pack')}
                className="px-6 py-3 rounded-2xl bg-white text-[#181816] font-extrabold text-xs border-2 border-[#181816] hover:bg-[#FAF7F2] transition cursor-pointer"
              >
                &larr; 返回准备包
              </button>
              <button
                onClick={() => setActiveTab('tracker')}
                className="px-8 py-3.5 rounded-2xl bg-[#3B82F6] text-white font-black text-sm hover:bg-[#2563EB] border-2 border-[#181816] shadow-brutal transition flex items-center gap-2 cursor-pointer"
              >
                <span>下一步：记录行动进度与反馈 &rarr;</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 8: ACTION PROGRESS SYSTEM & FEEDBACK LOOP */}
        {activeTab === 'tracker' && (
          <div className="space-y-6 animate-fadeIn">
            
            <div className="bg-[#3B82F6] text-white p-6 rounded-3xl border-3 border-[#181816] shadow-brutal space-y-2">
              <h2 className="text-xl font-black font-display-creative flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-[#FFE600]" />
                <span>模块八：行动进度系统与复盘调整</span>
              </h2>
              <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-medium">
                获得资源后，产品继续帮您记录推进进度。若遇到“对方没有接住我”的情况，系统将帮您重新调整下一步！
              </p>
            </div>

            {/* Progress Checklist */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#181816] space-y-5 shadow-brutal-sm">
              <h3 className="text-base font-black text-[#181816] font-display-creative flex items-center justify-between border-b pb-3 border-[#181816]/10">
                <span>1. 我的维权进度追踪（点击打勾）</span>
                <span className="text-xs font-mono font-bold bg-[#3B82F6]/10 text-[#3B82F6] px-2.5 py-1 rounded-full">
                  已完成 {Object.values(actionProgress).filter(Boolean).length} / {Object.keys(actionProgress).length} 项
                </span>
              </h3>

              <div className="space-y-2 text-xs sm:text-sm">
                {[
                  { key: 'pack_done', label: '1. 已完成《我的离婚准备包》梳理并保存复印件' },
                  { key: 'called_12348', label: '2. 已拨打 12348 或访问中国法律服务网咨询' },
                  { key: 'contacted_aid_center', label: '3. 已联系当地区县法律援助中心或妇联站' },
                  { key: 'asked_supplements', label: '4. 已接收并被告知需要补充的材料清单' },
                  { key: 'submitted_app', label: '5. 已向法援中心或法院正式提交申请材料' },
                  { key: 'booked_lawyer', label: '6. 已成功预约法援值班律师或进行专业审核' },
                  { key: 'applied_mediation', label: '7. 已申请人民调解委员会调解或线上立案' },
                ].map((st) => {
                  const done = actionProgress[st.key];
                  return (
                    <button
                      key={st.key}
                      onClick={() => setActionProgress({ ...actionProgress, [st.key]: !done })}
                      className={`w-full p-4 rounded-2xl border-2 text-left transition font-black flex items-center justify-between gap-3 cursor-pointer ${
                        done
                          ? 'bg-[#2DAA75]/15 border-[#2DAA75] text-[#181816]'
                          : 'bg-[#FAF7F2] border-[#181816]/20 text-[#181816]/70 hover:border-[#181816]'
                      }`}
                    >
                      <span>{st.label}</span>
                      <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                        done ? 'bg-[#2DAA75] border-[#2DAA75] text-white' : 'bg-white border-[#181816]/30'
                      }`}>
                        {done && <Check className="w-4 h-4 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Feedback Loop: "Why didn't they catch me?" */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#181816] space-y-5 shadow-brutal-sm">
              <div className="border-b pb-3 border-[#181816]/10">
                <h3 className="text-base font-black text-[#FF1744] font-display-creative flex items-center gap-2">
                  <RefreshCw className="w-5 h-5" />
                  <span>2. 遇到卡顿：“对方为什么没有接住我？”</span>
                </h3>
                <p className="text-xs text-[#181816]/70 mt-1">
                  点击下方您碰到的卡点（折叠/展开），即可直接查看系统为您重新出招的解决方案：
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    id: 'busy_phone',
                    label: '📞 热线电话打不通 / 总是占线',
                    solution: '12348 热线在工作日上午 9:00-10:00 最繁忙。建议在工作日下午 14:00-16:00 拨打，或登录“中国法律服务网(12348.gov.cn)”提交在线法律咨询问答。',
                  },
                  {
                    id: 'wrong_district',
                    label: '📍 不知道归哪个地区管辖 / 部门推诿',
                    solution: '法律援助与婚姻诉讼通常由“被告户籍地”或“经常居住地（连续居住满1年）”的区县法律援助中心管辖，请确认对方居住证明材料。',
                  },
                  {
                    id: 'not_eligible',
                    label: '❌ 告知不符合法律援助条件（收入超线）',
                    solution: '如收入略超法援线，可向当地法院申请“诉讼费缓交/减交/免交”，或寻找妇联“妇女维权站”及高校公益法律诊所提供的固定时长免费/低价咨询。',
                  },
                  {
                    id: 'missing_docs',
                    label: '📄 缺材料，被要求反复补充凭证',
                    solution: '查看求助包中的《材料准备清单》，优先补充身份证、婚姻证明及抚养费支出账单，缺失对方材料可请求律师或法院开具调取指令。',
                  },
                  {
                    id: 'unclear_expression',
                    label: '🗣️ 自己表达不清楚，沟通效率低',
                    solution: '直接将《求助包·一页情况说明》打印或出示给工作人员，照着《求助沟通稿》逐句念出，无需叙述复杂情绪细节。',
                  },
                  {
                    id: 'wait_too_long',
                    label: '⏳ 服务等待时间太长，紧急需要响应',
                    solution: '尝试联系当地妇联12338热线或前往离您最近的社区“妇女之家”寻找驻场人民调解员。',
                  },
                ].map((item) => {
                  const isOpen = !!expandedBottlenecks[item.id];
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border-2 transition overflow-hidden ${
                        isOpen
                          ? 'bg-[#FAF7F2] border-[#181816] shadow-brutal-sm'
                          : 'bg-[#FAF7F2] border-[#181816]/20 hover:border-[#181816]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleBottleneck(item.id)}
                        className="w-full p-4 font-black text-xs sm:text-sm text-left transition cursor-pointer flex items-center justify-between gap-3 text-[#181816]"
                      >
                        <span className="flex items-center gap-2 font-bold">{item.label}</span>
                        <div className="flex items-center gap-1.5 shrink-0 text-xs font-bold text-[#181816]/70">
                          <span>{isOpen ? '收起方案' : '展开方案'}</span>
                          {isOpen ? (
                            <ChevronDown className="w-4 h-4 text-[#FF1744]" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-4 animate-fadeIn">
                          <div className="bg-[#FFE600] border-2 border-[#181816] p-4 rounded-xl space-y-1.5">
                            <div className="font-black text-xs sm:text-sm text-[#181816] flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-[#181816] fill-current shrink-0" />
                              <span>系统为您重新出招的解决方案：</span>
                            </div>
                            <p className="text-xs sm:text-sm text-[#181816] font-bold leading-relaxed">
                              {item.solution}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
              <button
                onClick={() => setActiveTab('resources')}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-white text-[#181816] font-black text-xs sm:text-sm border-2 border-[#181816] hover:bg-[#FAF7F2] transition cursor-pointer flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>查看援助资源中心</span>
              </button>

              <button
                onClick={() => setActiveTab('pack')}
                className="w-full sm:w-auto px-9 py-4 rounded-2xl bg-[#FFE600] text-[#181816] font-black text-xs sm:text-sm border-2 border-[#181816] shadow-brutal hover:bg-[#E6CF00] transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 fill-current" />
                <span>返回查看《我的离婚准备包》</span>
              </button>
            </div>
          </div>
        )}

  
      {/* Lawyer Modal */}
      {isLawyerModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#181816]/60 backdrop-blur-sm"
            onClick={() => setIsLawyerModalOpen(false)}
          />
          <div className="relative z-10 w-[400px] bg-white p-6 rounded-3xl border-2 border-[#181816] shadow-brutal animate-modalSlideUp space-y-4 text-center">
            <h3 className="text-xl font-black text-[#181816]">律师入驻申请</h3>
            {lawyerSubmitSuccess ? (
              <div className="bg-[#2DAA75]/20 text-[#2DAA75] font-bold p-4 rounded-xl border border-[#2DAA75]">
                感谢您的支持！平台运营人员将尽快与您联系。
              </div>
            ) : (
              <p className="text-sm text-[#181816]/70 leading-relaxed text-left">
                感谢您的支持！请输入您的联系方式（微信/手机号/邮箱），平台运营人员将尽快与您联系。
              </p>
            )}
            <input
              type="text"
              value={lawyerContact}
              onChange={(e) => setLawyerContact(e.target.value)}
              placeholder="您的联系方式"
              className="w-full p-3 rounded-xl border-2 border-[#181816] focus:outline-none focus:ring-2 focus:ring-[#9333EA]/30 transition"
            />
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setIsLawyerModalOpen(false)}
                className="flex-1 py-3 rounded-xl border-2 border-[#181816] font-bold text-[#181816] hover:bg-slate-100 transition"
              >
                取消
              </button>
              <button
                onClick={() => {
                  if(lawyerContact.trim()) {
                    setLawyerSubmitSuccess(true);
                    setTimeout(() => {
                      setLawyerSubmitSuccess(false);
                      setLawyerContact('');
                      setIsLawyerModalOpen(false);
                    }, 2000);
                  }
                }}
                className="flex-1 py-3 rounded-xl bg-[#9333EA] text-white border-2 border-[#181816] font-black hover:bg-[#7E22CE] transition"
              >
                提交申请
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
};