'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts'
import { toast } from 'sonner'
import {
  BookOpen, Calendar, BarChart2, Target, MessageCircle, LogOut, Moon, Sun,
  Clock, Plus, Trash2, Check, Download, ChevronRight, Bell, Home, Brain,
  Zap, Send, X, Loader2, TrendingUp, Award, BookMarked, RefreshCw,
  CheckCircle, AlertCircle, GraduationCap, Sparkles, Menu, AlarmClock,
  FileText, Flame, Trophy, Play, Pause, RotateCcw, Edit2, Save
} from 'lucide-react'

// ============================================================
// CONSTANTS
// ============================================================
const SUBJECT_COLORS = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#14b8a6','#f97316','#a855f7']

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'timetable', label: 'Timetable', icon: Clock },
  { id: 'analytics', label: 'Analytics', icon: BarChart2 },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'pomodoro', label: 'Pomodoro', icon: AlarmClock },
  { id: 'notes', label: 'Notes', icon: FileText },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
]

function getSubjectColor(i) { return SUBJECT_COLORS[i % SUBJECT_COLORS.length] }
function formatMinutes(m) {
  if (!m) return '0m'
  const h = Math.floor(m/60), min = m%60
  if (h>0 && min>0) return `${h}h ${min}m`
  return h>0 ? `${h}h` : `${min}m`
}

// ============================================================
// API HELPER — auto-logout on 401
// ============================================================
function makeApiCall(token, onUnauthorized) {
  return async function apiCall(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...options.headers }
    if (token) headers['Authorization'] = `Bearer ${token}`
    const res = await fetch(`/api${path}`, { ...options, headers })
    if (res.status === 401 && onUnauthorized) {
      onUnauthorized()
      return null
    }
    return res
  }
}

// Simple global apiCall (for auth screen where no token)
async function apiCall(path, options = {}, token = null) {
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  if (token) headers['Authorization'] = `Bearer ${token}`
  return fetch(`/api${path}`, { ...options, headers })
}

// ============================================================
// AUTH SCREEN
// ============================================================
function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true)
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register'
      const body = mode === 'login' ? { email: form.email, password: form.password } : form
      const res = await apiCall(endpoint, { method: 'POST', body: JSON.stringify(body) })
      const data = await res.json()
      if (data.error) { toast.error(data.error); return }
      onLogin(data.token, data.user)
      toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!')
    } catch { toast.error('Something went wrong') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
      <div className="hidden lg:flex w-1/2 flex-col justify-center items-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-violet-600/20" />
        <div className="relative z-10 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
            <Brain className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">StudyAI</h1>
          <p className="text-indigo-200 text-xl mb-8">AI-Powered Smart Study Planner<br/>& Performance Tracker</p>
          <div className="grid grid-cols-2 gap-3 max-w-md">
            {[{icon:Clock,t:'Smart Timetable',d:'60/40 weak/strong balance'},{icon:BarChart2,t:'Analytics',d:'Track progress with charts'},{icon:AlarmClock,t:'Pomodoro Timer',d:'Built-in focus sessions'},{icon:MessageCircle,t:'AI Tutor',d:'Groq-powered chatbot'}].map(({icon:Icon,t,d})=>(
              <div key={t} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 text-left">
                <Icon className="w-5 h-5 text-indigo-300 mb-2"/>
                <p className="text-white font-semibold text-sm">{t}</p>
                <p className="text-indigo-200 text-xs mt-1">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-8 shadow-2xl">
            <div className="text-center mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-xl flex items-center justify-center mx-auto mb-4 lg:hidden"><Brain className="w-6 h-6 text-white"/></div>
              <h2 className="text-2xl font-bold text-white">{mode==='login'?'Welcome back':'Create account'}</h2>
              <p className="text-slate-400 mt-1 text-sm">{mode==='login'?'Sign in to your StudyAI account':'Start your smart study journey'}</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode==='register'&&(
                <div><label className="block text-sm text-slate-300 mb-1.5">Full Name</label>
                <input type="text" required placeholder="Your name" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"/></div>
              )}
              <div><label className="block text-sm text-slate-300 mb-1.5">Email Address</label>
              <input type="email" required placeholder="you@example.com" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"/></div>
              <div><label className="block text-sm text-slate-300 mb-1.5">Password</label>
              <input type="password" required placeholder="••••••••" value={form.password} onChange={e=>setForm(p=>({...p,password:e.target.value}))} className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"/></div>
              <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white font-semibold py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 mt-2">
                {loading?<Loader2 className="w-4 h-4 animate-spin"/>:<Sparkles className="w-4 h-4"/>}
                {loading?'Please wait...':(mode==='login'?'Sign In':'Create Account')}
              </button>
            </form>
            <p className="text-center text-slate-400 text-sm mt-6">
              {mode==='login'?"Don't have an account?":"Already have an account?"}{' '}
              <button onClick={()=>setMode(m=>m==='login'?'register':'login')} className="text-indigo-400 hover:text-indigo-300 font-medium">{mode==='login'?'Sign up':'Sign in'}</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// SIDEBAR
// ============================================================
function Sidebar({ view, setView, user, onLogout, isDark, toggleTheme, isOpen, setIsOpen }) {
  return (
    <>
      {isOpen&&<div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={()=>setIsOpen(false)}/>}
      <div className={`fixed left-0 top-0 h-full w-60 bg-slate-900 flex flex-col z-40 transition-transform duration-300 ${isOpen?'translate-x-0':'-translate-x-full lg:translate-x-0'}`}>
        <div className="p-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-xl flex items-center justify-center shadow-lg"><Brain className="w-5 h-5 text-white"/></div>
            <div><p className="text-white font-bold text-sm">StudyAI</p><p className="text-slate-500 text-xs">Smart Planner</p></div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(item=>{
            const Icon=item.icon; const active=view===item.id
            return (
              <button key={item.id} onClick={()=>{setView(item.id);setIsOpen(false)}} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group ${active?'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25':'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                <Icon className={`w-4.5 h-4.5 flex-shrink-0`}/>
                <span className="text-sm font-medium">{item.label}</span>
                {active&&<ChevronRight className="w-3.5 h-3.5 ml-auto"/>}
              </button>
            )
          })}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-3 px-1">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-bold">{user?.name?.charAt(0)?.toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0"><p className="text-white text-xs font-medium truncate">{user?.name}</p><p className="text-slate-500 text-xs truncate">{user?.email}</p></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={toggleTheme} className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 text-xs transition-all">
              {isDark?<Sun className="w-3.5 h-3.5"/>:<Moon className="w-3.5 h-3.5"/>}<span>{isDark?'Light':'Dark'}</span>
            </button>
            <button onClick={onLogout} className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-red-400 hover:bg-red-500/10 text-xs transition-all">
              <LogOut className="w-3.5 h-3.5"/><span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

// ============================================================
// DASHBOARD VIEW
// ============================================================
function DashboardView({ user, token, timetable, setView, call }) {
  const [goal, setGoal] = useState(null)
  const [streaks, setStreaks] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [gr, sr] = await Promise.all([
          call('/goals'),
          call('/streaks')
        ])
        if (gr?.ok) setGoal(await gr.json())
        if (sr?.ok) setStreaks(await sr.json())
      } finally { setLoading(false) }
    }
    load()
  }, [call])

  const progress = goal?.dailyGoalHours ? Math.min(100, Math.round((goal.completedMinutes/(goal.dailyGoalHours*60))*100)) : 0

  return (
    <div className="p-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Good {new Date().getHours()<12?'morning':new Date().getHours()<17?'afternoon':'evening'}, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl p-5 text-white shadow-lg shadow-indigo-500/25">
          <Clock className="w-6 h-6 text-indigo-200 mb-3"/>
          <p className="text-3xl font-bold">{formatMinutes(goal?.completedMinutes||0)}</p>
          <p className="text-indigo-200 text-sm mt-1">Studied Today</p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl p-5 text-white shadow-lg shadow-orange-500/25">
          <Flame className="w-6 h-6 text-orange-200 mb-3"/>
          <p className="text-3xl font-bold">{streaks?.streak||0}</p>
          <p className="text-orange-200 text-sm mt-1">Day Streak 🔥</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-5 text-white shadow-lg shadow-emerald-500/25">
          <BookOpen className="w-6 h-6 text-emerald-200 mb-3"/>
          <p className="text-3xl font-bold">{timetable?.subjects?.length||0}</p>
          <p className="text-emerald-200 text-sm mt-1">Subjects</p>
        </div>
        <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl p-5 text-white shadow-lg shadow-amber-500/25">
          <TrendingUp className="w-6 h-6 text-amber-200 mb-3"/>
          <p className="text-3xl font-bold">{progress}%</p>
          <p className="text-amber-200 text-sm mt-1">Goal Progress</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900 dark:text-white">Today's Schedule</h2>
            {!timetable&&<button onClick={()=>setView('timetable')} className="text-indigo-600 text-xs flex items-center gap-1"><Plus className="w-3 h-3"/>Generate</button>}
          </div>
          {timetable?.schedule?.length ? (
            <div className="space-y-2">
              {timetable.schedule.map((slot,i)=>(
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                  <div className="w-1 h-10 rounded-full flex-shrink-0" style={{backgroundColor:getSubjectColor(i)}}/>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 dark:text-white text-sm truncate">{slot.subject}</p>
                    <p className="text-slate-400 text-xs">{slot.startTime} – {slot.endTime}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${slot.type==='weak'?'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400':slot.type==='strong'?'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400':'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                    {formatMinutes(slot.duration)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Clock className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2"/>
              <p className="text-slate-500 text-sm">No schedule yet</p>
              <button onClick={()=>setView('timetable')} className="mt-2 text-indigo-600 text-sm font-medium">Generate timetable →</button>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Goal Progress */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-900 dark:text-white">Today's Goal</h2>
              <button onClick={()=>setView('goals')} className="text-indigo-600 text-xs">Manage →</button>
            </div>
            {goal?.dailyGoalHours ? (
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-slate-600 dark:text-slate-400">{formatMinutes(goal.completedMinutes)} / {goal.dailyGoalHours}h</span>
                  <span className="text-sm font-bold text-indigo-600">{progress}%</span>
                </div>
                <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-700" style={{width:`${progress}%`}}/>
                </div>
                {progress>=100&&<p className="text-emerald-600 text-xs font-medium text-center">🎉 Goal Achieved!</p>}
              </div>
            ) : (
              <div className="text-center py-4">
                <Target className="w-8 h-8 text-slate-300 mx-auto mb-2"/>
                <button onClick={()=>setView('goals')} className="text-indigo-600 text-sm">Set a goal →</button>
              </div>
            )}
          </div>

          {/* Achievements */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-slate-900 dark:text-white">Achievements</h2>
              <span className="text-xs text-slate-500">{streaks?.achievements?.length||0} earned</span>
            </div>
            {streaks?.achievements?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {streaks.achievements.slice(0,6).map(a=>(
                  <div key={a.id} title={a.desc} className="w-10 h-10 bg-amber-50 dark:bg-amber-900/20 rounded-xl flex items-center justify-center text-xl cursor-help border border-amber-100 dark:border-amber-800 hover:scale-110 transition-transform">
                    {a.icon}
                  </div>
                ))}
                {streaks.achievements.length > 6 && (
                  <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center text-xs text-slate-500 font-medium">
                    +{streaks.achievements.length-6}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-3">
                <Trophy className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-1"/>
                <p className="text-slate-500 text-xs">Log sessions to earn achievements</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// TIMETABLE VIEW
// ============================================================
function TimetableView({ token, timetable, setTimetable, call }) {
  const [step, setStep] = useState(timetable ? 'view' : 'subjects')
  const [subjects, setSubjects] = useState([])
  const [subjectInput, setSubjectInput] = useState('')
  const [categories, setCategories] = useState({})
  const [settings, setSettings] = useState({ hoursPerDay: 5, startTime: '05:00' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (timetable) {
      setSubjects(timetable.subjects||[])
      const cats = {}; (timetable.subjects||[]).forEach(s=>{ cats[s]=timetable.weakSubjects?.includes(s)?'weak':timetable.strongSubjects?.includes(s)?'strong':'neutral' })
      setCategories(cats)
      setSettings({ hoursPerDay: timetable.hoursPerDay||5, startTime: timetable.startTime||'05:00' })
    }
  }, [timetable])

  const addSubject = () => {
    const t = subjectInput.trim(); if (!t) return
    if (subjects.includes(t)) { toast.error('Already added'); return }
    setSubjects(p=>[...p,t]); setCategories(p=>({...p,[t]:'neutral'})); setSubjectInput('')
  }
  const removeSubject = s => { setSubjects(p=>p.filter(x=>x!==s)); setCategories(p=>{const n={...p};delete n[s];return n}) }

  const handleGenerate = async () => {
    if (!subjects.length) { toast.error('Add at least one subject'); return }
    setLoading(true)
    try {
      const r = await call('/timetable/generate', { method:'POST', body: JSON.stringify({ subjects, strongSubjects: subjects.filter(s=>categories[s]==='strong'), weakSubjects: subjects.filter(s=>categories[s]==='weak'), hoursPerDay: settings.hoursPerDay, startTime: settings.startTime }) })
      if (!r) return
      const data = await r.json()
      if (data.error) { toast.error(data.error); return }
      setTimetable(data); setStep('view'); toast.success('Timetable generated!')
    } catch { toast.error('Failed to generate') } finally { setLoading(false) }
  }

  const handleDelete = async () => {
    if (!confirm('Delete timetable?')) return
    await call('/timetable', { method:'DELETE' })
    setTimetable(null); setStep('subjects'); setSubjects([]); setCategories({}); toast.success('Deleted')
  }

  const CATS = [
    {v:'weak',l:'Weak',c:'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800'},
    {v:'strong',l:'Strong',c:'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800'},
    {v:'neutral',l:'Neutral',c:'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800'},
  ]

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900 dark:text-white">Study Timetable</h1><p className="text-slate-500 text-sm mt-0.5">60% weak subjects · 40% strong/neutral</p></div>
        {timetable&&(
          <div className="flex gap-2">
            <button onClick={()=>setStep(step==='view'?'subjects':'view')} className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl text-sm"><RefreshCw className="w-4 h-4"/>Regenerate</button>
            <button onClick={handleDelete} className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl text-sm"><Trash2 className="w-4 h-4"/>Delete</button>
          </div>
        )}
      </div>

      {step !== 'view' ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center p-5 border-b border-slate-100 dark:border-slate-700 gap-2">
            {[{n:1,l:'Subjects'},{n:2,l:'Categorize'},{n:3,l:'Settings'}].map(({n,l},i)=>(
              <div key={n} className="flex items-center">
                <div className={`flex items-center gap-2 ${(step==='subjects'&&n===1)||(step==='categorize'&&n===2)||(step==='settings'&&n===3)?'text-indigo-600':'text-slate-400'}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${(step==='subjects'&&n===1)||(step==='categorize'&&n===2)||(step==='settings'&&n===3)?'bg-indigo-600 text-white':'bg-slate-100 dark:bg-slate-700 text-slate-400'}`}>{n}</div>
                  <span className="text-sm font-medium hidden sm:block">{l}</span>
                </div>
                {i<2&&<ChevronRight className="w-4 h-4 text-slate-300 mx-2"/>}
              </div>
            ))}
          </div>
          <div className="p-6">
            {step==='subjects'&&(
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input value={subjectInput} onChange={e=>setSubjectInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addSubject()} placeholder="Add subject (e.g. Mathematics)" className="flex-1 border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
                  <button onClick={addSubject} className="bg-indigo-600 text-white px-4 rounded-xl hover:bg-indigo-700"><Plus className="w-4 h-4"/></button>
                </div>
                {subjects.length>0&&(<div className="flex flex-wrap gap-2">{subjects.map((s,i)=>(<div key={s} className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium text-white" style={{backgroundColor:getSubjectColor(i)}}>{s}<button onClick={()=>removeSubject(s)}><X className="w-3.5 h-3.5"/></button></div>))}</div>)}
                {subjects.length===0&&(<div className="text-center py-8 text-slate-400"><BookOpen className="w-10 h-10 mx-auto mb-2 opacity-50"/><p className="text-sm">Add subjects to get started</p></div>)}
                <button onClick={()=>subjects.length>=1?setStep('categorize'):toast.error('Add at least one subject')} className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 flex items-center gap-2">Next: Categorize<ChevronRight className="w-4 h-4"/></button>
              </div>
            )}
            {step==='categorize'&&(
              <div className="space-y-4">
                <p className="text-sm text-slate-500">Mark each subject. Weak subjects get 60% of your study time.</p>
                <div className="space-y-2.5">{subjects.map((s,i)=>(<div key={s} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{backgroundColor:getSubjectColor(i)}}/>
                  <span className="flex-1 text-sm font-medium text-slate-900 dark:text-white">{s}</span>
                  <div className="flex gap-2">{CATS.map(o=>(<button key={o.v} onClick={()=>setCategories(p=>({...p,[s]:o.v}))} className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${categories[s]===o.v?o.c:'bg-transparent border-slate-200 dark:border-slate-600 text-slate-400'}`}>{o.l}</button>))}</div>
                </div>))}</div>
                <div className="flex gap-3">
                  <button onClick={()=>setStep('subjects')} className="px-4 py-2 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 rounded-xl text-sm">Back</button>
                  <button onClick={()=>setStep('settings')} className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm font-medium flex items-center gap-2">Next: Settings<ChevronRight className="w-4 h-4"/></button>
                </div>
              </div>
            )}
            {step==='settings'&&(
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Study Hours/Day</label>
                  <input type="number" min="1" max="16" value={settings.hoursPerDay} onChange={e=>setSettings(p=>({...p,hoursPerDay:Number(e.target.value)}))} className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
                  <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Start Time</label>
                  <input type="time" value={settings.startTime} onChange={e=>setSettings(p=>({...p,startTime:e.target.value}))} className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
                </div>
                <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4 text-sm">
                  <p className="font-medium text-indigo-700 dark:text-indigo-400 mb-1">📊 Time Allocation</p>
                  <p className="text-slate-600 dark:text-slate-400">Weak subjects: <strong className="text-red-600">{Math.round(settings.hoursPerDay*60*0.6)} min</strong> · Strong/Neutral: <strong className="text-green-600">{Math.round(settings.hoursPerDay*60*0.4)} min</strong></p>
                </div>
                <div className="flex gap-3">
                  <button onClick={()=>setStep('categorize')} className="px-4 py-2 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 rounded-xl text-sm">Back</button>
                  <button onClick={handleGenerate} disabled={loading} className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-8 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50">
                    {loading?<Loader2 className="w-4 h-4 animate-spin"/>:<Zap className="w-4 h-4"/>}{loading?'Generating...':'Generate Timetable'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-900/20 dark:to-violet-900/20 rounded-2xl p-4 border border-indigo-100 dark:border-indigo-800">
            <div className="flex flex-wrap gap-4 items-center justify-between">
              <p className="text-slate-900 dark:text-white font-semibold">{timetable?.subjects?.length} subjects · {timetable?.hoursPerDay}h/day · Starts {timetable?.startTime}</p>
              <div className="flex gap-3 text-xs">
                <span className="flex items-center gap-1 text-red-600"><div className="w-2 h-2 rounded-full bg-red-500"/>Weak (60%)</span>
                <span className="flex items-center gap-1 text-green-600"><div className="w-2 h-2 rounded-full bg-green-500"/>Strong (40%)</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {timetable?.schedule?.map((slot,i)=>(
              <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="h-1.5" style={{background:`linear-gradient(to right, ${getSubjectColor(i)}, ${getSubjectColor(i+2)})`}}/>
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div><h3 className="font-semibold text-slate-900 dark:text-white">{slot.subject}</h3><p className="text-slate-400 text-xs mt-0.5 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5"/>{slot.startTime} – {slot.endTime}</p></div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${slot.type==='weak'?'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400':slot.type==='strong'?'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400':'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                      {slot.type==='weak'?'🔥 Focus':slot.type==='strong'?'✅ Strong':'📘 Regular'}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex-1 bg-slate-100 dark:bg-slate-700 rounded-full h-1.5"><div className="h-full rounded-full" style={{width:`${Math.min(100,(slot.duration/(timetable.hoursPerDay*60))*150)}%`,backgroundColor:getSubjectColor(i)}}/></div>
                    <span className="text-xs text-slate-400">{formatMinutes(slot.duration)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ============================================================
// ANALYTICS VIEW
// ============================================================
function AnalyticsView({ token, timetable, call }) {
  const [logs, setLogs] = useState([])
  const [weeklyData, setWeeklyData] = useState(null)
  const [period, setPeriod] = useState('weekly')
  const [tab, setTab] = useState('charts')
  const [loading, setLoading] = useState(true)
  const [showLogForm, setShowLogForm] = useState(false)
  const [logForm, setLogForm] = useState({ subject: '', duration: 30 })

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [lr, wr] = await Promise.all([call(`/study-logs?period=${period}`), call('/weekly-summary')])
      if (lr?.ok) setLogs(await lr.json())
      if (wr?.ok) setWeeklyData(await wr.json())
    } finally { setLoading(false) }
  }, [call, period])

  useEffect(() => { loadData() }, [loadData])

  const handleLogSession = async (e) => {
    e.preventDefault()
    if (!logForm.subject) { toast.error('Enter subject'); return }
    const r = await call('/study-logs', { method:'POST', body: JSON.stringify(logForm) })
    if (!r) return
    const data = await r.json()
    if (data.error) { toast.error(data.error); return }
    toast.success('Session logged!'); setShowLogForm(false); setLogForm({ subject:'', duration:30 }); loadData()
  }

  const subjectData = logs.reduce((acc, l) => {
    const e = acc.find(a=>a.subject===l.subject)
    if (e) e.minutes+=l.duration; else acc.push({ subject:l.subject, minutes:l.duration, hours:parseFloat((l.duration/60).toFixed(1)) })
    return acc
  }, []).sort((a,b)=>b.minutes-a.minutes)

  const weakTotal = logs.filter(l=>timetable?.weakSubjects?.includes(l.subject)).reduce((s,l)=>s+l.duration,0)
  const strongTotal = logs.reduce((s,l)=>s+l.duration,0) - weakTotal
  const pieData = [{name:'Weak Subjects',value:weakTotal,color:'#ef4444'},{name:'Strong/Neutral',value:strongTotal,color:'#6366f1'}].filter(d=>d.value>0)
  const totalMinutes = logs.reduce((s,l)=>s+l.duration,0)

  return (
    <div className="p-6 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900 dark:text-white">Study Analytics</h1><p className="text-slate-500 text-sm mt-0.5">Track your learning performance</p></div>
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
            {[{v:'charts',l:'Charts'},{v:'weekly',l:'Weekly'}].map(t=>(
              <button key={t.v} onClick={()=>setTab(t.v)} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${tab===t.v?'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm':'text-slate-500'}`}>{t.l}</button>
            ))}
          </div>
          <button onClick={()=>setShowLogForm(!showLogForm)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-indigo-700">
            <Plus className="w-4 h-4"/>Log Session
          </button>
        </div>
      </div>

      {showLogForm&&(
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 mb-6 shadow-sm">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Log Study Session</h3>
          <form onSubmit={handleLogSession} className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-40">
              <label className="block text-xs text-slate-500 mb-1">Subject</label>
              <input value={logForm.subject} onChange={e=>setLogForm(p=>({...p,subject:e.target.value}))} placeholder="Subject name" list="subj-list" className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
              <datalist id="subj-list">{timetable?.subjects?.map(s=><option key={s} value={s}/>)}</datalist>
            </div>
            <div className="w-32">
              <label className="block text-xs text-slate-500 mb-1">Duration (min)</label>
              <input type="number" min="5" max="480" value={logForm.duration} onChange={e=>setLogForm(p=>({...p,duration:Number(e.target.value)}))} className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
            </div>
            <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm"><Check className="w-4 h-4"/></button>
            <button type="button" onClick={()=>setShowLogForm(false)} className="px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm text-slate-500"><X className="w-4 h-4"/></button>
          </form>
        </div>
      )}

      {/* Period selector (for charts tab) */}
      {tab==='charts'&&(
        <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1 w-fit mb-6">
          {[{v:'daily',l:'Today'},{v:'weekly',l:'7 Days'},{v:'all',l:'All Time'}].map(o=>(
            <button key={o.v} onClick={()=>setPeriod(o.v)} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${period===o.v?'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm':'text-slate-500'}`}>{o.l}</button>
          ))}
        </div>
      )}

      {loading?(
        <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-500"/></div>
      ) : tab==='charts' ? (
        logs.length===0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-16 text-center">
            <BarChart2 className="w-12 h-12 text-slate-300 mx-auto mb-3"/>
            <p className="text-slate-500">No sessions logged yet</p>
            <button onClick={()=>setShowLogForm(true)} className="mt-3 text-indigo-600 text-sm">Log your first session →</button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[{l:'Total Time',v:formatMinutes(totalMinutes),c:'text-indigo-600',bg:'bg-indigo-50 dark:bg-indigo-900/20'},
                {l:'Sessions',v:logs.length,c:'text-violet-600',bg:'bg-violet-50 dark:bg-violet-900/20'},
                {l:'Top Subject',v:subjectData[0]?.subject||'—',c:'text-amber-600',bg:'bg-amber-50 dark:bg-amber-900/20'},
                {l:'Subjects',v:subjectData.length,c:'text-emerald-600',bg:'bg-emerald-50 dark:bg-emerald-900/20'},
              ].map(s=>(<div key={s.l} className={`${s.bg} rounded-2xl p-4`}><p className={`text-lg font-bold ${s.c}`}>{s.v}</p><p className="text-xs text-slate-500 mt-0.5">{s.l}</p></div>))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              <div className="lg:col-span-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Time per Subject</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={subjectData} margin={{top:5,right:10,left:-10,bottom:5}}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/>
                    <XAxis dataKey="subject" tick={{fontSize:11,fill:'#94a3b8'}}/>
                    <YAxis tickFormatter={v=>`${v}h`} tick={{fontSize:11,fill:'#94a3b8'}}/>
                    <Tooltip formatter={v=>[`${v}h`,'Hours']} contentStyle={{background:'#1e293b',border:'none',borderRadius:'12px',color:'#f1f5f9'}}/>
                    <Bar dataKey="hours" radius={[6,6,0,0]}>{subjectData.map((_,i)=><Cell key={i} fill={getSubjectColor(i)}/>)}</Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Distribution</h3>
                {pieData.length>0?(<>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart><Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={75} innerRadius={35}>{pieData.map((d,i)=><Cell key={i} fill={d.color}/>)}</Pie><Tooltip formatter={v=>formatMinutes(v)} contentStyle={{background:'#1e293b',border:'none',borderRadius:'12px',color:'#f1f5f9'}}/></PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2 mt-2">{pieData.map(d=>(<div key={d.name} className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{backgroundColor:d.color}}/><span className="text-xs text-slate-600 dark:text-slate-400">{d.name}</span></div><span className="text-xs font-medium text-slate-900 dark:text-white">{formatMinutes(d.value)}</span></div>))}</div>
                </>):(<p className="text-slate-400 text-sm text-center py-8">No data yet</p>)}
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700"><h3 className="font-semibold text-slate-900 dark:text-white">Recent Sessions</h3></div>
              <div className="divide-y divide-slate-100 dark:divide-slate-700">
                {logs.slice(0,8).map((l,i)=>(
                  <div key={l.id} className="flex items-center gap-4 px-6 py-3">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{backgroundColor:getSubjectColor(subjectData.findIndex(s=>s.subject===l.subject))}}/>
                    <p className="flex-1 text-sm font-medium text-slate-900 dark:text-white">{l.subject}</p>
                    <span className="text-xs text-slate-400">{new Date(l.date).toLocaleDateString()}</span>
                    <span className="text-xs font-medium text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 dark:text-indigo-400 px-2.5 py-1 rounded-full">{formatMinutes(l.duration)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      ) : (
        // Weekly Summary Tab
        weeklyData ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[{l:'Total This Week',v:formatMinutes(weeklyData.totalMinutes),c:'text-indigo-600',bg:'bg-indigo-50 dark:bg-indigo-900/20'},
                {l:'Daily Average',v:formatMinutes(weeklyData.avgMinutes),c:'text-violet-600',bg:'bg-violet-50 dark:bg-violet-900/20'},
                {l:'Active Days',v:`${weeklyData.activeDays}/7`,c:'text-emerald-600',bg:'bg-emerald-50 dark:bg-emerald-900/20'},
                {l:'Total Sessions',v:weeklyData.totalSessions,c:'text-amber-600',bg:'bg-amber-50 dark:bg-amber-900/20'},
              ].map(s=>(<div key={s.l} className={`${s.bg} rounded-2xl p-4`}><p className={`text-xl font-bold ${s.c}`}>{s.v}</p><p className="text-xs text-slate-500 mt-0.5">{s.l}</p></div>))}
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Daily Study Time This Week</h3>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={weeklyData.days} margin={{top:5,right:10,left:-10,bottom:5}}>
                  <defs><linearGradient id="grad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/><stop offset="95%" stopColor="#6366f1" stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/>
                  <XAxis dataKey="label" tick={{fontSize:11,fill:'#94a3b8'}}/>
                  <YAxis tickFormatter={v=>`${Math.round(v/60)}h`} tick={{fontSize:11,fill:'#94a3b8'}}/>
                  <Tooltip formatter={v=>[formatMinutes(v),'Time']} contentStyle={{background:'#1e293b',border:'none',borderRadius:'12px',color:'#f1f5f9'}}/>
                  <Area type="monotone" dataKey="minutes" stroke="#6366f1" strokeWidth={2} fill="url(#grad)"/>
                </AreaChart>
              </ResponsiveContainer>
            </div>
            {weeklyData.subjectData?.length>0&&(
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Top Subjects This Week</h3>
                <div className="space-y-3">
                  {weeklyData.subjectData.map((s,i)=>(
                    <div key={s.subject} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{backgroundColor:getSubjectColor(i)}}>{i+1}</div>
                      <span className="flex-1 text-sm text-slate-700 dark:text-slate-300">{s.subject}</span>
                      <div className="w-32 bg-slate-100 dark:bg-slate-700 rounded-full h-2"><div className="h-full rounded-full" style={{width:`${Math.min(100,(s.minutes/weeklyData.totalMinutes)*100)}%`,backgroundColor:getSubjectColor(i)}}/></div>
                      <span className="text-xs text-slate-500 w-16 text-right">{formatMinutes(s.minutes)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (<div className="text-center py-20"><p className="text-slate-400">No weekly data available yet</p></div>)
      )}
    </div>
  )
}

// ============================================================
// GOALS VIEW
// ============================================================
function GoalsView({ call }) {
  const [goal, setGoal] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [showSetGoal, setShowSetGoal] = useState(false)
  const [showLogTime, setShowLogTime] = useState(false)
  const [goalInput, setGoalInput] = useState('')
  const [logForm, setLogForm] = useState({ subject: '', duration: 30 })

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [gr, hr] = await Promise.all([call('/goals'), call('/goals/history')])
      if (gr?.ok) setGoal(await gr.json())
      if (hr?.ok) setHistory(await hr.json())
    } finally { setLoading(false) }
  }, [call])

  useEffect(() => { loadData() }, [loadData])

  const handleSetGoal = async e => {
    e.preventDefault()
    if (!goalInput||Number(goalInput)<=0) { toast.error('Enter valid goal'); return }
    const r = await call('/goals', { method:'POST', body: JSON.stringify({ dailyGoalHours: Number(goalInput) }) })
    if (!r) return; const d = await r.json()
    if (d.error) { toast.error(d.error); return }
    toast.success('Goal updated!'); setShowSetGoal(false); setGoalInput(''); loadData()
  }

  const handleLogTime = async e => {
    e.preventDefault()
    if (!logForm.subject) { toast.error('Enter subject'); return }
    const r = await call('/study-logs', { method:'POST', body: JSON.stringify(logForm) })
    if (!r) return; const d = await r.json()
    if (d.error) { toast.error(d.error); return }
    toast.success('Time logged!'); setShowLogTime(false); setLogForm({ subject:'', duration:30 }); loadData()
  }

  const progress = goal?.dailyGoalHours ? Math.min(100, Math.round((goal.completedMinutes/(goal.dailyGoalHours*60))*100)) : 0
  const remaining = goal?.dailyGoalHours ? Math.max(0, goal.dailyGoalHours*60-(goal.completedMinutes||0)) : 0

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900 dark:text-white">Goal Tracking</h1><p className="text-slate-500 text-sm mt-0.5">Monitor your daily study progress</p></div>
        <div className="flex gap-2">
          <button onClick={()=>setShowLogTime(!showLogTime)} className="flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 rounded-xl text-sm"><Plus className="w-4 h-4"/>Log Time</button>
          <button onClick={()=>setShowSetGoal(!showSetGoal)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm"><Target className="w-4 h-4"/>Set Goal</button>
        </div>
      </div>
      {showSetGoal&&(
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 mb-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Set Daily Study Goal</h3>
          <form onSubmit={handleSetGoal} className="flex gap-3 items-center">
            <input type="number" min="0.5" max="16" step="0.5" value={goalInput} onChange={e=>setGoalInput(e.target.value)} placeholder="Hours per day (e.g. 5)" className="flex-1 border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
            <span className="text-slate-500 text-sm">hrs/day</span>
            <button type="submit" className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium">Save</button>
            <button type="button" onClick={()=>setShowSetGoal(false)} className="px-3 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-500"><X className="w-4 h-4"/></button>
          </form>
        </div>
      )}
      {showLogTime&&(
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 mb-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Log Study Time</h3>
          <form onSubmit={handleLogTime} className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-40"><label className="block text-xs text-slate-500 mb-1">Subject</label><input value={logForm.subject} onChange={e=>setLogForm(p=>({...p,subject:e.target.value}))} placeholder="Subject" className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
            <div className="w-32"><label className="block text-xs text-slate-500 mb-1">Minutes</label><input type="number" min="5" max="480" value={logForm.duration} onChange={e=>setLogForm(p=>({...p,duration:Number(e.target.value)}))} className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
            <button type="submit" className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm"><Check className="w-4 h-4"/></button>
            <button type="button" onClick={()=>setShowLogTime(false)} className="px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm text-slate-500"><X className="w-4 h-4"/></button>
          </form>
        </div>
      )}
      {loading?(<div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-500"/></div>):(
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-slate-900 dark:text-white">Today's Progress</h2>
              {progress>=100&&<span className="flex items-center gap-1.5 text-emerald-600 text-sm font-medium bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1 rounded-full"><CheckCircle className="w-4 h-4"/>Goal Achieved!</span>}
            </div>
            {goal?.dailyGoalHours?(
              <div className="space-y-5">
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4 text-center"><p className="text-2xl font-bold text-indigo-600">{formatMinutes(goal.completedMinutes)}</p><p className="text-slate-500 text-xs mt-1">Completed</p></div>
                  <div className="bg-violet-50 dark:bg-violet-900/20 rounded-xl p-4 text-center"><p className="text-2xl font-bold text-violet-600">{goal.dailyGoalHours}h</p><p className="text-slate-500 text-xs mt-1">Target</p></div>
                  <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 text-center"><p className="text-2xl font-bold text-amber-600">{formatMinutes(remaining)}</p><p className="text-slate-500 text-xs mt-1">Remaining</p></div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2"><span className="text-slate-500">Progress</span><span className="font-bold text-indigo-600">{progress}%</span></div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-700" style={{width:`${progress}%`}}/>
                  </div>
                </div>
              </div>
            ):(
              <div className="text-center py-8"><Target className="w-12 h-12 text-slate-300 mx-auto mb-3"/><p className="text-slate-500">No goal set</p><button onClick={()=>setShowSetGoal(true)} className="mt-3 text-indigo-600 text-sm font-medium">Set a daily goal →</button></div>
            )}
          </div>
          {history.length>0&&(
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700"><h3 className="font-semibold text-slate-900 dark:text-white">Last 7 Days</h3></div>
              <div className="divide-y divide-slate-100 dark:divide-slate-700">
                {history.map((d,i)=>{
                  const p = d.dailyGoalHours?Math.min(100,Math.round((d.completedMinutes/(d.dailyGoalHours*60))*100)):0
                  return (<div key={i} className="flex items-center gap-4 px-6 py-3">
                    <p className="text-xs font-medium text-slate-900 dark:text-white w-24 flex-shrink-0">{new Date(d.date).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}</p>
                    <div className="flex-1"><div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden"><div className={`h-full rounded-full ${p>=100?'bg-emerald-500':'bg-indigo-500'}`} style={{width:`${p}%`}}/></div></div>
                    <span className="text-xs text-slate-500 w-20 text-right">{formatMinutes(d.completedMinutes)} / {d.dailyGoalHours}h</span>
                    {p>=100&&<CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0"/>}
                  </div>)
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ============================================================
// POMODORO TIMER
// ============================================================
function PomodoroView({ timetable, call }) {
  const PHASES = [
    { key:'work', label:'Focus Time', minutes:25, color:'#6366f1', bg:'from-indigo-500 to-violet-500' },
    { key:'short', label:'Short Break', minutes:5, color:'#10b981', bg:'from-emerald-500 to-teal-500' },
    { key:'long', label:'Long Break', minutes:15, color:'#3b82f6', bg:'from-blue-500 to-cyan-500' },
  ]
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [timeLeft, setTimeLeft] = useState(PHASES[0].minutes*60)
  const [isRunning, setIsRunning] = useState(false)
  const [pomCount, setPomCount] = useState(0)
  const [completedToday, setCompletedToday] = useState(0)
  const [subject, setSubject] = useState(timetable?.subjects?.[0]||'')
  const intervalRef = useRef(null)
  const phase = PHASES[phaseIdx]
  const totalSecs = phase.minutes*60
  const progress = ((totalSecs-timeLeft)/totalSecs)*100
  const radius = 90, circ = 2*Math.PI*radius
  const dashOffset = circ-(progress/100)*circ
  const mins = Math.floor(timeLeft/60)
  const secs = timeLeft%60

  const playBeep = () => {
    try {
      const ctx = new (window.AudioContext||window.webkitAudioContext)()
      ;[0,0.2,0.4].forEach(t=>{
        const o = ctx.createOscillator(); const g = ctx.createGain()
        o.connect(g); g.connect(ctx.destination)
        o.frequency.value = 660; o.type='sine'
        g.gain.setValueAtTime(0.3, ctx.currentTime+t)
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime+t+0.15)
        o.start(ctx.currentTime+t); o.stop(ctx.currentTime+t+0.15)
      })
    } catch {}
  }

  const nextPhase = useCallback((currentIdx, currentCount) => {
    const newCount = currentIdx===0 ? currentCount+1 : currentCount
    let next = 1 // short break
    if (currentIdx===0 && newCount%4===0) next = 2 // long break
    if (currentIdx!==0) next = 0 // back to work
    setPhaseIdx(next)
    setTimeLeft(PHASES[next].minutes*60)
    setIsRunning(false)
    if (currentIdx===0) {
      setCompletedToday(p=>p+1)
      setPomCount(newCount)
      if (subject && call) {
        call('/study-logs', { method:'POST', body: JSON.stringify({ subject: subject||'Focus Session', duration: PHASES[0].minutes }) })
          .then(()=>toast.success(`🍅 Pomodoro complete! Session logged for ${subject}`))
          .catch(()=>{})
      } else { toast.success('🍅 Pomodoro complete! Take a break!') }
    } else { toast.success('☀️ Break over! Time to focus.') }
    if (typeof Notification!=='undefined' && Notification.permission==='granted') {
      new Notification(currentIdx===0?'Pomodoro Complete! 🍅':'Break Over! ⚡', { body: currentIdx===0?'Great work! Take a break.':'Back to focus mode.' })
    }
    playBeep()
  }, [subject, call])

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev<=1) { clearInterval(intervalRef.current); nextPhase(phaseIdx, pomCount); return 0 }
          return prev-1
        })
      }, 1000)
    } else clearInterval(intervalRef.current)
    return ()=>clearInterval(intervalRef.current)
  }, [isRunning, phaseIdx, pomCount, nextPhase])

  const reset = () => { setIsRunning(false); setTimeLeft(phase.minutes*60) }
  const skip = () => { setIsRunning(false); nextPhase(phaseIdx, pomCount) }

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Pomodoro Timer</h1>
        <p className="text-slate-500 text-sm mt-0.5">Focus sessions with automatic study logging</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timer */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 shadow-sm">
            {/* Phase selector */}
            <div className="flex justify-center gap-2 mb-8">
              {PHASES.map((p,i)=>(
                <button key={p.key} onClick={()=>{if(!isRunning){setPhaseIdx(i);setTimeLeft(p.minutes*60)}}} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  phaseIdx===i?`bg-gradient-to-r ${p.bg} text-white shadow-lg`:'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}>{p.label}</button>
              ))}
            </div>

            {/* Circular Timer */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <svg width="220" height="220" viewBox="0 0 220 220" className="-rotate-90">
                  <circle cx="110" cy="110" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="8" className="dark:stroke-slate-700"/>
                  <circle cx="110" cy="110" r={radius} fill="none" stroke={phase.color} strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={circ} strokeDashoffset={dashOffset} className="transition-all duration-1000"/>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-5xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                    {String(mins).padStart(2,'0')}:{String(secs).padStart(2,'0')}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">{phase.label}</p>
                  {isRunning&&<div className="w-2 h-2 rounded-full mt-2 animate-pulse" style={{backgroundColor:phase.color}}/>}
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4">
              <button onClick={reset} className="w-12 h-12 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
                <RotateCcw className="w-5 h-5"/>
              </button>
              <button onClick={()=>setIsRunning(r=>!r)} className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-lg transition-all hover:scale-105 bg-gradient-to-br ${phase.bg}`}>
                {isRunning?<Pause className="w-6 h-6"/>:<Play className="w-6 h-6 ml-1"/>}
              </button>
              <button onClick={skip} className="w-12 h-12 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
                <ChevronRight className="w-5 h-5"/>
              </button>
            </div>

            {/* Subject selector */}
            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-700">
              <label className="block text-sm text-slate-500 mb-2">Log session to subject:</label>
              <select value={subject} onChange={e=>setSubject(e.target.value)} className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="">Select subject (optional)</option>
                {timetable?.subjects?.map(s=><option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Today's Stats</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-sm">Pomodoros Done</span>
                <span className="font-bold text-indigo-600 text-lg">{completedToday} 🍅</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-sm">Focus Time</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatMinutes(completedToday*PHASES[0].minutes)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-sm">Total Pomodoros</span>
                <span className="font-bold text-slate-900 dark:text-white">{pomCount}</span>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Pomodoro Technique</h3>
            <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
              {[['🍅','25 min focus session'],['☕','5 min short break'],['🌙','15 min long break (every 4)'],['📝','Sessions auto-logged'],['🔔','Notifications when done']].map(([icon,text])=>(
                <div key={text} className="flex items-center gap-2"><span>{icon}</span><span>{text}</span></div>
              ))}
            </div>
          </div>
          {/* Pomodoro progress */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Cycle Progress</h3>
            <div className="flex gap-2 flex-wrap">
              {[1,2,3,4].map(n=>(
                <div key={n} className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                  pomCount%4>=n?'bg-indigo-600 text-white':'bg-slate-100 dark:bg-slate-700 text-slate-400'
                }`}>{n}</div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-2">{4-(pomCount%4)} more until long break</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// NOTES VIEW
// ============================================================
function NotesView({ timetable, call }) {
  const [notes, setNotes] = useState([])
  const [selSubject, setSelSubject] = useState('all')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editNote, setEditNote] = useState(null)
  const [form, setForm] = useState({ subject: '', title: '', content: '' })
  const [saving, setSaving] = useState(false)

  const loadNotes = useCallback(async () => {
    setLoading(true)
    try {
      const r = await call(`/notes${selSubject!=='all'?`?subject=${encodeURIComponent(selSubject)}`:''}`)
      if (r?.ok) setNotes(await r.json())
    } finally { setLoading(false) }
  }, [call, selSubject])

  useEffect(() => { loadNotes() }, [loadNotes])

  const handleSave = async e => {
    e.preventDefault(); setSaving(true)
    try {
      if (editNote) {
        const r = await call(`/notes/${editNote.id}`, { method:'PUT', body: JSON.stringify({ title:form.title, content:form.content }) })
        if (!r) return; const d = await r.json()
        if (d.error) { toast.error(d.error); return }
        toast.success('Note updated!')
      } else {
        if (!form.subject||!form.title) { toast.error('Subject and title required'); return }
        const r = await call('/notes', { method:'POST', body: JSON.stringify(form) })
        if (!r) return; const d = await r.json()
        if (d.error) { toast.error(d.error); return }
        toast.success('Note created!')
      }
      setShowForm(false); setEditNote(null); setForm({ subject:'', title:'', content:'' }); loadNotes()
    } finally { setSaving(false) }
  }

  const handleDelete = async id => {
    if (!confirm('Delete this note?')) return
    await call(`/notes/${id}`, { method:'DELETE' })
    toast.success('Note deleted'); loadNotes()
  }

  const handleEdit = note => { setEditNote(note); setForm({ subject:note.subject, title:note.title, content:note.content }); setShowForm(true) }

  const subjects = timetable?.subjects || [...new Set(notes.map(n=>n.subject))]
  const filtered = selSubject==='all' ? notes : notes.filter(n=>n.subject===selSubject)

  const subjectColors = {}
  subjects.forEach((s,i)=>{ subjectColors[s]=getSubjectColor(i) })

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900 dark:text-white">Subject Notes</h1><p className="text-slate-500 text-sm mt-0.5">Keep notes organized by subject</p></div>
        <button onClick={()=>{setEditNote(null);setForm({subject:subjects[0]||'',title:'',content:''});setShowForm(!showForm)}} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-indigo-700">
          <Plus className="w-4 h-4"/>New Note
        </button>
      </div>

      {showForm&&(
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 mb-6 shadow-sm">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">{editNote?'Edit Note':'New Note'}</h3>
          <form onSubmit={handleSave} className="space-y-4">
            {!editNote&&(
              <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Subject</label>
              <select value={form.subject} onChange={e=>setForm(p=>({...p,subject:e.target.value}))} className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="">Select subject</option>
                {subjects.map(s=><option key={s} value={s}>{s}</option>)}
                <option value="__custom__">Other (type below)</option>
              </select>
              {form.subject==='__custom__'&&<input className="mt-2 w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Enter subject name" onChange={e=>setForm(p=>({...p,subject:e.target.value}))}/>}
              </div>
            )}
            <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Title</label>
            <input required value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} placeholder="Note title" className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
            <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Content</label>
            <textarea value={form.content} onChange={e=>setForm(p=>({...p,content:e.target.value}))} placeholder="Write your notes here..." rows={5} className="w-full border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"/></div>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 flex items-center gap-2 disabled:opacity-50">
                {saving?<Loader2 className="w-4 h-4 animate-spin"/>:<Save className="w-4 h-4"/>}{saving?'Saving...':'Save Note'}
              </button>
              <button type="button" onClick={()=>{setShowForm(false);setEditNote(null);setForm({subject:'',title:'',content:''})}} className="px-4 py-2.5 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 rounded-xl text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Subject Filter */}
      <div className="flex gap-2 flex-wrap mb-6">
        <button onClick={()=>setSelSubject('all')} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${selSubject==='all'?'bg-indigo-600 text-white':'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-700'}`}>All</button>
        {subjects.map((s,i)=>(
          <button key={s} onClick={()=>setSelSubject(s)} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${selSubject===s?'text-white':' text-slate-500 hover:text-slate-700'}`} style={selSubject===s?{backgroundColor:getSubjectColor(i)}:{backgroundColor:'rgb(241 245 249)',color:'#64748b'}}>{s}</button>
        ))}
      </div>

      {loading?(
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-500"/></div>
      ) : filtered.length===0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-16 text-center">
          <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3"/>
          <p className="text-slate-500">No notes yet</p>
          <button onClick={()=>setShowForm(true)} className="mt-3 text-indigo-600 text-sm font-medium">Create your first note →</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(note=>(
            <div key={note.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className="h-1" style={{backgroundColor:subjectColors[note.subject]||getSubjectColor(0)}}/>
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full text-white" style={{backgroundColor:subjectColors[note.subject]||getSubjectColor(0)}}>{note.subject}</span>
                  <div className="flex gap-1">
                    <button onClick={()=>handleEdit(note)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"><Edit2 className="w-3.5 h-3.5"/></button>
                    <button onClick={()=>handleDelete(note.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"><Trash2 className="w-3.5 h-3.5"/></button>
                  </div>
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-1.5">{note.title}</h3>
                {note.content&&<p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed line-clamp-3">{note.content}</p>}
                <p className="text-slate-300 dark:text-slate-600 text-xs mt-3">{new Date(note.updatedAt).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ============================================================
// CALENDAR VIEW
// ============================================================
function CalendarView({ timetable, call }) {
  const [downloading, setDownloading] = useState(false)
  const [notifStatus, setNotifStatus] = useState('default')
  useEffect(() => { if (typeof Notification!=='undefined') setNotifStatus(Notification.permission) }, [])

  const handleDownload = async () => {
    if (!timetable) { toast.error('Generate a timetable first'); return }
    setDownloading(true)
    try {
      const r = await call('/calendar/export')
      if (!r?.ok) { toast.error('Failed to export'); return }
      const blob = await r.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a'); a.href=url; a.download='study-schedule.ics'; a.click()
      window.URL.revokeObjectURL(url); toast.success('Calendar exported!')
    } catch { toast.error('Failed to download') } finally { setDownloading(false) }
  }

  const requestNotifications = async () => {
    if (typeof Notification==='undefined') { toast.error('Not supported'); return }
    const p = await Notification.requestPermission(); setNotifStatus(p)
    if (p==='granted') toast.success('Notifications enabled!')
    else toast.error('Permission denied')
  }

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6"><h1 className="text-2xl font-bold text-slate-900 dark:text-white">Calendar & Notifications</h1><p className="text-slate-500 text-sm mt-0.5">Export schedule and manage reminders</p></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
          <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mb-4"><Calendar className="w-6 h-6 text-indigo-600"/></div>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-2">Export to Calendar</h2>
          <p className="text-slate-500 text-sm mb-4">Download .ics file for Google Calendar, Apple Calendar, or Outlook.</p>
          <div className="space-y-1.5 mb-5">{['✅ All sessions as calendar events','✅ Start & end times','✅ Weekly recurrence (RRULE)','✅ 10-minute reminders'].map(f=><p key={f} className="text-sm text-slate-600 dark:text-slate-400">{f}</p>)}</div>
          {!timetable?(<div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-3 mb-4"><p className="text-amber-700 dark:text-amber-400 text-sm">⚠️ Generate a timetable first</p></div>):(<div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-3 mb-4"><p className="text-emerald-700 dark:text-emerald-400 text-sm">✅ {timetable.schedule?.length} sessions ready</p></div>)}
          <button onClick={handleDownload} disabled={downloading||!timetable} className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2.5 rounded-xl hover:bg-indigo-700 disabled:opacity-50 font-medium">
            {downloading?<Loader2 className="w-4 h-4 animate-spin"/>:<Download className="w-4 h-4"/>}{downloading?'Exporting...':'Download .ics File'}
          </button>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
          <div className="w-12 h-12 bg-violet-50 dark:bg-violet-900/30 rounded-2xl flex items-center justify-center mb-4"><Bell className="w-6 h-6 text-violet-600"/></div>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-2">Study Reminders</h2>
          <p className="text-slate-500 text-sm mb-4">Get browser notifications when study sessions start.</p>
          <div className={`flex items-center gap-3 p-3 rounded-xl mb-5 ${notifStatus==='granted'?'bg-emerald-50 dark:bg-emerald-900/20':notifStatus==='denied'?'bg-red-50 dark:bg-red-900/20':'bg-slate-50 dark:bg-slate-700/50'}`}>
            {notifStatus==='granted'?<CheckCircle className="w-5 h-5 text-emerald-600"/>:notifStatus==='denied'?<AlertCircle className="w-5 h-5 text-red-600"/>:<Bell className="w-5 h-5 text-slate-400"/>}
            <div><p className={`text-sm font-medium ${notifStatus==='granted'?'text-emerald-700 dark:text-emerald-400':notifStatus==='denied'?'text-red-700 dark:text-red-400':'text-slate-700 dark:text-slate-300'}`}>{notifStatus==='granted'?'Notifications Enabled':notifStatus==='denied'?'Notifications Blocked':'Not Set'}</p><p className="text-xs text-slate-500">{notifStatus==='denied'?'Allow in browser settings':notifStatus==='granted'?'You will receive reminders':'Click below to enable'}</p></div>
          </div>
          {notifStatus!=='granted'?(
            <button onClick={requestNotifications} className="w-full flex items-center justify-center gap-2 bg-violet-600 text-white py-2.5 rounded-xl font-medium"><Bell className="w-4 h-4"/>Enable Notifications</button>
          ):(
            <button onClick={()=>new Notification('Test Reminder',{body:'Your study session is starting!'})} className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-2.5 rounded-xl font-medium"><Bell className="w-4 h-4"/>Send Test Notification</button>
          )}
        </div>
        {timetable?.schedule?.length>0&&(
          <div className="md:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700"><h3 className="font-semibold text-slate-900 dark:text-white">Schedule Preview</h3></div>
            <div className="divide-y divide-slate-100 dark:divide-slate-700">{timetable.schedule.map((s,i)=>(
              <div key={i} className="flex items-center gap-4 px-6 py-3">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{backgroundColor:getSubjectColor(i)}}/>
                <p className="flex-1 text-sm font-medium text-slate-900 dark:text-white">{s.subject}</p>
                <span className="text-xs text-slate-400">{s.startTime} – {s.endTime}</span>
                <span className="text-xs text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 dark:text-indigo-400 px-2 py-0.5 rounded-full">Weekly</span>
              </div>
            ))}</div>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// CHATBOT
// ============================================================
function ChatBot({ call }) {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId] = useState(()=>`session_${Date.now()}_${Math.random().toString(36).substr(2,9)}`)
  const endRef = useRef(null)
  const inputRef = useRef(null)
  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:'smooth'}) }, [messages])
  useEffect(()=>{ if(isOpen&&inputRef.current) inputRef.current.focus() }, [isOpen])

  const send = async e => {
    e?.preventDefault(); if(!input.trim()||loading) return
    const msg = input.trim(); setInput('')
    setMessages(p=>[...p,{role:'user',content:msg,timestamp:new Date()}])
    setLoading(true)
    try {
      const r = await call('/chat', { method:'POST', body: JSON.stringify({ message:msg, sessionId }) })
      if (!r) { setLoading(false); return }
      const d = await r.json()
      setMessages(p=>[...p,{role:'assistant',content:d.response||d.error||'Error',timestamp:new Date()}])
    } catch { setMessages(p=>[...p,{role:'assistant',content:'Connection error. Please try again.',timestamp:new Date()}]) }
    finally { setLoading(false) }
  }

  const SUGGESTIONS = ['Explain photosynthesis simply','How to solve quadratic equations?','Tips for better memory retention','What is Newton\'s third law?']

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen&&(
        <div className="absolute bottom-16 right-0 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col" style={{height:'520px'}}>
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center"><Brain className="w-4 h-4 text-white"/></div>
              <div><p className="text-white font-semibold text-sm">AI Study Assistant</p><div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"/><span className="text-indigo-200 text-xs">Powered by Groq</span></div></div>
            </div>
            <div className="flex gap-1">
              {messages.length>0&&<button onClick={()=>setMessages([])} className="text-white/70 hover:text-white p-1 rounded" title="Clear"><Trash2 className="w-3.5 h-3.5"/></button>}
              <button onClick={()=>setIsOpen(false)} className="text-white/70 hover:text-white p-1 rounded"><X className="w-4 h-4"/></button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length===0&&(
              <div className="flex flex-col items-center justify-center h-full text-center px-4">
                <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mb-3"><Sparkles className="w-6 h-6 text-indigo-600"/></div>
                <p className="text-slate-700 dark:text-slate-300 font-medium text-sm">Ask me anything!</p>
                <p className="text-slate-500 text-xs mt-1 mb-4">I'm your AI study assistant</p>
                <div className="space-y-1.5 w-full">{SUGGESTIONS.map(s=>(<button key={s} onClick={()=>{setInput(s)}} className="w-full text-left text-xs bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-600 dark:text-slate-400 hover:text-indigo-600 transition-colors">{s}</button>))}</div>
              </div>
            )}
            {messages.map((m,i)=>(
              <div key={i} className={`flex ${m.role==='user'?'justify-end':'justify-start'}`}>
                {m.role==='assistant'&&<div className="w-6 h-6 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-full flex items-center justify-center mr-2 flex-shrink-0 mt-0.5"><Brain className="w-3.5 h-3.5 text-white"/></div>}
                <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.role==='user'?'bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-br-sm':'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-bl-sm'}`}>
                  <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                  <p className={`text-xs mt-1 ${m.role==='user'?'text-indigo-200':'text-slate-400'}`}>{new Date(m.timestamp).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</p>
                </div>
              </div>
            ))}
            {loading&&(
              <div className="flex justify-start">
                <div className="w-6 h-6 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-full flex items-center justify-center mr-2 flex-shrink-0"><Brain className="w-3.5 h-3.5 text-white"/></div>
                <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-bl-sm px-4 py-3"><div className="flex gap-1"><div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay:'0ms'}}/><div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay:'150ms'}}/><div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay:'300ms'}}/></div></div>
              </div>
            )}
            <div ref={endRef}/>
          </div>
          <form onSubmit={send} className="p-3 border-t border-slate-100 dark:border-slate-700 flex gap-2">
            <input ref={inputRef} value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask a question..." disabled={loading} className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"/>
            <button type="submit" disabled={!input.trim()||loading} className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-xl w-9 h-9 flex items-center justify-center flex-shrink-0 disabled:opacity-50"><Send className="w-4 h-4"/></button>
          </form>
        </div>
      )}
      <button onClick={()=>setIsOpen(!isOpen)} className="w-14 h-14 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-full flex items-center justify-center shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-200">
        {isOpen?<X className="w-6 h-6 text-white"/>:<MessageCircle className="w-6 h-6 text-white"/>}
      </button>
    </div>
  )
}

// ============================================================
// MAIN APP
// ============================================================
export default function App() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [view, setView] = useState('dashboard')
  const [isDark, setIsDark] = useState(false)
  const [timetable, setTimetable] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [appLoading, setAppLoading] = useState(true)

  // Load auth from localStorage
  useEffect(() => {
    try {
      const t = localStorage.getItem('studyai_token')
      const u = localStorage.getItem('studyai_user')
      const theme = localStorage.getItem('studyai_theme')
      if (t && u) { setToken(t); setUser(JSON.parse(u)) }
      if (theme === 'dark') { setIsDark(true); document.documentElement.classList.add('dark') }
    } catch {}
    finally { setAppLoading(false) }
  }, [])

  const handleLogout = useCallback(() => {
    setToken(null); setUser(null); setTimetable(null)
    localStorage.removeItem('studyai_token')
    localStorage.removeItem('studyai_user')
    toast.info('Signed out. Please sign in again.')
  }, [])

  // Authenticated API caller — auto-logout on 401
  const call = useCallback(
    makeApiCall(token, handleLogout),
    [token, handleLogout]
  )

  // Load timetable after auth — also handles invalid/expired token (401)
  useEffect(() => {
    if (!token) return
    call('/timetable').then(async r => {
      if (!r) return // null means 401 was handled (auto-logout triggered)
      if (r.ok) { const d = await r.json(); if (d) setTimetable(d) }
    }).catch(() => {})
  }, [token, call])

  // Request notification permission
  useEffect(() => {
    if (user && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      setTimeout(() => Notification.requestPermission(), 4000)
    }
  }, [user])

  const toggleTheme = () => {
    const n = !isDark; setIsDark(n)
    localStorage.setItem('studyai_theme', n ? 'dark' : 'light')
    if (n) document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
  }

  const handleLogin = (newToken, newUser) => {
    setToken(newToken); setUser(newUser)
    localStorage.setItem('studyai_token', newToken)
    localStorage.setItem('studyai_user', JSON.stringify(newUser))
  }

  if (appLoading) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-2xl flex items-center justify-center animate-pulse"><Brain className="w-6 h-6 text-white"/></div>
        <p className="text-slate-400 text-sm">Loading StudyAI...</p>
      </div>
    </div>
  )

  if (!user || !token) return <AuthScreen onLogin={handleLogin} />

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors">
      <Sidebar view={view} setView={setView} user={user} onLogout={handleLogout} isDark={isDark} toggleTheme={toggleTheme} isOpen={sidebarOpen} setIsOpen={setSidebarOpen}/>
      <div className="lg:pl-60 min-h-screen">
        {/* Top Bar */}
        <div className="sticky top-0 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 flex items-center gap-4">
          <button className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" onClick={()=>setSidebarOpen(true)}><Menu className="w-5 h-5"/></button>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{NAV_ITEMS.find(n=>n.id===view)?.label||'Dashboard'}</h2>
          <div className="ml-auto"><div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-full flex items-center justify-center"><span className="text-white text-xs font-bold">{user?.name?.charAt(0)?.toUpperCase()}</span></div></div>
        </div>
        {/* Views */}
        <div className="overflow-y-auto">
          {view==='dashboard'&&<DashboardView user={user} token={token} timetable={timetable} setView={setView} call={call}/>}
          {view==='timetable'&&<TimetableView token={token} timetable={timetable} setTimetable={setTimetable} call={call}/>}
          {view==='analytics'&&<AnalyticsView token={token} timetable={timetable} call={call}/>}
          {view==='goals'&&<GoalsView call={call}/>}
          {view==='pomodoro'&&<PomodoroView timetable={timetable} call={call}/>}
          {view==='notes'&&<NotesView timetable={timetable} call={call}/>}
          {view==='calendar'&&<CalendarView timetable={timetable} call={call}/>}
        </div>
      </div>
      <ChatBot call={call}/>
    </div>
  )
}
