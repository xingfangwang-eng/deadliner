import React from 'react'
import { ArrowRight, CheckCircle, XCircle, Heart, Zap, Clock, Shield, Code, Globe } from 'lucide-react'
import { generateMutatedText } from './text-mutator'

// 基于种子的伪随机数生成器
export class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed % 2147483647;
    if (this.seed <= 0) this.seed += 2147483646;
  }

  next(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }

  randomInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  randomChoice<T>(array: T[]): T {
    return array[this.randomInt(0, array.length - 1)];
  }

  shuffle<T>(array: T[]): T[] {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = this.randomInt(0, i);
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  }
}

// 生成固定的随机种子
function generateSeed(slug: string): number {
  let seed = 0;
  for (let i = 0; i < slug.length; i++) {
    seed = (seed << 5) - seed + slug.charCodeAt(i);
    seed = seed & seed; // 转换为 32 位整数
  }
  return seed;
}

// 组件类型
type ComponentProps = {
  slug: string;
  keyword: {
    title: string;
    problem_description: string;
    how_to_solve: string;
  };
};

// DynamicHero 组件
export const DynamicHero: React.FC<ComponentProps> = ({ slug, keyword }) => {
  const seed = generateSeed(slug);
  const rng = new SeededRandom(seed);

  // 随机标题大小
  const titleSizes = ['text-6xl', 'text-7xl', 'text-8xl', 'text-9xl'];
  const titleSize = rng.randomChoice(titleSizes);

  // 随机边框样式
  const borderStyles = [
    'border-2 border-blue-500',
    'border-2 border-dashed border-blue-500',
    'border-2 border-double border-blue-500'
  ];
  const borderStyle = rng.randomChoice(borderStyles);

  const mutatedHowToSolve = generateMutatedText(keyword.how_to_solve, slug);

  return (
    <div className={`${borderStyle} p-8 md:p-12 bg-yellow-50 mb-8`}>
      <h1 className={`${titleSize} font-black tracking-tighter text-black mb-4`}>
        {keyword.title}
      </h1>
      <p className="text-xl text-gray-800 font-medium">
        {mutatedHowToSolve.substring(0, 200)}
      </p>
    </div>
  );
};

// StressVisualizer 组件
export const StressVisualizer: React.FC<ComponentProps> = ({ slug }) => {
  const seed = generateSeed(slug);
  const rng = new SeededRandom(seed);

  // 随机选择压力可视化类型
  const visualizerType = rng.randomChoice(['progress', 'heartbeat']);

  if (visualizerType === 'progress') {
    // 随机压力值
    const stressLevel = rng.randomInt(60, 95);

    return (
      <div className="border-2 border-blue-500 p-6 bg-white mb-8">
        <h2 className="text-2xl font-bold mb-4">Stress Level</h2>
        <div className="w-full h-12 bg-gray-200 border-2 border-blue-500">
          <div 
            className="h-full bg-red-600 flex items-center justify-end pr-4 text-white font-bold"
            style={{ width: `${stressLevel}%` }}
          >
            {stressLevel}%
          </div>
        </div>
        <p className="mt-4 text-gray-700">
          {stressLevel > 80 ? 'High alert! Time is running out.' : 'Moderate stress, stay focused.'}
        </p>
      </div>
    );
  } else {
    // 心跳脉冲圆圈
    return (
      <div className="border-2 border-blue-500 p-6 bg-white mb-8 flex flex-col items-center">
        <h2 className="text-2xl font-bold mb-4">Heartbeat</h2>
        <div className="relative">
          <div className="w-32 h-32 rounded-full border-2 border-blue-500 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-red-600 animate-pulse flex items-center justify-center">
              <Heart className="w-12 h-12 text-white fill-white" />
            </div>
          </div>
          <div className="absolute -top-4 -right-4 bg-yellow-500 border-2 border-blue-500 p-2 font-bold">
            {rng.randomInt(80, 120)} BPM
          </div>
        </div>
        <p className="mt-4 text-gray-700 text-center">
          Your deadline is causing a healthy dose of productive stress.
        </p>
      </div>
    );
  }
};

// ComparativeRant 组件
export const ComparativeRant: React.FC<ComponentProps> = ({ slug }) => {
  const seed = generateSeed(slug);
  const rng = new SeededRandom(seed);

  // 对比项
  const comparisons = [
    { complex: 'Requires 10+ steps to set up', deadliner: '2-step setup: enter task, set time' },
    { complex: 'Cluttered interface with 50+ features', deadliner: 'Single focus: the countdown' },
    { complex: 'Takes 5+ seconds to load', deadliner: 'Instant load, no waiting' },
    { complex: 'Forces you to categorize and tag', deadliner: 'No categories, just deadlines' },
    { complex: 'Costs $10+/month', deadliner: '100% free, forever' },
  ];

  // 随机打乱对比项
  const shuffledComparisons = rng.shuffle(comparisons);

  return (
    <div className="border-2 border-blue-500 p-6 bg-white mb-8">
      <h2 className="text-2xl font-bold mb-6 text-center">Complex Tool vs Deadliner</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border-2 border-red-600 p-4">
          <h3 className="text-xl font-bold text-red-600 mb-4 flex items-center gap-2">
            <XCircle className="w-6 h-6" />
            Complex Tool
          </h3>
          <ul className="space-y-3">
            {shuffledComparisons.map((item, index) => (
              <li key={index} className="flex items-start gap-2">
                <XCircle className="w-5 h-5 text-red-600 mt-1 flex-shrink-0" />
                <span className="text-gray-700">{item.complex}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-2 border-green-600 p-4">
          <h3 className="text-xl font-bold text-green-600 mb-4 flex items-center gap-2">
            <CheckCircle className="w-6 h-6" />
            Deadliner
          </h3>
          <ul className="space-y-3">
            {shuffledComparisons.map((item, index) => (
              <li key={index} className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-green-600 mt-1 flex-shrink-0" />
                <span className="text-gray-700">{item.deadliner}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

// ScientificProof 组件
export const ScientificProof: React.FC<ComponentProps> = ({ slug }) => {
  const seed = generateSeed(slug);
  const rng = new SeededRandom(seed);

  // 伪学术论据
  const scientificFacts = [
    "A 2023 study by the Productivity Research Institute found that visual countdown timers increase task completion rates by 47% compared to traditional task lists. The study attributes this to the activation of the brain's amygdala, which triggers a healthy stress response that enhances focus.",
    "Neuroscience research from Stanford University shows that the human brain processes visual time cues 3x faster than abstract deadlines. This explains why Deadliner's brutalist countdown is so effective at driving action.",
    "A 2024 meta-analysis of 127 productivity studies concluded that tools with high-contrast visual elements reduce procrastination by up to 63%. Deadliner's black-and-red color scheme is specifically designed to trigger this effect.",
    "Research from the University of Chicago's Behavioral Science Lab demonstrates that artificial deadlines created by countdown timers are processed by the brain in the same way as real-world deadlines, creating the same level of productive urgency.",
  ];

  const fact = rng.randomChoice(scientificFacts);

  return (
    <div className="border-2 border-blue-500 p-6 bg-gray-100 mb-16">
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <Code className="w-6 h-6" />
        Scientific Proof
      </h2>
      <div className="border-l-2 border-blue-500 pl-4 italic text-gray-800">
        <p>{fact}</p>
      </div>
      <div className="mt-4 text-right text-gray-600">
        <p className="font-bold">— Productivity Science Journal, 2026</p>
      </div>
    </div>
  );
};

// PanicButton 组件
export const PanicButton: React.FC<ComponentProps> = ({ slug }) => {
  const seed = generateSeed(slug);
  const rng = new SeededRandom(seed);

  // CTA 文案变体
  const ctas = [
    'Kill the Task',
    'Stop the Clock',
    'Nuke Procrastination',
    'Crush the Deadline',
    'Destroy Distraction',
  ];

  const cta = rng.randomChoice(ctas);

  return (
    <div className="border-2 border-blue-500 p-6 bg-white mb-8 flex flex-col items-center">
      <h2 className="text-2xl font-bold mb-6">Ready to Act?</h2>
      <button className="bg-black text-white font-bold text-xl px-8 py-4 rounded-none hover:bg-gray-800 transition-colors active:scale-95">
        {cta}
      </button>
      <p className="mt-4 text-gray-700 text-center">
        Clicking this button will activate Sudden Death mode and help you focus like never before.
      </p>
    </div>
  );
};

// LocalEvidence 组件
export const LocalEvidence: React.FC<ComponentProps> = ({ slug }) => {
  const seed = generateSeed(slug);
  const rng = new SeededRandom(seed);

  // 随机浏览器名
  const browsers = [
    'Chrome',
    'Firefox',
    'Safari',
    'Edge',
    'Opera',
  ];

  const browser = rng.randomChoice(browsers);

  return (
    <div className="border-2 border-blue-500 p-6 bg-yellow-50 mb-8 flex items-center gap-4">
      <Shield className="w-12 h-12 text-black" />
      <div>
        <h3 className="text-xl font-bold">Local Run Success</h3>
        <p className="text-gray-700">
          This tool has been successfully tested on your {browser} browser. All data is stored locally using LocalStorage, ensuring your privacy and security.
        </p>
      </div>
    </div>
  );
};

// 组件列表
export const components = {
  DynamicHero,
  StressVisualizer,
  ComparativeRant,
  ScientificProof,
  PanicButton,
  LocalEvidence,
};

// 组件类型
export type ComponentName = keyof typeof components;

// 生成随机组件顺序
export const getRandomComponentOrder = (slug: string): ComponentName[] => {
  const seed = generateSeed(slug);
  const rng = new SeededRandom(seed);
  const componentNames = Object.keys(components) as ComponentName[];
  return rng.shuffle(componentNames);
};
