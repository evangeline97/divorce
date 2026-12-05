import React, { useState, useEffect } from 'react';
import { ArrowRight, ShieldAlert, Pause, Play, PhoneCall, Wind } from 'lucide-react';
import sanctuaryImg from '../assets/images/calm_morning_sanctuary_1796476105842.jpg';
import type { ModuleTab } from './DivorceHelpStationView';

interface DivorceWelcomeViewProps {
  onEnter: (initialTab?: ModuleTab) => void;
}

type MoodKey = 'panicked' | 'overwhelmed' | 'unsafe' | 'ready';

const MOOD_RESPONSES: Record<
  MoodKey,
  {
    label: string;
    comfort: string;
    suggestion: string;
    actionLabel: string;
    targetTab: ModuleTab;
  }
> = {
  panicked: {
    label: '心里发慌、停不下来',
    comfort: '请先允许自己慢下来。慌张是因为你在面对一件很重要的人生变化，不代表你处理不好它。',
    suggestion: '可以先花 1 分钟跟着左侧做几次慢呼吸；等你觉得肩膀稍微松下来一点，再进入第一步做简单的安全确认。',
    actionLabel: '情绪稳一点后，进入第一步',
    targetTab: 'safety',
  },
  overwhelmed: {
    label: '事情太多，完全不知从哪下手',
    comfort: '你不用一个晚上把房子、孩子、财产和手续全部想透。真正需要做的，只是把脑子里零碎的担忧列成一张清单。',
    suggestion: '很多姐妹最卡住的地方是“不知道家里到底有哪些财产”。可以先去「财产地图」点一点，看清全貌心就会定一半。',
    actionLabel: '先去看看「财产地图」',
    targetTab: 'property',
  },
  unsafe: {
    label: '担心冲突，或者担心孩子被带走',
    comfort: '你的直觉非常值得重视。在任何冲突升级之前，保护你和孩子的人身安全永远比谈条件、争对错更重要。',
    suggestion: '如果此刻有即时危险，请立刻拨打 110 或 12338 妇联维权热线；如果暂时安全，我们可以先完成安全风险判断。',
    actionLabel: '立即进入「我的安全」评估',
    targetTab: 'safety',
  },
  ready: {
    label: '我想冷静地把事情一件件理顺',
    comfort: '你能走到这一步，已经非常有勇气。清醒的准备不是为了制造对抗，而是为了在变故里守住自己和孩子的基本底线。',
    suggestion: '整个准备包分为 8 个循序渐进的模块，你可以随时填写、修改，最后会为你生成一份可直接带去咨询的完整文档。',
    actionLabel: '从第一步开始完整梳理',
    targetTab: 'safety',
  },
};

type BreathPhase = 'inhale' | 'hold' | 'exhale';

const PHASE_CONFIG: Record<BreathPhase, { label: string; seconds: number; next: BreathPhase; hint: string }> = {
  inhale: { label: '慢慢吸气', seconds: 4, next: 'hold', hint: '用鼻子轻柔地吸气，感受腹部慢慢鼓起' },
  hold: { label: '轻轻屏住', seconds: 4, next: 'exhale', hint: '肩膀往下沉，不用紧绷' },
  exhale: { label: '缓缓呼气', seconds: 6, next: 'inhale', hint: '像叹一口气一样，把胸口的紧绷吐出来' },
};

export const DivorceWelcomeView: React.FC<DivorceWelcomeViewProps> = ({ onEnter }) => {
  const [imgError, setImgError] = useState(false);
  const [selectedMood, setSelectedMood] = useState<MoodKey>('overwhelmed');
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathPhase, setBreathPhase] = useState<BreathPhase>('inhale');
  const [secondsLeft, setSecondsLeft] = useState<number>(PHASE_CONFIG.inhale.seconds);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);

  useEffect(() => {
    if (!isBreathing) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setBreathPhase((currentPhase) => {
          const nextPhase = PHASE_CONFIG[currentPhase].next;
          if (currentPhase === 'exhale') {
            setCyclesCompleted((c) => c + 1);
          }
          setSecondsLeft(PHASE_CONFIG[nextPhase].seconds);
          return nextPhase;
        });
        return 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isBreathing]);

  const handleToggleBreathing = () => {
    if (isBreathing) {
      setIsBreathing(false);
    } else {
      setBreathPhase('inhale');
      setSecondsLeft(PHASE_CONFIG.inhale.seconds);
      setIsBreathing(true);
    }
  };

  const handleQuickExit = () => {
    window.location.href = 'https://www.baidu.com';
  };

  const currentPhaseInfo = PHASE_CONFIG[breathPhase];
  const currentMoodInfo = MOOD_RESPONSES[selectedMood];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-sans antialiased">
      {/* Top Bar: Clean 3-zone contract */}
      <header className="sticky top-0 z-40 bg-[#F8FAFC]/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-[#0F172A] font-serif-title whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            离婚准备包
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#breathing-anchor"
              className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0"
            >
              安抚与呼吸
            </a>
            <a
              href="#reassurance-section"
              className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0"
            >
              开始前须知
            </a>
            <a
              href="#emergency-section"
              className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0"
            >
              紧急求助
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleQuickExit}
              title="快速离开当前页面，跳转至安全网页"
              className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs sm:text-sm font-medium hover:bg-slate-800 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F172A]"
            >
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
              <span>安全退出</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 w-full">
        {/* Hero Sanctuary Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy & Primary Action */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
              <div className="space-y-6">
                <p className="text-xs sm:text-sm text-slate-500 font-medium flex flex-wrap items-center gap-2">
                  <span>安心防坑准备站</span>
                  <span aria-hidden="true">·</span>
                  <span>无需注册</span>
                  <span aria-hidden="true">·</span>
                  <span>仅本地整理不上传隐私</span>
                </p>

                <h1
                  className="font-serif-title font-bold text-[#0F172A] tracking-tight leading-[1.2] text-balance"
                  style={{ fontSize: 'clamp(2rem, 3.6vw, 3.15rem)' }}
                >
                  你不必今晚就把所有事想清楚，我们先稳住心神，再一件件理顺。
                </h1>

                <p className="text-base sm:text-[17px] text-slate-600 leading-[1.75] max-w-2xl">
                  决定结束或重新审视一段婚姻时，感到害怕、委屈、脑袋发懵，都是非常正常的反应。你不需要一夜之间变成懂法律的人，也不用独自扛下全部决定。在这里，我们把复杂的离婚准备拆成 8 个清晰的小步骤，陪你稳稳走过去。
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onEnter('safety')}
                  className="px-7 py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm sm:text-base transition-colors flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <span>开始整理我的准备包</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <a
                  href="#breathing-anchor"
                  className="px-5 py-3.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-700 hover:text-[#0F172A] font-medium text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  先花 1 分钟做次深呼吸
                </a>
              </div>
            </div>

            {/* Right Sanctuary Photograph */}
            <div className="lg:col-span-5 flex">
              <div className="w-full min-h-[260px] lg:h-full rounded-2xl overflow-hidden border border-slate-200 bg-[#EEF2F1] relative">
                {!imgError ? (
                  <img
                    src={sanctuaryImg}
                    alt="清晨阳光洒在木桌与热茶上的安静角落"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover min-h-[260px] max-h-[420px] lg:max-h-none"
                  />
                ) : (
                  <div className="w-full h-full min-h-[280px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EEF4F2] to-[#E3ECEA] text-slate-700 space-y-3">
                    <Wind className="w-8 h-8 text-teal-700" />
                    <p className="font-serif-title text-lg font-semibold text-[#0F172A]">
                      先坐下来喝口水
                    </p>
                    <p className="text-sm text-slate-600 max-w-xs leading-relaxed">
                      一切都可以慢慢整理，今天只需要照顾好当下的自己。
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Grounding Breath & Emotional Check-in */}
        <section
          id="breathing-anchor"
          className="border-y border-slate-200/80 bg-[#F2F6F5] py-14 lg:py-16"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left: Breathing Pacer */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-medium text-teal-800">
                  先稳住呼吸 · 4-4-6 节律练习
                </p>
                <h2 className="text-xl font-bold font-serif-title text-[#0F172A]">
                  如果现在心跳很快，先跟着节奏呼吸几次
                </h2>
              </div>

              <div className="py-4 flex flex-col items-center justify-center text-center space-y-4">
                <div
                  className={`w-36 h-36 rounded-full flex flex-col items-center justify-center border transition-transform duration-1000 ease-out motion-reduce:transition-none ${
                    !isBreathing
                      ? 'bg-[#F4F8F7] border-teal-200 scale-100'
                      : breathPhase === 'inhale'
                      ? 'bg-teal-50 border-teal-500 scale-110'
                      : breathPhase === 'hold'
                      ? 'bg-teal-100/70 border-teal-600 scale-110'
                      : 'bg-[#F4F8F7] border-teal-300 scale-95'
                  }`}
                >
                  <span className="text-base font-bold text-[#0F172A]">
                    {isBreathing ? currentPhaseInfo.label : '准备好了吗'}
                  </span>
                  <span className="text-2xl font-mono tabular-nums font-semibold text-teal-800 mt-1">
                    {isBreathing ? `${secondsLeft}s` : '4·4·6'}
                  </span>
                </div>

                <p className="text-sm text-slate-600 min-h-[2.5rem] max-w-xs leading-relaxed">
                  {isBreathing
                    ? currentPhaseInfo.hint
                    : '点击下方按钮开始，哪怕只做两三个循环，紧张感也会明显下降。'}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleToggleBreathing}
                  className="px-5 py-2.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  {isBreathing ? (
                    <>
                      <Pause className="w-4 h-4 shrink-0" />
                      <span>暂停练习</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 shrink-0" />
                      <span>开始呼吸练习</span>
                    </>
                  )}
                </button>

                <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                  已完成 {cyclesCompleted} 次循环
                </span>
              </div>
            </div>

            {/* Right: Emotional Check-in & Gentle Routing */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-500">
                    此刻的真实感受
                  </p>
                  <h2 className="text-xl font-bold font-serif-title text-[#0F172A]">
                    你现在最接近哪种状态？点一下，给你对应的起点建议
                  </h2>
                </div>

                {/* Interactive state selector buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {(Object.keys(MOOD_RESPONSES) as MoodKey[]).map((key) => {
                    const active = selectedMood === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedMood(key)}
                        className={`px-4 py-3 rounded-xl text-left text-sm font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-teal-50 border-teal-700 text-teal-950 font-semibold'
                            : 'bg-[#F8FAFC] border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {MOOD_RESPONSES[key].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-5 border-t border-slate-100 space-y-4">
                <div className="space-y-2">
                  <p className="text-base font-semibold text-[#0F172A] leading-relaxed">
                    {currentMoodInfo.comfort}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {currentMoodInfo.suggestion}
                  </p>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onEnter(currentMoodInfo.targetTab)}
                    className="px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <span>{currentMoodInfo.actionLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Grounding Reassurances */}
        <section id="reassurance-section" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <div className="max-w-2xl mb-10 space-y-2">
            <p className="text-xs font-medium text-slate-500">开始之前</p>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif-title text-[#0F172A] text-balance">
              在打开工具之前，请先记住这三件事
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 border-t border-slate-200 pt-8">
            <div className="space-y-3">
              <p className="text-xs font-mono tabular-nums text-teal-800 font-semibold">01</p>
              <h3 className="text-lg font-bold text-[#0F172A]">
                你和孩子的安全永远在第一位
              </h3>
              <p className="text-sm text-slate-600 leading-[1.75]">
                如果对方存在暴力、威胁、控制手机或随时可能强行带走孩子的风险，请先撤离到安全地点再做后续打算，不要在情绪激化时独自当面谈判。
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-mono tabular-nums text-teal-800 font-semibold">02</p>
              <h3 className="text-lg font-bold text-[#0F172A]">
                这里不收隐私，也不做评判
              </h3>
              <p className="text-sm text-slate-600 leading-[1.75]">
                不需要登录账号，所有你填写的家庭财产、时间线和诉求都只在当前浏览器里帮你整理。页面右上角的「安全退出」可以随时一键跳离页面。
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-mono tabular-nums text-teal-800 font-semibold">03</p>
              <h3 className="text-lg font-bold text-[#0F172A]">
                不确定或暂时没材料都没关系
              </h3>
              <p className="text-sm text-slate-600 leading-[1.75]">
                你完全可以先标记“我还不清楚”或“暂时没有”，准备包的目的就是帮你看清哪里存在盲区，方便下一步带着清楚的问题去问法援或律师。
              </p>
            </div>
          </div>
        </section>

        {/* Direct Quick-Start Modules + Emergency Notice */}
        <section id="emergency-section" className="border-t border-slate-200 bg-white py-14 lg:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-500">按自己的节奏进入</p>
                <h2 className="text-2xl font-bold font-serif-title text-[#0F172A]">
                  也可以直接从你最关心的一步开始
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onEnter('safety')}
                className="px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
              >
                <span>进入完整准备包</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  step: '01',
                  title: '我的安全评估',
                  desc: '先确认目前是否有暴力、控制或孩子被带走风险，拿到行动边界。',
                  tab: 'safety' as ModuleTab,
                },
                {
                  step: '02',
                  title: '家庭财产地图',
                  desc: '逐项盘点房产、存款、保单与债务，知道哪些已知、哪些完全不了解。',
                  tab: 'property' as ModuleTab,
                },
                {
                  step: '03',
                  title: '孩子与生活安排',
                  desc: '把谁在照顾、上学支出、抚养费停付情况整理成客观事实。',
                  tab: 'children' as ModuleTab,
                },
                {
                  step: '04',
                  title: '准备包与法援资源',
                  desc: '自动生成一页情况说明与沟通脚本，对接 12348 与妇联热线。',
                  tab: 'pack' as ModuleTab,
                },
              ].map((item) => (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onEnter(item.tab)}
                  className="p-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] hover:bg-white hover:border-teal-700 text-left transition-colors flex flex-col justify-between space-y-4 cursor-pointer group"
                >
                  <div className="space-y-2">
                    <span className="text-xs font-mono tabular-nums text-slate-500 font-semibold">
                      模块 {item.step}
                    </span>
                    <h3 className="text-base font-bold text-[#0F172A] group-hover:text-teal-800 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-teal-800 inline-flex items-center gap-1">
                    <span>直接进入</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </span>
                </button>
              ))}
            </div>

            {/* Quiet Emergency Support Strip */}
            <div className="rounded-2xl border border-rose-200 bg-[#FFF5F6] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-2xl">
                <h3 className="text-base font-bold text-[#9F1239]">
                  如果此刻正面临家暴、人身威胁或极度无助，请不要硬撑
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  您可以直接拨打国家官方维权与救助热线，获取出警保护、反家暴庇护或免费心理与法律咨询。
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href="tel:110"
                  className="px-4 py-2.5 rounded-lg bg-[#BE123C] hover:bg-[#9F1239] text-white text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <PhoneCall className="w-4 h-4 shrink-0" />
                  <span>拨打 110 报警</span>
                </a>
                <a
                  href="tel:12338"
                  className="px-4 py-2.5 rounded-lg bg-white border border-rose-300 hover:border-rose-500 text-[#9F1239] text-sm font-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <PhoneCall className="w-4 h-4 shrink-0" />
                  <span>12338 妇联热线</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-[#F8FAFC] py-6 px-4 text-center text-xs text-slate-500">
        离婚准备包 · 安心防坑准备站 · 愿你在艰难时刻依然有力量保护好自己
      </footer>
    </div>
  );
};
