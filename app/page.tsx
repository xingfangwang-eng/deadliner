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

  useEffect(() => {
    if (timeRemaining < 10 * 60 * 1000 && timeRemaining > 0) {
      const blinkInterval = setInterval(() => {
        setShouldBlink(prev => !prev)
      }, 500)

      return () => clearInterval(blinkInterval)
    } else {
      setShouldBlink(false)
    }
  }, [timeRemaining])

  const getCountdownStyle = () => {
    if (isFullScreen) {
      if (isOverdue) {
        return 'text-8xl font-bold text-white bg-red-800 px-8 py-4 rounded-lg'
      }

      if (timeRemaining < 60 * 60 * 1000) {
        return 'text-8xl font-bold text-red-600'
      }

      if (timeRemaining < 24 * 60 * 60 * 1000) {
        return 'text-8xl font-bold text-yellow-500'
      }

      return 'text-8xl font-bold text-white'
    } else {
      if (isOverdue) {
        return 'text-white bg-red-800 px-2 py-1 rounded'
      }

      if (timeRemaining < 60 * 60 * 1000) {
        return 'text-red-600 font-bold'
      }

      if (timeRemaining < 24 * 60 * 60 * 1000) {
        return 'text-yellow-500 font-semibold'
      }

      return 'text-white'
    }
  }

  const shouldAnimate = timeRemaining < 60 * 60 * 1000 && !isOverdue

  const getBackgroundColor = () => {
    if (timeRemaining < 10 * 60 * 1000 && timeRemaining > 0) {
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

  useEffect(() => {
    const storedTasks = localStorage.getItem('deadliner-tasks')
    if (storedTasks) {
      setTasks(JSON.parse(storedTasks))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('deadliner-tasks', JSON.stringify(tasks))
  }, [tasks])



  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (task && deadline) {
      const newTask: Task = {
        id: Date.now().toString(),
        title: task,
        deadline: deadline,
        isCompleted: false
      }
      setTasks(prevTasks => {
        const updatedTasks = [...prevTasks, newTask]
        updatedTasks.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
        return updatedTasks
      })
      setTask('')
      setDeadline('')
    }
  }

  const handleCompleteTask = (id: string) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== id))
  }

  const handleDeleteTask = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    setTasks(prevTasks => prevTasks.filter(task => task.id !== id))
  }

  const mostUrgentTask = tasks.length > 0 ? tasks[0] : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0wIDBoNjB2NjBIMHoiLz48cGF0aCBkPSJNMzAgMzBtLTEgMGExIDEgMCAxIDAgMiAwYTEgMSAwIDEgMCAtMiAwIiBmaWxsPSIjNjM2NmYxIiBmaWxsLW9wYWNpdHk9IjAuMSIvPjwvZz48L3N2Zz4=')] opacity-40"></div>
      
      <div className="relative z-10 flex flex-col items-center justify-between min-h-screen py-12 px-4">
        <header className="w-full text-center mb-16 relative">
          <h1 className="text-8xl font-bold text-white bg-primary py-6 px-8 inline-block rounded-lg shadow-lg">
            DEADLINER
          </h1>
          {!isFullScreen && (
            <button
              onClick={() => setIsFullScreen(true)}
              className="absolute top-0 right-0 bg-red-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Panic
            </button>
          )}
          
          {/* 聚合页链接按钮和打赏按钮 */}
          <div className="flex flex-wrap justify-center gap-4 mt-8">
            <a 
              href="/solutions" 
              className="px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors"
            >
              View Solutions
            </a>
            <a 
              href="https://www.paypal.com/paypalme/xingfangwang" 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors"
            >
              Buy Me a Coffee
            </a>
          </div>
        </header>

        {isFullScreen && mostUrgentTask && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black">
            <button
              onClick={() => setIsFullScreen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              ×
            </button>
            
            <div className="text-center">
              <h2 className="text-4xl font-bold text-white mb-8">{mostUrgentTask.title}</h2>
              <Countdown 
                deadline={mostUrgentTask.deadline} 
                isFullScreen={true}
              />
            </div>
          </div>
        )}

        <main className="w-full max-w-3xl flex-grow flex flex-col items-center justify-center">
          <form onSubmit={handleSubmit} className="w-full space-y-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                placeholder="Task name"
                value={task}
                onChange={(e) => setTask(e.target.value)}
                className="flex-1 px-4 py-3 bg-transparent border-2 border-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-mono text-lg text-white placeholder-gray-400"
                required
              />

              <input
                type="text"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="MM/DD/YYYY HH:MM"
                className="px-4 py-3 bg-transparent border-2 border-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-mono text-lg text-white placeholder-gray-400"
                required
                aria-label="Select deadline (MM/DD/YYYY HH:MM)"
              />

              <button
                type="submit"
                className="px-8 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
              >
                <Plus size={20} />
                ADD
              </button>
            </div>
          </form>

          <div className="mt-12 w-full max-w-3xl">
            <h2 className="text-2xl font-semibold mb-4 text-white text-center">Upcoming Deadlines</h2>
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

        {/* Quick Access 区域 */}
        <div className="w-full max-w-5xl mt-16 mb-12">
          <h2 className="text-sm font-semibold text-slate-500 mb-6 text-center">Quick Access</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <a href="/trello-too-complicated-for-simple-tasks" className="text-xs text-slate-400 hover:text-white transition-colors">Trello Alternative</a>
            <a href="/scary-deadline-timer-procrastination" className="text-xs text-slate-400 hover:text-white transition-colors">Procrastination Fix</a>
            <a href="/minimalist-task-countdown-no-login" className="text-xs text-slate-400 hover:text-white transition-colors">No Login Required</a>
            <a href="/big-red-countdown-freelance-deadlines" className="text-xs text-slate-400 hover:text-white transition-colors">Freelance Deadlines</a>
            <a href="/adhd-friendly-task-timer-reddit" className="text-xs text-slate-400 hover:text-white transition-colors">ADHD Friendly</a>
            <a href="/stop-procrastination-app-that-works" className="text-xs text-slate-400 hover:text-white transition-colors">Anti-Procrastination</a>
            <a href="/task-management-for-haters" className="text-xs text-slate-400 hover:text-white transition-colors">Task Management Haters</a>
            <a href="/stop-overthinking-start-doing-tool" className="text-xs text-slate-400 hover:text-white transition-colors">Stop Overthinking</a>
            <a href="/freelance-panic-button-app" className="text-xs text-slate-400 hover:text-white transition-colors">Panic Button</a>
            <a href="/visualize-time-passing-tasks" className="text-xs text-slate-400 hover:text-white transition-colors">Visualize Time</a>
            <a href="/track-multiple-client-deadlines-simple" className="text-xs text-slate-400 hover:text-white transition-colors">Multiple Clients</a>
            <a href="/do-the-damn-work-app" className="text-xs text-slate-400 hover:text-white transition-colors">Do The Work</a>
            <a href="/productivity-app-without-gamification" className="text-xs text-slate-400 hover:text-white transition-colors">No Gamification</a>
            <a href="/track-daily-deadlines-solo-app" className="text-xs text-slate-400 hover:text-white transition-colors">Daily Deadlines</a>
            <a href="/no-subscription-project-management" className="text-xs text-slate-400 hover:text-white transition-colors">No Subscription</a>
          </div>
        </div>

        <footer className="w-full text-center mt-8 text-sm text-slate-400">
          <p>Deadliner © 2026</p>
        </footer>
      </div>
    </div>
  )
}
