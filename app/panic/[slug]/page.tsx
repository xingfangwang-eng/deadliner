import React from 'react'
import fs from 'fs'
import path from 'path'
import { ArrowRight, Code, CheckCircle, AlertCircle } from 'lucide-react'
import { components, getRandomComponentOrder, SeededRandom } from '../../[slug]/components'
import { getContentVersion, getMutatedContent, getLayoutVariant, getRecursiveInternalLinks, generateRandomComments } from '../../[slug]/content-library'

// 生成种子
const getSeed = (slug: string): number => {
  let seed = 0;
  for (let i = 0; i < slug.length; i++) {
    seed = (seed << 5) - seed + slug.charCodeAt(i);
    seed = seed & seed; // 转换为 32 位整数
  }
  return seed;
};

// 定义架构类型
type Architecture = 'Arch-A' | 'Arch-B' | 'Arch-C';

// 选择架构
const selectArch = (seed: number): Architecture => {
  const rng = new SeededRandom(seed);
  const architectures: Architecture[] = ['Arch-A', 'Arch-B', 'Arch-C'];
  return rng.randomChoice(architectures);
};

// 架构布局组件
const ArchitectureLayouts = {
  'Arch-A': ({ data, seed, children }: { data: any; seed: number; children: React.ReactNode }) => (
    <div className="space-y-8">
      {/* 恐惧诱导 */}
      <div className="border-2 border-red-600 p-6 bg-red-50">
        <h2 className="text-3xl font-black text-red-600 mb-4">⚠️ The Consequences</h2>
        <div className="text-lg" dangerouslySetInnerHTML={{ __html: data.mutated_content }} />
      </div>
      
      {/* 暴力按钮 */}
      <div className="border-2 border-blue-500 p-6 bg-black text-white">
        <h2 className="text-3xl font-black mb-4">💥 The Execution</h2>
        {children}
      </div>
    </div>
  ),
  'Arch-B': ({ data, seed, children }: { data: any; seed: number; children: React.ReactNode }) => (
    <div className="space-y-8">
      {/* 极简标题 */}
      <div className="border-2 border-blue-500 p-6 bg-white">
        <h2 className="text-4xl font-black text-black mb-4">✨ Simple. Fast. Effective.</h2>
      </div>
      
      {/* 核心内容 */}
      <div className="border-2 border-blue-500 p-6 bg-white">
        <h2 className="text-3xl font-black text-black mb-4">🎯 Core Content</h2>
        <div className="text-lg" dangerouslySetInnerHTML={{ __html: data.mutated_content }} />
      </div>
      
      {/* 直接使用 */}
      <div className="border-2 border-blue-500 p-6 bg-white">
        <h2 className="text-3xl font-black text-black mb-4">🚀 Ready to Use</h2>
        {children}
      </div>
    </div>
  ),
  'Arch-C': ({ data, seed, children }: { data: any; seed: number; children: React.ReactNode }) => (
    <div className="space-y-8">
      {/* 科学分析 */}
      <div className="border-2 border-blue-500 p-6 bg-blue-50">
        <h2 className="text-3xl font-black text-blue-600 mb-4">🧠 Scientific Analysis</h2>
        <div className="text-lg" dangerouslySetInnerHTML={{ __html: data.mutated_content }} />
      </div>
      
      {/* 处决任务 */}
      <div className="border-2 border-blue-500 p-6 bg-blue-50">
        <h2 className="text-3xl font-black text-blue-600 mb-4">⚡ Task Execution</h2>
        {children}
      </div>
    </div>
  )
};

// 定义关键词数据类型
interface Keyword {
  keyword: string
  slug: string
  title: string
  problem_description: string
  how_to_solve: string
}

// 读取关键词数据
const getKeywords = (): Keyword[] => {
  const filePath = path.join(process.cwd(), 'data', 'deadliner_keywords.json')
  const fileContent = fs.readFileSync(filePath, 'utf8')
  return JSON.parse(fileContent)
}

// 生成所有可能的 slug
export async function generateStaticParams() {
  const keywords = getKeywords()
  // 确保导出 100 个路径
  return keywords.slice(0, 100).map(keyword => ({
    slug: keyword.slug
  }))
}

// 生成随机的 Meta Description 模板
const generateRandomMetaDescription = (slug: string, content: string): string => {
  const templates = [
    `Discover how to ${content.substring(0, 100)}...`,
    `Learn the secrets of ${content.substring(0, 100)}...`,
    `Master the art of ${content.substring(0, 100)}...`,
    `Unlock the power of ${content.substring(0, 100)}...`,
    `Get expert insights on ${content.substring(0, 100)}...`,
    `Find out how to ${content.substring(0, 100)}...`,
    `Explore the world of ${content.substring(0, 100)}...`,
    `Dive deep into ${content.substring(0, 100)}...`,
    `Discover the key to ${content.substring(0, 100)}...`,
    `Learn how to ${content.substring(0, 100)}...`
  ];
  
  // 基于 slug 生成固定的随机索引
  let seed = 0;
  for (let i = 0; i < slug.length; i++) {
    seed = (seed << 5) - seed + slug.charCodeAt(i);
    seed = seed & seed;
  }
  
  const index = Math.abs(seed) % templates.length;
  return templates[index];
}

// 生成页面元数据
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const keywords = getKeywords()
  const keyword = keywords.find(k => k.slug === params.slug)
  
  if (!keyword) {
    return {
      title: 'Page Not Found',
      description: 'The page you are looking for does not exist.'
    }
  }

  // 标题格式变异
  const seed = getSeed(params.slug);
  const rng = new SeededRandom(seed);
  const titleFormat = rng.next() > 0.5 ? `${keyword.title} | Deadliner` : `STOP ${keyword.keyword}: The Red Timer`;

  return {
    title: titleFormat,
    description: generateRandomMetaDescription(params.slug, keyword.how_to_solve),
    keywords: keyword.keyword
  }
}

// 生成相关代码示例
const generateCodeExample = (slug: string): string => {
  // 根据 slug 生成不同的代码示例
  if (slug.includes('curl') || slug.includes('axios')) {
    return `const axios = require('axios');

// Convert cURL to Axios
const axiosRequest = {
  method: 'GET',
  url: 'https://api.example.com/data',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer your-token'
  },
  params: {
    page: 1,
    limit: 10
  }
};

// Execute the request
axios(axiosRequest)
  .then(response => {
    console.log('Response:', response.data);
  })
  .catch(error => {
    console.error('Error:', error);
  });`
  } else if (slug.includes('api') || slug.includes('rest')) {
    return `// REST API Implementation
const express = require('express');
const app = express();

// Middleware
app.use(express.json());

// Route
app.get('/api/data', (req, res) => {
  // Simulate data
  const data = {
    id: 1,
    name: 'Example Data',
    value: 42
  };
  
  res.json(data);
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});`
  } else if (slug.includes('rate') || slug.includes('limit')) {
    return `// Rate Limiting Implementation
const express = require('express');
const rateLimit = require('express-rate-limit');
const app = express();

// Rate limit middleware
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later'
});

// Apply rate limit to all requests
app.use(limiter);

// Route
app.get('/api/data', (req, res) => {
  res.json({ message: 'Hello World!' });
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});`
  } else {
    return `// Example API Call
async function fetchData() {
  try {
    const response = await fetch('https://api.example.com/data');
    const data = await response.json();
    console.log('Data:', data);
  } catch (error) {
    console.error('Error:', error);
  }
}

// Call the function
fetchData();`
  }
}

// 页面组件
export default function Page({ params }: { params: { slug: string } }) {
  const keywords = getKeywords()
  const keyword = keywords.find(k => k.slug === params.slug)
  
  if (!keyword) {
    return (
      <div className="bg-slate-50 min-h-screen py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-white border border-slate-200 p-10 rounded-md">
            <h1 className="text-5xl font-black tracking-tighter text-slate-900 mb-6">Page Not Found</h1>
            <p className="text-lg leading-relaxed text-slate-600">
              The page you are looking for does not exist.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const codeExample = generateCodeExample(params.slug)
  const componentOrder = getRandomComponentOrder(params.slug)
  
  // 生成种子
  const seed = getSeed(params.slug)
  
  // 选择架构
  const architecture = selectArch(seed)
  
  // 变异内容
  const mutatedContent = getMutatedContent(keyword, seed)
  
  // 变异数据
  const mutatedData = {
    problem_description: keyword.problem_description,
    how_to_solve: keyword.how_to_solve,
    title: keyword.title,
    mutated_content: mutatedContent
  }

  // 获取架构布局组件
  const ArchitectureLayout = ArchitectureLayouts[architecture]

  // 生成随机相关链接
  const getRelatedLinks = (slug: string, count: number = 4) => {
    const allKeywords = getKeywords();
    const currentKeyword = allKeywords.find(k => k.slug === slug);
    const otherKeywords = allKeywords.filter(k => k.slug !== slug);
    
    // 基于 slug 生成固定的随机种子
    let seed = 0;
    for (let i = 0; i < slug.length; i++) {
      seed = (seed << 5) - seed + slug.charCodeAt(i);
      seed = seed & seed;
    }
    
    const rng = new SeededRandom(seed);
    return rng.shuffle(otherKeywords).slice(0, count);
  };
  
  // 生成随机版本号
  const generateVersion = (seed: number) => {
    const rng = new SeededRandom(seed);
    const minor = rng.randomInt(0, 9);
    const patch = rng.randomInt(0, 99);
    return `v1.${minor}.${patch}`;
  };
  
  // 生成分析日期
  const generateLastAnalysisDate = (seed: number) => {
    // 固定返回 2026-04-05
    return '2026-04-05';
  };
  
  // 获取相关链接
  const relatedLinks = getRelatedLinks(params.slug, 4);
  // 生成递归内部链接
  const recursiveLinks = getRecursiveInternalLinks(params.slug, seed, 5, '/panic');
  // 生成随机 HTML 注释
  const randomComments = generateRandomComments(seed);
  // 生成版本号
  const version = generateVersion(seed);
  // 生成分析日期
  const lastAnalysisDate = generateLastAnalysisDate(seed);
  
  // 布局变异
  const layoutVariant = getLayoutVariant(seed);

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-6">
        {/* 面包屑导航 */}
        <nav className="mb-8 text-sm" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-2">
            <li>
              <a href="/" className="text-slate-600 hover:text-blue-500 transition-colors">
                Home
              </a>
            </li>
            <li>
              <span className="text-slate-400">/</span>
            </li>
            <li>
              <a href="/solutions" className="text-slate-600 hover:text-blue-500 transition-colors">
                Solutions
              </a>
            </li>
            <li>
              <span className="text-slate-400">/</span>
            </li>
            <li>
              <a href="/panic" className="text-slate-600 hover:text-blue-500 transition-colors">
                Panic
              </a>
            </li>
            <li>
              <span className="text-slate-400">/</span>
            </li>
            <li className="text-slate-900 font-medium">
              {keyword.title}
            </li>
          </ol>
        </nav>

        {layoutVariant === 'two-column' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* 左侧主内容 */}
            <div className="lg:col-span-8">
              <div className="bg-white border border-slate-200 p-10 rounded-md">
                {/* 使用架构布局 */}
                <ArchitectureLayout data={mutatedData} seed={seed}>
                  {/* 随机组件 */}
                  {componentOrder.map((componentName, index) => {
                    const Component = components[componentName]
                    return (
                      <Component 
                        key={componentName} 
                        slug={params.slug} 
                        keyword={mutatedData}
                      />
                    )
                  })}
                </ArchitectureLayout>

                {/* Code Example */}
                <section className="border-2 border-blue-500 p-6 bg-white mt-16 mb-16">
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <Code className="w-6 h-6" />
                    Example Code
                  </h2>
                  <div className="bg-slate-900 text-white p-6 rounded-md overflow-x-auto">
                    <pre className="font-mono text-sm">
                      <code>{codeExample}</code>
                    </pre>
                  </div>
                </section>
                
                {/* Related Deadlines */}
                <section className="border-2 border-blue-500 p-6 bg-white mb-8">
                  <h2 className="text-2xl font-bold mb-4">Related Deadlines</h2>
                  <ul className="space-y-2">
                    {relatedLinks.map((link, index) => (
                      <li key={link.slug}>
                        <a 
                          href={`/panic/${link.slug}`} 
                          className="text-primary hover:underline flex items-center gap-2 border-l-2 border-blue-500 pl-4 py-2 hover:bg-blue-500 hover:text-white transition-colors"
                        >
                          <ArrowRight className="w-4 h-4" />
                          {link.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>

            {/* 右侧边栏 */}
            <div className="lg:col-span-4">
              <div className="sticky top-8">
                {/* 工具介绍卡片 */}
                <div className="bg-white border-2 border-blue-500 p-8 rounded-md mb-8">
                  <h3 className="text-xl font-bold mb-4">About Deadliner</h3>
                  <p className="text-slate-600 mb-4">
                    Deadliner is a minimalist deadline tracking tool designed to help you stay focused 
                    and productive. With its brutalist UI and real-time countdowns, it&apos;s the perfect 
                    tool for beating procrastination and meeting your deadlines.
                  </p>
                  <a 
                    href="/" 
                    className="inline-flex items-center gap-2 text-primary font-semibold hover:underline"
                  >
                    Try Deadliner Now <ArrowRight size={16} />
                  </a>
                </div>

                {/* Related Deadlines Card */}
                <div className="bg-white border-2 border-blue-500 p-8 rounded-md mb-8">
                  <h3 className="text-xl font-bold mb-4">Related Deadlines</h3>
                  <ul className="space-y-4">
                    {relatedLinks.slice(0, 2).map((link, index) => (
                      <li key={link.slug}>
                        <a 
                          href={`/panic/${link.slug}`} 
                          className="flex items-start gap-2 text-slate-700 hover:text-primary transition-colors"
                        >
                          <ArrowRight className="w-5 h-5 text-slate-400 mt-1 flex-shrink-0" />
                          <span>{link.title}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 联系卡片 */}
                <div className="bg-white border-2 border-blue-500 p-8 rounded-md">
                  <h3 className="text-xl font-bold mb-4">Need Help?</h3>
                  <p className="text-slate-600 mb-4">
                    If you have any questions or need assistance, feel free to reach out to our team.
                  </p>
                  <button className="w-full bg-slate-100 text-slate-800 font-medium px-4 py-2 rounded-md hover:bg-slate-200 transition-colors">
                    Contact Support
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          // 单栏超大字体布局
          <div className="bg-white border border-slate-200 p-16 rounded-md">
            {/* 使用架构布局 */}
            <ArchitectureLayout data={mutatedData} seed={seed}>
              {/* 随机组件 */}
              {componentOrder.map((componentName, index) => {
                const Component = components[componentName]
                return (
                  <Component 
                    key={componentName} 
                    slug={params.slug} 
                    keyword={mutatedData}
                  />
                )
              })}
            </ArchitectureLayout>

            {/* Code Example */}
            <section className="border-2 border-blue-500 p-8 bg-white mt-16 mb-16">
              <h2 className="text-3xl font-bold mb-6 flex items-center gap-2">
                <Code className="w-8 h-8" />
                Example Code
              </h2>
              <div className="bg-slate-900 text-white p-6 rounded-md overflow-x-auto">
                <pre className="font-mono text-base">
                  <code>{codeExample}</code>
                </pre>
              </div>
            </section>
            
            {/* Related Deadlines */}
            <section className="border-2 border-blue-500 p-8 bg-white mb-8">
              <h2 className="text-3xl font-bold mb-6">Related Deadlines</h2>
              <ul className="space-y-4">
                {relatedLinks.map((link, index) => (
                  <li key={link.slug}>
                    <a 
                      href={`/panic/${link.slug}`} 
                      className="text-primary hover:underline flex items-center gap-2 border-l-2 border-blue-500 pl-6 py-3 hover:bg-blue-500 hover:text-white transition-colors text-xl"
                    >
                      <ArrowRight className="w-6 h-6" />
                      {link.title}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
        
        {/* 递归内部链接 */}
        <div className="mt-12">
          {/* 随机 HTML 注释 */}
          {randomComments && (
            <div dangerouslySetInnerHTML={{ __html: randomComments }} />
          )}
          <section className="bg-white border-2 border-blue-500 p-8 rounded-md">
            <h2 className="text-2xl font-bold mb-6">Recursive Deadlines</h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recursiveLinks.map((link, index) => (
                <li key={link.slug}>
                  <a 
                    href={link.path} 
                    className="text-primary hover:underline flex items-center gap-2 border-l-2 border-blue-500 pl-4 py-3 hover:bg-blue-500 hover:text-white transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                    {link.anchorText}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
        
        {/* 页脚 */}
        <footer className="mt-12 border-t border-slate-200 pt-8 text-center">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
            <div className="text-sm text-slate-500">
              Support: 457239850@qq.com
            </div>
            <div className="text-sm text-slate-500">
              Version {version}
            </div>
            <div className="text-sm text-slate-500">
              Last Analysis: {lastAnalysisDate}
            </div>
            <div className="text-sm text-slate-500">
              <a href="/sitemap.xml" className="hover:underline">Sitemap</a>
            </div>
          </div>
          <p className="text-sm text-slate-500">
            © 2026 Deadliner. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  )
}
