'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Search, ChevronRight, Clock, AlertCircle, CheckCircle, Brain, Zap } from 'lucide-react'

// 定义关键词数据类型
interface Keyword {
  keyword: string
  slug: string
  title: string
  problem_description: string
  how_to_solve: string
}

// 分类类型
type Category = {
  id: string
  name: string
  icon: React.ReactNode
  keywords: Keyword[]
}

// 智能分类函数
const categorizeKeywords = (keywords: Keyword[]): Category[] => {
  // 分类规则
  const categories: Category[] = [
    {
      id: 'productivity',
      name: 'Productivity Tools',
      icon: <Zap className="w-6 h-6" />,
      keywords: []
    },
    {
      id: 'time-management',
      name: 'Time Management',
      icon: <Clock className="w-6 h-6" />,
      keywords: []
    },
    {
      id: 'task-execution',
      name: 'Task Execution',
      icon: <CheckCircle className="w-6 h-6" />,
      keywords: []
    },
    {
      id: 'procrastination',
      name: 'Procrastination',
      icon: <AlertCircle className="w-6 h-6" />,
      keywords: []
    },
    {
      id: 'focus',
      name: 'Focus & Concentration',
      icon: <Brain className="w-6 h-6" />,
      keywords: []
    }
  ]

  // 分类关键词
  keywords.forEach(keyword => {
    const text = `${keyword.keyword} ${keyword.title}`.toLowerCase()
    
    if (text.includes('productivity') || text.includes('tool') || text.includes('app')) {
      categories[0].keywords.push(keyword)
    } else if (text.includes('time') || text.includes('management') || text.includes('schedule')) {
      categories[1].keywords.push(keyword)
    } else if (text.includes('task') || text.includes('execution') || text.includes('kill')) {
      categories[2].keywords.push(keyword)
    } else if (text.includes('procrastination') || text.includes('delay') || text.includes('postpone')) {
      categories[3].keywords.push(keyword)
    } else {
      categories[4].keywords.push(keyword)
    }
  })

  return categories
}

// 生成 JSON-LD Schema
const generateJsonLd = (categories: Category[]) => {
  const items = categories.flatMap((category, categoryIndex) => 
    category.keywords.map((keyword, index) => ({
      '@type': 'ListItem',
      position: categoryIndex * 20 + index + 1,
      name: keyword.title,
      url: `https://deadliner.com/solutions/${keyword.slug}`
    }))
  )

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Deadliner Solutions',
    description: 'A comprehensive list of productivity solutions for beating deadlines',
    itemListElement: items
  }
}

// 主页面组件
export default function SolutionsPage() {
  const [keywords, setKeywords] = useState<Keyword[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredKeywords, setFilteredKeywords] = useState<Keyword[]>([])
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // 加载数据
  useEffect(() => {
    const loadKeywords = async () => {
      try {
        // 直接导入 JSON 数据
        const { default: keywordData } = await import('../../data/deadliner_keywords.json')
        setKeywords(keywordData)
        setFilteredKeywords(keywordData)
        setCategories(categorizeKeywords(keywordData))
      } catch (error) {
        console.error('Error loading keywords:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadKeywords()
  }, [])

  // 搜索筛选
  useEffect(() => {
    if (searchTerm) {
      const filtered = keywords.filter(keyword => 
        keyword.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        keyword.keyword.toLowerCase().includes(searchTerm.toLowerCase()) ||
        keyword.problem_description.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredKeywords(filtered)
    } else {
      setFilteredKeywords(keywords)
    }
  }, [searchTerm, keywords])

  // 按分类筛选
  const handleCategoryClick = (categoryId: string | null) => {
    setActiveCategory(categoryId === activeCategory ? null : categoryId)
    
    if (categoryId) {
      const category = categories.find(cat => cat.id === categoryId)
      if (category) {
        setFilteredKeywords(category.keywords)
      }
    } else {
      setFilteredKeywords(keywords)
    }
  }

  // 生成 JSON-LD
  const jsonLd = generateJsonLd(categories)

  if (isLoading) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="text-2xl font-bold text-slate-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 页面内容 */}
      <div className="max-w-7xl mx-auto px-6 py-12">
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
            <li className="text-slate-900 font-medium">
              Solutions
            </li>
          </ol>
        </nav>

        {/* 标题 */}
        <header className="mb-12 text-center">
          <h1 className="text-6xl font-black tracking-tighter text-slate-900 mb-4">
            Deadliner Solutions
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            A comprehensive collection of 100 solutions to beat deadlines and boost productivity
          </p>
        </header>

        {/* 吸顶搜索栏 */}
        <div className="sticky top-0 z-50 bg-slate-50 border-b border-slate-200 py-4 mb-12">
          <div className="max-w-4xl mx-auto relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search solutions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* 分类导航 */}
        <nav className="mb-12">
          <ul className="flex flex-wrap gap-4 justify-center">
            <li>
              <button
                onClick={() => handleCategoryClick(null)}
                className={`px-6 py-3 rounded-md transition-colors ${activeCategory === null ? 'bg-blue-500 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-blue-50'}`}
              >
                All Solutions
              </button>
            </li>
            {categories.map((category) => (
              <li key={category.id}>
                <button
                  onClick={() => handleCategoryClick(category.id)}
                  className={`px-6 py-3 rounded-md transition-colors ${activeCategory === category.id ? 'bg-blue-500 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-blue-50'}`}
                >
                  <div className="flex items-center gap-2">
                    {category.icon}
                    {category.name}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* 分类内容 */}
        <div className="space-y-16">
          {categories.map((category) => {
            const categoryKeywords = activeCategory === null || activeCategory === category.id
              ? category.keywords.filter(keyword => 
                  keyword.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  keyword.keyword.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  keyword.problem_description.toLowerCase().includes(searchTerm.toLowerCase())
                )
              : []

            if (categoryKeywords.length === 0) return null

            return (
              <section key={category.id}>
                <h2 className="text-2xl font-bold mb-8 flex items-center gap-3 border-l-4 border-blue-500 pl-4">
                  {category.icon}
                  {category.name}
                </h2>
                
                {/* 卡片网格 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {categoryKeywords.map((keyword) => (
                    <article key={keyword.slug} className="bg-white border border-slate-200 p-8 rounded-md hover:border-blue-500 transition-colors">
                      <Link href={`/solutions/${keyword.slug}`} className="block">
                        <h3 className="text-xl font-bold text-slate-900 mb-4 hover:text-blue-500 transition-colors">
                          {keyword.title}
                        </h3>
                        <p className="text-slate-600 mb-6 line-clamp-3">
                          {keyword.problem_description}
                        </p>
                        <div className="flex items-center text-blue-500 font-medium">
                          <span>View Solution</span>
                          <ChevronRight className="w-4 h-4 ml-2" />
                        </div>
                      </Link>
                    </article>
                  ))}
                </div>
              </section>
            )
          })}
        </div>

        {/* 页脚 */}
        <footer className="mt-16 border-t border-slate-200 pt-8 text-center">
          <p className="text-sm text-slate-500 mb-2">
            Support: 457239850@qq.com
          </p>
          <p className="text-sm text-slate-500">
            © 2026 Deadliner. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  )
}
