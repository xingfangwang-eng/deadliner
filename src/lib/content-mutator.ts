// ContentMutator 工具 - 基于 slug 生成固定的随机内容

// 生成固定的随机种子
function generateSeed(slug: string): number {
  let seed = 0;
  for (let i = 0; i < slug.length; i++) {
    seed = (seed << 5) - seed + slug.charCodeAt(i);
    seed = seed & seed; // 转换为 32 位整数
  }
  return seed;
}

// 基于种子的伪随机数生成器
class SeededRandom {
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
}

// 叙事架构类型
type NarrativeArchitecture = 'Arch-A' | 'Arch-B' | 'Arch-C';

// 叙事架构配置
const architectures = {
  'Arch-A': {
    name: 'The Alarmist',
    logic: ['恐惧诱导', '时间对比', '解决方案', '暴力按钮'],
    characteristics: [
      '强调后果的严重性',
      '使用强烈的视觉对比',
      '突出时间的紧迫性',
      '采用直接、有力的语言'
    ]
  },
  'Arch-B': {
    name: 'The Minimalist',
    logic: ['极简标题', '1秒演示', '核心功能', '直接使用'],
    characteristics: [
      '简洁明了的表达',
      '快速展示核心价值',
      '减少认知负担',
      '注重用户体验的流畅性'
    ]
  },
  'Arch-C': {
    name: 'The Psychologist',
    logic: ['ADHD/拖延机理解析', '视觉触发原理', '科学建议', '处决任务'],
    characteristics: [
      '基于科学研究',
      '深入分析行为模式',
      '提供心理学视角',
      '注重长期改变'
    ]
  }
};

// ContentMutator 类
class ContentMutator {
  private rng: SeededRandom;
  private slug: string;

  constructor(slug: string) {
    this.slug = slug;
    const seed = generateSeed(slug);
    this.rng = new SeededRandom(seed);
  }

  // 选择叙事架构
  selectArchitecture(): NarrativeArchitecture {
    const architectures = ['Arch-A', 'Arch-B', 'Arch-C'] as NarrativeArchitecture[];
    return this.rng.randomChoice(architectures);
  }

  // 获取架构详情
  getArchitectureDetails(architecture: NarrativeArchitecture) {
    return architectures[architecture];
  }

  // 生成随机内容
  generateContent(template: string, variables: Record<string, string[]>): string {
    let result = template;
    
    for (const [key, options] of Object.entries(variables)) {
      const placeholder = `{{${key}}}`;
      const randomOption = this.rng.randomChoice(options);
      result = result.replace(new RegExp(placeholder, 'g'), randomOption);
    }
    
    return result;
  }

  // 生成随机标题修饰语
  generateTitleModifier(): string {
    const modifiers = [
      'Ultimate', 'Complete', 'Perfect', 'Essential', 'Advanced',
      'Simple', 'Effective', 'Powerful', 'Reliable', 'Smart'
    ];
    return this.rng.randomChoice(modifiers);
  }

  // 生成随机行动号召
  generateCallToAction(): string {
    const ctas = [
      'Try it now', 'Get started', 'Take action', 'Don\'t wait', 'Start today',
      'Join now', 'Begin your journey', 'Transform your workflow', 'Boost your productivity', 'Eliminate procrastination'
    ];
    return this.rng.randomChoice(ctas);
  }
}

// 导出工具函数
function createContentMutator(slug: string): ContentMutator {
  return new ContentMutator(slug);
}

// 导出模块
module.exports = {
  ContentMutator,
  createContentMutator
};
