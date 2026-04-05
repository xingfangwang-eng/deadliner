// 测试 ContentMutator 工具
import { createContentMutator } from './content-mutator';

// 测试固定种子生成
function testFixedSeed() {
  console.log('=== 测试固定种子生成 ===');
  
  const mutator1 = createContentMutator('test-slug');
  const mutator2 = createContentMutator('test-slug');
  const mutator3 = createContentMutator('different-slug');
  
  // 测试同一 slug 生成相同的架构
  const arch1 = mutator1.selectArchitecture();
  const arch2 = mutator2.selectArchitecture();
  const arch3 = mutator3.selectArchitecture();
  
  console.log('Test slug 1 architecture:', arch1);
  console.log('Test slug 2 architecture:', arch2);
  console.log('Different slug architecture:', arch3);
  console.log('Same slug architectures match:', arch1 === arch2);
  console.log('Different slug architectures match:', arch1 === arch3);
  console.log('');
}

// 测试内容生成
function testContentGeneration() {
  console.log('=== 测试内容生成 ===');
  
  const mutator = createContentMutator('test-content');
  const architecture = mutator.selectArchitecture();
  const archDetails = mutator.getArchitectureDetails(architecture);
  
  console.log('Selected architecture:', architecture);
  console.log('Architecture name:', archDetails.name);
  console.log('Architecture logic:', archDetails.logic);
  console.log('Architecture characteristics:', archDetails.characteristics);
  console.log('');
  
  // 测试模板内容生成
  const template = '{{modifier}} {{feature}} for {{audience}} - {{cta}}';
  const variables = {
    modifier: ['Powerful', 'Simple', 'Effective', 'Smart'],
    feature: ['deadline tracker', 'productivity tool', 'time manager', 'task killer'],
    audience: ['students', 'professionals', 'entrepreneurs', 'creatives'],
    cta: ['Try it now', 'Get started', 'Take action', 'Don\'t wait']
  };
  
  const generatedContent = mutator.generateContent(template, variables);
  console.log('Generated content:', generatedContent);
  console.log('');
  
  // 测试标题修饰语生成
  const modifier = mutator.generateTitleModifier();
  console.log('Generated title modifier:', modifier);
  
  // 测试行动号召生成
  const cta = mutator.generateCallToAction();
  console.log('Generated call to action:', cta);
  console.log('');
}

// 运行测试
function runTests() {
  console.log('Running ContentMutator tests...');
  console.log('================================');
  
  testFixedSeed();
  testContentGeneration();
  
  console.log('================================');
  console.log('Tests completed!');
}

// 导出测试函数
export { runTests };

// 如果直接运行此文件，则执行测试
if (require.main === module) {
  runTests();
}
