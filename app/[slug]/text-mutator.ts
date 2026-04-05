// 文本变异工具
import { SeededRandom } from './components';

// 生成固定的随机种子
function generateSeed(slug: string): number {
  let seed = 0;
  for (let i = 0; i < slug.length; i++) {
    seed = (seed << 5) - seed + slug.charCodeAt(i);
    seed = seed & seed; // 转换为 32 位整数
  }
  return seed;
}

// LSI 关键词列表
const lsiKeywords = [
  'Time Blindness',
  'Brutalist Focus',
  'Deep Work',
  'Productive Panic',
  'Deadline Anxiety',
  'Focus Zone',
  'Sudden Death Mode',
  'Task Execution',
  'Procrastination Cure',
  'Visual Time Pressure',
  'Productivity Hack',
  'Time Management',
  'Focus Enhancement',
  'Task Prioritization',
  'Workflow Optimization'
];

// 语气模板
const tones = {
  // 毒舌语气
  A: [
    "Let's be real:",
    "Stop kidding yourself:",
    "Face it:",
    "Let me break it to you:",
    "Here's the harsh truth:",
    "No sugarcoating here:",
    "Wake up and smell the coffee:",
    "Let's cut the BS:",
    "Enough with the excuses:",
    "Time to get real:"
  ],
  // 极客语气
  B: [
    "According to productivity algorithms:",
    "Data suggests that:",
    "Neuroscience research indicates:",
    "Optimization analysis shows:",
    "Productivity metrics reveal:",
    "Focus optimization requires:",
    "Task execution efficiency can be enhanced by:",
    "Time management algorithms recommend:",
    "Cognitive science suggests:",
    "Productivity hacks based on research:"
  ],
  // 冷酷语气
  C: [
    "Time is running out:",
    "The clock is ticking:",
    "Deadline approaches:",
    "Task execution required:",
    "Focus is mandatory:",
    "Procrastination is not an option:",
    "Time management is critical:",
    "Task completion is essential:",
    "Focus must be maintained:",
    "Deadline cannot be missed:"
  ]
};

// 用户反馈模板
const userFeedback = [
  "I was drowning in tasks until I found Deadliner. Now I execute with laser focus.",
  "The Sudden Death mode saved me from missing my biggest client deadline.",
  "Deadliner turned my 'I'll do it later' attitude into 'I'm doing it now'.",
  "Finally, a tool that doesn't waste my time with useless features.",
  "The brutalist design keeps me focused on what matters: getting work done.",
  "I've never been more productive since I started using Deadliner.",
  "The countdown timer is a game-changer for my ADHD brain.",
  "Deadliner helped me finish my dissertation two weeks early.",
  "I used to procrastinate for hours, now I'm done in minutes.",
  "The visual pressure of the countdown is exactly what I need to stay motivated."
];

// 最近处决的任务记录模板
const taskExecutionRecords = [
  "Successfully executed: 'Finish client proposal' with 12 minutes remaining.",
  "Task eliminated: 'Update website' completed 4 hours ahead of schedule.",
  "Mission accomplished: 'Write blog post' executed in record time.",
  "Task terminated: 'Prepare presentation' completed with 37 minutes to spare.",
  "Successfully destroyed: 'Fix bug' eliminated before deadline.",
  "Mission complete: 'Submit report' executed with 2 hours remaining.",
  "Task executed: 'Design logo' completed ahead of schedule.",
  "Successfully eliminated: 'Research competitors' completed in 45 minutes.",
  "Mission accomplished: 'Schedule meetings' executed efficiently.",
  "Task terminated: 'Review code' completed before deadline."
];

// 文本变异函数
export function mutateText(data: string, seed: number): string {
  const rng = new SeededRandom(seed);
  
  // 1. 句式重组：随机决定使用提问句开头还是陈述句开头
  const isQuestion = rng.next() > 0.5;
  let mutatedText = data;
  
  // 2. 英文关键词注入：在正文中随机插入 3-5 个 LSI 关键词
  const keywordCount = rng.randomInt(3, 5);
  const selectedKeywords = [];
  
  for (let i = 0; i < keywordCount; i++) {
    const keyword = rng.randomChoice(lsiKeywords);
    if (!selectedKeywords.includes(keyword)) {
      selectedKeywords.push(keyword);
    }
  }
  
  // 将关键词插入到文本中
  selectedKeywords.forEach(keyword => {
    const words = mutatedText.split(' ');
    const insertPosition = rng.randomInt(1, words.length - 1);
    words.splice(insertPosition, 0, keyword);
    mutatedText = words.join(' ');
  });
  
  // 3. 英语语气变异：根据 seed 决定语气
  const seedChar = String(seed).charAt(0);
  let toneCategory: keyof typeof tones;
  
  if (['0', '1', '2', '3'].includes(seedChar)) {
    toneCategory = 'A'; // 毒舌
  } else if (['4', '5', '6'].includes(seedChar)) {
    toneCategory = 'B'; // 极客
  } else {
    toneCategory = 'C'; // 冷酷
  }
  
  const tonePrefix = rng.randomChoice(tones[toneCategory]);
  mutatedText = `${tonePrefix} ${mutatedText}`;
  
  // 4. 动态生成随机的“用户反馈”或“最近处决的任务记录”
  let feedbackOrRecord;
  if (rng.next() > 0.5) {
    feedbackOrRecord = rng.randomChoice(userFeedback);
  } else {
    feedbackOrRecord = rng.randomChoice(taskExecutionRecords);
  }
  
  mutatedText += `\n\n"${feedbackOrRecord}"`;
  
  return mutatedText;
}

// 生成变异文本的工具函数
export function generateMutatedText(text: string, slug: string): string {
  const seed = generateSeed(slug);
  return mutateText(text, seed);
}
