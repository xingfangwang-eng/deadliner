'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { motion } from 'framer-motion'

interface Task {
  id: string
  title: string
  deadline: string
  isCompleted: boolean
}

// 倒计时组件
const Countdown = ({ deadline, isFullScreen = false }: { deadline: string; isFullScreen?: boolean }) => {
  const [timeLeft, setTimeLeft] = useState<string>('')
  const [isOverdue, setIsOverdue] = useState<boolean>(false)
  const [timeRemaining, setTimeRemaining] = useState<number>(0)
  const [shouldBlink, setShouldBlink] = useState<boolean>(false)

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(deadline).getTime() - new Date().getTime()
      setTimeRemaining(difference)

      if (difference <= 0) {
        setIsOverdue(true)
        setTimeLeft('DECEASED')
        return
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24))
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24)
      const minutes = Math.floor((difference / 1000 / 60) % 60)
      const seconds = Math.floor((difference / 1000) % 60)

      setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`)
    }

    calculateTimeLeft()
    const timer = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(timer)
  }, [deadline])

  // 控制背景闪烁
  useEffect(() => {
    if (timeRemaining < 10 * 60 * 1000 && timeRemaining > 0) { // 小于10分钟
      const blinkInterval = setInterval(() => {
        setShouldBlink(prev => !prev)
      }, 500)

      return () => clearInterval(blinkInterval)
    } else {
      setShouldBlink(false)
    }
  }, [timeRemaining])

  // 确定倒计时的样式
  const getCountdownStyle = () => {
    if (isFullScreen) {
      // 全屏模式下的样式
      if (isOverdue) {
        return 'text-8xl font-bold text-white bg-red-800 px-8 py-4 rounded-lg'
      }

      if (timeRemaining < 60 * 60 * 1000) { // 小于1小时
        return 'text-8xl font-bold text-red-600'
      }

      if (timeRemaining < 24 * 60 * 60 * 1000) { // 小于24小时
        return 'text-8xl font-bold text-yellow-500'
      }

      return 'text-8xl font-bold text-white'
    } else {
      // 非全屏模式下的样式
      if (isOverdue) {
        return 'text-white bg-red-800 px-2 py-1 rounded'
      }

      if (timeRemaining < 60 * 60 * 1000) { // 小于1小时
        return 'text-red-600 font-bold'
      }

      if (timeRemaining < 24 * 60 * 60 * 1000) { // 小于24小时
        return 'text-yellow-500 font-semibold'
      }

      return 'text-white'
    }
  }

  // 确定是否需要脉冲动画
  const shouldAnimate = timeRemaining < 60 * 60 * 1000 && !isOverdue

  // 确定背景颜色
  const getBackgroundColor = () => {
    if (timeRemaining < 10 * 60 * 1000 && timeRemaining > 0) { // 小于10分钟
      return shouldBlink ? 'bg-red-900' : 'bg-black'
    }
    return 'bg-black'
  }

  return (
    <>
      {isFullScreen && (
        <div className={`fixed inset-0 z-40 flex flex-col items-center justify-center ${getBackgroundColor()} transition-colors duration-500`}></div>
      )}
      <motion.span
        className={getCountdownStyle()}
        animate={shouldAnimate ? { scale: [1, 1.1, 1] } : {}}
        transition={shouldAnimate ? { duration: 1, repeat: Infinity } : {}}
      >
        {timeLeft}
      </motion.span>
    </>
  )
}

export default function Home() {
  const [task, setTask] = useState('')
  const [deadline, setDeadline] = useState('')
  const [tasks, setTasks] = useState<Task[]>([])
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false)

  // 从 localStorage 加载任务
  useEffect(() => {
    const storedTasks = localStorage.getItem('deadliner-tasks')
    if (storedTasks) {
      setTasks(JSON.parse(storedTasks))
    }
  }, [])

  // 保存任务到 localStorage
  useEffect(() => {
    localStorage.setItem('deadliner-tasks', JSON.stringify(tasks))
  }, [tasks])

  // 处理添加任务
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (task && deadline) {
      const newTask: Task = {
        id: Date.now().toString(),
        title: task,
        deadline: deadline,
        isCompleted: false
      }
      // 添加任务并排序
      setTasks(prevTasks => {
        const updatedTasks = [...prevTasks, newTask]
        // 按 deadline 升序排序
        updatedTasks.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
        return updatedTasks
      })
      setTask('')
      setDeadline('')
    }
  }

  // 处理完成任务（点击任务文字）
  const handleCompleteTask = (id: string) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== id))
  }

  // 处理删除任务
  const handleDeleteTask = (e: React.MouseEvent, id: string) => {
    e.stopPropagation() // 阻止冒泡，避免触发完成任务
    setTasks(prevTasks => prevTasks.filter(task => task.id !== id))
  }

  // 获取最紧急的任务
  const mostUrgentTask = tasks.length > 0 ? tasks[0] : null

  return (
    <div className="flex flex-col items-center justify-between h-full py-12">
      {/* 顶部标题 */}
      <header className="w-full text-center mb-16 relative">
        <h1 className="text-8xl font-bold text-white bg-primary py-6 px-8 inline-block rounded-lg shadow-lg">
          DEADLINER
        </h1>
        {/* Panic 按钮 */}
        {!isFullScreen && (
          <button
            onClick={() => setIsFullScreen(true)}
            className="absolute top-0 right-0 bg-red-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Panic
          </button>
        )}
      </header>

      {/* 全屏模式 */}
      {isFullScreen && mostUrgentTask && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black">
          {/* 退出全屏按钮 */}
          <button
            onClick={() => setIsFullScreen(false)}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
          >
            ×
          </button>
          
          {/* 巨大的倒计时 */}
          <div className="text-center">
            <h2 className="text-4xl font-bold text-white mb-8">{mostUrgentTask.title}</h2>
            <Countdown 
              deadline={mostUrgentTask.deadline} 
              isFullScreen={true}
            />
          </div>
        </div>
      )}

      {/* 中间输入区域 */}
      <main className="w-full max-w-3xl flex-grow flex flex-col items-center justify-center">
        <form onSubmit={handleSubmit} className="w-full space-y-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* 任务名输入框 */}
            <input
              type="text"
              placeholder="Task name"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              className="flex-1 px-4 py-3 bg-transparent border-2 border-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-mono text-lg"
              required
            />

            {/* 日期时间选择器 */}
            <input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="px-4 py-3 bg-transparent border-2 border-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-mono text-lg"
              required
              lang="en-US"
            />

            {/* 添加按钮 */}
            <button
              type="submit"
              className="px-8 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              ADD
            </button>
          </div>
        </form>

        {/* 任务列表 */}
        <div className="mt-12 w-full max-w-3xl">
          <h2 className="text-2xl font-semibold mb-4 text-slate-900 text-center">Upcoming Deadlines</h2>
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {tasks.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm text-center text-slate-500">
                No tasks yet. Add your first task!
              </div>
            ) : (
              tasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => handleCompleteTask(task.id)}
                >
                  <div className="flex flex-col gap-2">
                    <h3 className="font-medium text-slate-900">{task.title}</h3>
                    <div className="flex justify-between items-center">
                      <Countdown deadline={task.deadline} />
                      <button
                        onClick={(e) => handleDeleteTask(e, task.id)}
                        className="text-slate-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* 底部信息 */}
      <footer className="w-full text-center mt-12 text-sm text-slate-500">
        <p>Deadliner © 2026</p>
      </footer>
    </div>
  )
}