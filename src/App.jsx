import React, { useState, useEffect, useMemo } from 'react'
import {
  GraduationCap,
  User,
  PlusCircle,
  LogOut,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  FileText,
  Filter,
  Check,
  X,
  AlertTriangle,
  Download,
  Calendar,
  Layers,
  ArrowRight,
  ClipboardList,
  Info,
  ChevronDown,
  Eye,
  EyeOff
} from 'lucide-react'

// --- Hardcoded User Credentials ---
const USERS = [
  { username: "student1", password: "student123", role: "Student", name: "Arjun Kumar", id: "S101" },
  { username: "student2", password: "student123", role: "Student", name: "Priya Raj", id: "S102" },
  { username: "teacher1", password: "teacher123", role: "Teacher", name: "Dr. Meena Sundaram", id: "T201" },
  { username: "teacher2", password: "teacher123", role: "Teacher", name: "Prof. Ravi Shankar", id: "T202" }
]

// --- Mock Initial Submissions ---
const INITIAL_SUBMISSIONS = [
  {
    id: 'sub-1',
    studentName: 'Arjun Kumar',
    studentId: 'S101',
    title: 'Database Schema Design',
    subject: 'Database Systems',
    dueDate: '2026-06-15',
    fileName: 'db_schema_arjun.pdf',
    status: 'Approved',
    submittedAt: '2026-06-14T10:30:00.000Z',
    feedback: ''
  },
  {
    id: 'sub-2',
    studentName: 'Priya Raj',
    studentId: 'S102',
    title: 'Lexical Analyzer implementation',
    subject: 'Compilers',
    dueDate: '2026-06-20',
    fileName: 'compiler_lab1_priya.zip',
    status: 'Pending Approval', // Will auto-derive as Late
    submittedAt: '2026-06-20T23:45:00.000Z',
    feedback: ''
  },
  {
    id: 'sub-3',
    studentName: 'Arjun Kumar',
    studentId: 'S101',
    title: 'TCP Handshake Handout',
    subject: 'Computer Networks',
    dueDate: '2026-06-25',
    fileName: 'tcp_handshake_arjun.pdf',
    status: 'Pending Approval',
    submittedAt: '2026-06-21T09:15:00.000Z',
    feedback: ''
  },
  {
    id: 'sub-4',
    studentName: 'Priya Raj',
    studentId: 'S102',
    title: 'A* Pathfinding Visualization',
    subject: 'Artificial Intelligence',
    dueDate: '2026-06-10',
    fileName: 'pathfinding_priya.pdf',
    status: 'Rejected',
    submittedAt: '2026-06-10T14:00:00.000Z',
    feedback: 'Missing the complexity analysis in the PDF.'
  }
]

// --- Helper Functions ---
const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return 'sub-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9)
}

const getLateStatus = (dueDate, status) => {
  if (status !== 'Pending Approval') return status
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dueDate)
  due.setHours(0, 0, 0, 0)
  return due < today ? 'Late' : 'Pending Approval'
}

const getDueDateLabel = (dueDate) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dueDate)
  due.setHours(0, 0, 0, 0)

  const diffTime = due.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return { text: 'Due today', type: 'warning' }
  } else if (diffDays > 0) {
    return { text: `${diffDays} days left`, type: 'info' }
  } else {
    return { text: `${Math.abs(diffDays)} days overdue`, type: 'danger' }
  }
}

// --- Main App Component ---
export default function App() {
  // Submissions State (persisted to localStorage)
  const [submissions, setSubmissions] = useState(() => {
    const saved = localStorage.getItem('submissions')
    return saved ? JSON.parse(saved) : INITIAL_SUBMISSIONS
  })

  // Logged-in User State (persisted to sessionStorage)
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('user')
    return saved ? JSON.parse(saved) : null
  })

  // Toasts Notification State
  const [toasts, setToasts] = useState([])

  // Synchronize Submissions with localStorage
  useEffect(() => {
    localStorage.setItem('submissions', JSON.stringify(submissions))
  }, [submissions])

  // Synchronize User with sessionStorage (credentials security)
  useEffect(() => {
    if (user) {
      sessionStorage.setItem('user', JSON.stringify(user))
    } else {
      sessionStorage.removeItem('user')
    }
  }, [user])

  const showToast = (message, type = 'success') => {
    const id = Date.now()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }

  const handleLogin = (matchedUser) => {
    setUser({
      username: matchedUser.username,
      name: matchedUser.name,
      id: matchedUser.id,
      role: matchedUser.role.toLowerCase()
    })
    showToast(`Welcome back, ${matchedUser.name}!`, 'success')
  }

  const handleLogout = () => {
    showToast('Logged out successfully', 'info')
    setUser(null)
  }

  const handleAddSubmission = (submissionData) => {
    const newSubmission = {
      id: generateId(),
      studentName: user.name,
      studentId: user.id,
      title: submissionData.title,
      subject: submissionData.subject,
      dueDate: submissionData.dueDate,
      fileName: submissionData.fileName || 'assignment_submission.pdf',
      status: 'Pending Approval',
      submittedAt: new Date().toISOString(),
      feedback: ''
    }

    setSubmissions((prev) => [newSubmission, ...prev])
    showToast('Assignment submitted successfully!', 'success')
  }

  const handleUpdateStatus = (id, newStatus, feedback = '') => {
    setSubmissions((prev) =>
      prev.map((sub) =>
        sub.id === id ? { ...sub, status: newStatus, feedback: feedback || sub.feedback } : sub
      )
    )
    showToast(`Submission successfully ${newStatus.toLowerCase()}`, 'success')
  }

  // Accent Theme Classes
  const isStudent = user?.role === 'student'
  const themeAccent = isStudent ? 'blue' : 'indigo'

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-['Inter'] relative selection:bg-indigo-500 selection:text-white transition-colors duration-300">
      
      {/* Toast Notifier */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-xl shadow-xl flex items-center gap-3 border animate-in slide-in-from-top-4 duration-300 ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : toast.type === 'danger'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : toast.type === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}
          >
            {toast.type === 'success' && <CheckCircle className="w-5 h-5 flex-shrink-0" />}
            {toast.type === 'danger' && <XCircle className="w-5 h-5 flex-shrink-0" />}
            {toast.type === 'warning' && <AlertTriangle className="w-5 h-5 flex-shrink-0" />}
            {toast.type === 'info' && <Info className="w-5 h-5 flex-shrink-0" />}
            
            <p className="text-sm font-medium flex-1 leading-snug">{toast.message}</p>
            
            <button
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="text-slate-400 hover:text-slate-600 transition-colors p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Main Container */}
      {!user ? (
        <div className="flex-1 flex items-center justify-center p-4">
          <LoginScreen onLogin={handleLogin} />
        </div>
      ) : (
        <div className="flex flex-col min-h-screen">
          {/* Header */}
          <header className={`bg-white border-b border-slate-200 sticky top-0 z-30 transition-all duration-300 shadow-xs`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between h-16 sm:h-20">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl text-white ${
                    isStudent ? 'bg-gradient-to-tr from-blue-600 to-sky-500 shadow-md shadow-blue-200' : 'bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-md shadow-indigo-200'
                  }`}>
                    <ClipboardList className="w-6 h-6" />
                  </div>
                  <div>
                    <h1 className="text-lg sm:text-xl font-extrabold font-['Outfit'] tracking-tight text-slate-900 leading-tight">
                      SubmissionTracker
                    </h1>
                    <p className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-widest leading-none mt-0.5">
                      Academic Portal
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-6">
                  {/* Current Active User Info */}
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-semibold text-slate-800 leading-none">{user.name}</p>
                    <p className="text-xs font-medium text-slate-400 mt-1 uppercase tracking-wide">
                      {user.role} &bull; {user.id}
                    </p>
                  </div>

                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                    isStudent ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                  }`}>
                    {isStudent ? <User className="w-3.5 h-3.5" /> : <GraduationCap className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{user.role} mode</span>
                    <span className="sm:hidden">{user.role}</span>
                  </span>

                  <button
                    onClick={handleLogout}
                    className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 hover:text-slate-800 hover:border-slate-300 transition-all shadow-xs`}
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </div>
              </div>
            </div>
          </header>

          {/* Main Dashboard Layout */}
          <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {isStudent ? (
              <StudentDashboard
                user={user}
                submissions={submissions}
                onAddSubmission={handleAddSubmission}
                themeAccent={themeAccent}
              />
            ) : (
              <TeacherDashboard
                user={user}
                submissions={submissions}
                onUpdateStatus={handleUpdateStatus}
                themeAccent={themeAccent}
              />
            )}
          </main>

          {/* Footer */}
          <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400">
            <p>&copy; {new Date().getFullYear()} Assignment Submission Tracker. Built for Faculty of Computer Science.</p>
          </footer>
        </div>
      )}
    </div>
  )
}

// ==========================================
// 1. LOGIN SCREEN COMPONENT (Role Cards + Credentials)
// ==========================================
function LoginScreen({ onLogin }) {
  const [role, setRole] = useState('student')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    setShake(false)

    const trimmedUsername = username.trim()
    const trimmedPassword = password.trim()

    if (!trimmedUsername || !trimmedPassword) {
      setError('Please enter both username and password.')
      triggerShake()
      return
    }

    // Lookup user in hardcoded USERS array by username + password only
    const matched = USERS.find(
      (u) =>
        u.username.toLowerCase() === trimmedUsername.toLowerCase() &&
        u.password === trimmedPassword
    )

    if (matched) {
      onLogin(matched)
    } else {
      setError('Invalid username or password')
      setPassword('')
      triggerShake()
    }
  }

  const triggerShake = () => {
    setShake(true)
    setTimeout(() => setShake(false), 400)
  }

  const isStudentRole = role === 'student'

  return (
    <div className={`w-full max-w-md animate-in fade-in zoom-in-95 duration-500 ${shake ? 'animate-shake' : ''}`}>
      {/* Logo & Title */}
      <div className="text-center mb-8">
        <div className="inline-flex p-3.5 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-200 mb-4 animate-bounce">
          <ClipboardList className="w-8 h-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black font-['Outfit'] tracking-tight text-slate-900">
          Assignment Submission Hub
        </h1>
        <p className="text-sm font-medium text-slate-400 mt-2">
          Department Portal &bull; Academic Year 2026
        </p>
      </div>

      {/* Card */}
      <div className={`bg-white rounded-3xl shadow-xl border p-6 sm:p-8 transition-colors duration-200 ${
        error ? 'border-rose-300' : 'border-slate-100'
      }`}>
        <h2 className="text-lg font-bold text-slate-800 mb-5 font-['Outfit'] text-center">
          Choose Your Portal Role
        </h2>

        {/* Role Selection Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <button
            type="button"
            onClick={() => { setRole('student'); setError('') }}
            className={`flex flex-col items-center justify-center p-4 rounded-2xl border text-center transition-all duration-200 cursor-pointer ${
              isStudentRole
                ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-500/20 text-blue-700'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100/70 text-slate-500 hover:text-slate-700'
            }`}
          >
            <div className={`p-2.5 rounded-xl mb-2.5 transition-colors ${
              isStudentRole ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-200 text-slate-500'
            }`}>
              <User className="w-5 h-5" />
            </div>
            <span className="font-bold text-sm">Student</span>
            <span className="text-[10px] mt-1 font-medium text-slate-400 max-w-[120px] leading-tight">
              Submit essays & projects
            </span>
          </button>

          <button
            type="button"
            onClick={() => { setRole('teacher'); setError('') }}
            className={`flex flex-col items-center justify-center p-4 rounded-2xl border text-center transition-all duration-200 cursor-pointer ${
              !isStudentRole
                ? 'border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-500/20 text-indigo-700'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100/70 text-slate-500 hover:text-slate-700'
            }`}
          >
            <div className={`p-2.5 rounded-xl mb-2.5 transition-colors ${
              !isStudentRole ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-200 text-slate-500'
            }`}>
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-bold text-sm">Teacher</span>
            <span className="text-[10px] mt-1 font-medium text-slate-400 max-w-[120px] leading-tight">
              Grade & approve work
            </span>
          </button>
        </div>

        {/* Credential Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                if (error) setError('')
              }}
              placeholder="Enter your username"
              className={`w-full px-4 py-3 rounded-xl border focus:outline-hidden focus:ring-2 focus:border-transparent transition-all placeholder:text-slate-400 text-sm ${
                error
                  ? 'border-rose-300 focus:ring-rose-500'
                  : isStudentRole
                  ? 'border-slate-200 focus:ring-blue-500'
                  : 'border-slate-200 focus:ring-indigo-500'
              }`}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (error) setError('')
                }}
                placeholder="••••••••"
                className={`w-full pl-4 pr-11 py-3 rounded-xl border focus:outline-hidden focus:ring-2 focus:border-transparent transition-all placeholder:text-slate-400 text-sm ${
                  error
                    ? 'border-rose-300 focus:ring-rose-500'
                    : isStudentRole
                    ? 'border-slate-200 focus:ring-blue-500'
                    : 'border-slate-200 focus:ring-indigo-500'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className={`w-full py-3.5 px-4 text-white font-bold text-sm tracking-wide rounded-xl shadow-md transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
              isStudentRole
                ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-100 hover:shadow-blue-200'
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100 hover:shadow-indigo-200'
            }`}
          >
            <span>Access Portal</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Credentials Hint */}
        <div className="mt-6 p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[11px] leading-relaxed text-slate-500 font-medium">
          <div className="flex items-center gap-1.5 font-bold text-slate-700 mb-1.5">
            <Info className="w-3.5 h-3.5 text-slate-400" />
            <span>Demo Access Credentials</span>
          </div>
          <div className="space-y-1">
            <p>
              🎓 <strong className="text-slate-600">Student:</strong>{' '}
              <code className="bg-slate-200/60 px-1 py-0.5 rounded text-slate-800 font-mono">student1</code> /{' '}
              <code className="bg-slate-200/60 px-1 py-0.5 rounded text-slate-800 font-mono">student123</code> (Arjun)
            </p>
            <p>
              🏫 <strong className="text-slate-600">Teacher:</strong>{' '}
              <code className="bg-slate-200/60 px-1 py-0.5 rounded text-slate-800 font-mono">teacher1</code> /{' '}
              <code className="bg-slate-200/60 px-1 py-0.5 rounded text-slate-800 font-mono">teacher123</code> (Dr. Meena)
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ==========================================
// 2. STUDENT DASHBOARD
// ==========================================
function StudentDashboard({ user, submissions, onAddSubmission, themeAccent }) {
  // Filter only current student submissions
  const mySubmissions = useMemo(() => {
    return submissions
      .filter((sub) => sub.studentId === user.id)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
  }, [submissions, user.id])

  // Simple student stats
  const { totalSubmitted, approvedCount, pendingCount } = useMemo(() => {
    let approvedCount = 0
    let pendingCount = 0
    mySubmissions.forEach((sub) => {
      const derived = getLateStatus(sub.dueDate, sub.status)
      if (derived === 'Approved') approvedCount++
      if (derived === 'Pending Approval' || derived === 'Late') pendingCount++
    })
    return {
      totalSubmitted: mySubmissions.length,
      approvedCount,
      pendingCount
    }
  }, [mySubmissions])

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Welcome & Stats Panel */}
      <div className="bg-gradient-to-r from-blue-600 to-sky-500 text-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-blue-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <span className="bg-blue-500/35 border border-blue-400/20 text-blue-100 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full">
            Student Dashboard
          </span>
          <h2 className="text-2xl sm:text-3xl font-black font-['Outfit'] mt-2.5">
            Welcome back, {user.name}!
          </h2>
          <p className="text-blue-100 text-sm font-medium mt-1">
            Submit assignments on time to avoid "Late" classification tags.
          </p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 w-full md:w-auto">
          <div className="bg-white/10 backdrop-blur-xs border border-white/15 px-4 py-3 rounded-2xl text-center">
            <span className="block text-[10px] font-bold text-blue-100 uppercase tracking-wider">Submissions</span>
            <span className="text-xl sm:text-2xl font-black font-['Outfit'] mt-0.5 block">{totalSubmitted}</span>
          </div>
          <div className="bg-emerald-500/20 backdrop-blur-xs border border-emerald-400/20 px-4 py-3 rounded-2xl text-center">
            <span className="block text-[10px] font-bold text-emerald-100 uppercase tracking-wider">Approved</span>
            <span className="text-xl sm:text-2xl font-black font-['Outfit'] mt-0.5 block text-emerald-100">{approvedCount}</span>
          </div>
          <div className="bg-amber-500/20 backdrop-blur-xs border border-amber-400/20 px-4 py-3 rounded-2xl text-center">
            <span className="block text-[10px] font-bold text-amber-100 uppercase tracking-wider">Pending</span>
            <span className="text-xl sm:text-2xl font-black font-['Outfit'] mt-0.5 block text-amber-150">{pendingCount}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Form Column */}
        <div className="lg:col-span-1">
          <AssignmentUploadForm onSubmit={onAddSubmission} themeAccent={themeAccent} />
        </div>

        {/* List Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-800 font-['Outfit']">
                My Submissions List
              </h3>
              <span className="text-xs font-semibold text-slate-400">
                Sorted by due date (soonest first)
              </span>
            </div>

            {mySubmissions.length === 0 ? (
              <div className="text-center py-14 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                <div className="inline-flex p-3.5 bg-blue-50 text-blue-500 rounded-xl mb-3">
                  <FileText className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-700">No submissions yet</h4>
                <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1 leading-normal">
                  Fill out the form on the left to upload your first assignment document.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto -mx-6">
                <table className="min-w-full divide-y divide-slate-100">
                  <thead>
                    <tr className="bg-slate-50 text-slate-400 text-left text-[11px] font-bold uppercase tracking-wider">
                      <th className="px-6 py-3.5">Assignment Info</th>
                      <th className="px-6 py-3.5">Subject</th>
                      <th className="px-6 py-3.5">Due Date & Status</th>
                      <th className="px-6 py-3.5">Submitted On</th>
                      <th className="px-6 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {mySubmissions.map((sub) => {
                      const displayStatus = getLateStatus(sub.dueDate, sub.status)
                      const dueDateMeta = getDueDateLabel(sub.dueDate)
                      return (
                        <tr key={sub.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-bold text-slate-800 text-sm leading-tight">{sub.title}</p>
                            <span className="inline-flex items-center gap-1 mt-1 text-slate-400 text-xs">
                              <FileText className="w-3.5 h-3.5" />
                              <span>{sub.fileName}</span>
                            </span>
                            {sub.feedback && (
                              <div className="mt-2 text-xs bg-rose-50/50 border border-rose-100 text-rose-800 p-2.5 rounded-lg">
                                <span className="font-semibold block mb-0.5">Teacher Feedback:</span>
                                {sub.feedback}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-xs font-semibold text-slate-600">
                            {sub.subject}
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-xs font-medium text-slate-700 block">
                              {new Date(sub.dueDate).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </span>
                            {sub.status === 'Pending Approval' && (
                              <span className={`inline-block text-[10px] font-semibold mt-0.5 ${
                                dueDateMeta.type === 'danger'
                                  ? 'text-rose-600'
                                  : dueDateMeta.type === 'warning'
                                  ? 'text-amber-600'
                                  : 'text-blue-500'
                              }`}>
                                {dueDateMeta.text}
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-500">
                            {new Date(sub.submittedAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={displayStatus} />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ==========================================
// 2A. ASSIGNMENT UPLOAD FORM
// ==========================================
function AssignmentUploadForm({ onSubmit, themeAccent }) {
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [fileName, setFileName] = useState('')
  const [success, setSuccess] = useState(false)

  const defaultSubjects = [
    'Database Systems',
    'Compilers',
    'Computer Networks',
    'Artificial Intelligence',
    'Software Engineering',
    'Algorithm Design'
  ]

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFileName(file.name)
    }
  }

  const handleFormSubmit = (e) => {
    e.preventDefault()

    if (!title.trim() || !subject.trim() || !dueDate.trim() || !fileName.trim()) {
      return
    }

    onSubmit({ title: title.trim(), subject: subject.trim(), dueDate, fileName: fileName.trim() })

    setSuccess(true)
    setTitle('')
    setSubject('')
    setDueDate('')
    setFileName('')

    setTimeout(() => {
      setSuccess(false)
    }, 3000)
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 relative overflow-hidden">
      <div className="h-1.5 w-full absolute top-0 left-0 bg-blue-650"></div>
      
      <div className="flex items-center gap-2 mb-4">
        <PlusCircle className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-bold text-slate-800 font-['Outfit']">
          Submit New Work
        </h3>
      </div>

      {success && (
        <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>Submission successful! Form cleared.</span>
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="space-y-4 text-left">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
            Assignment Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Normalization Lab Assignment"
            className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-slate-450"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
            Subject
          </label>
          <div className="relative">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none cursor-pointer text-slate-700 bg-white"
            >
              <option value="">Select a Subject</option>
              {defaultSubjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
              <option value="Other">Other (Type below)</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-450 absolute right-3.5 top-3.5 pointer-events-none" />
          </div>
          
          {subject === 'Other' && (
            <input
              type="text"
              required
              placeholder="Type your custom Subject"
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-4 py-2.5 mt-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all animate-in slide-in-from-top-2 duration-200"
            />
          )}
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
            Due Date
          </label>
          <input
            type="date"
            required
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-slate-700 cursor-pointer"
          />
        </div>

        {/* Drag & Drop Simulated Input */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
            Upload Document (Simulated)
          </label>
          
          <div className="relative border-2 border-dashed border-slate-200 hover:border-blue-400/80 rounded-2xl p-4 text-center cursor-pointer transition-all bg-slate-50 hover:bg-blue-50/10">
            <input
              type="file"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              accept=".pdf,.zip,.doc,.docx"
            />
            <div className="flex flex-col items-center justify-center">
              <PlusCircle className="w-7 h-7 text-slate-400 mb-2" />
              <span className="text-xs font-bold text-slate-600">Select standard files</span>
              <span className="text-[10px] text-slate-400 mt-0.5">PDF, DOCX, ZIP (Max 10MB)</span>
            </div>
          </div>

          <div className="mt-3">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Or Type Custom File Name</span>
            <input
              type="text"
              required
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="e.g. database_lab_alice.pdf"
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-slate-400"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full mt-2 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm tracking-wide rounded-xl shadow-md shadow-blue-100 hover:shadow-blue-200 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Submit Assignment</span>
        </button>
      </form>
    </div>
  )
}

// ==========================================
// 3. TEACHER DASHBOARD
// ==========================================
function TeacherDashboard({ user, submissions, onUpdateStatus, themeAccent }) {
  const [filterSubject, setFilterSubject] = useState('All')
  const [filterStatus, setFilterStatus] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeStatFilter, setActiveStatFilter] = useState(null)

  const [rejectingSub, setRejectingSub] = useState(null)
  const [feedbackText, setFeedbackText] = useState('')

  const subjectsList = useMemo(() => {
    const list = submissions.map((sub) => sub.subject.trim())
    return ['All', ...Array.from(new Set(list)).filter(Boolean).sort()]
  }, [submissions])

  const stats = useMemo(() => {
    let total = submissions.length
    let pending = 0
    let approved = 0
    let late = 0

    submissions.forEach((sub) => {
      const displayStatus = getLateStatus(sub.dueDate, sub.status)
      if (displayStatus === 'Approved') approved++
      else if (displayStatus === 'Pending Approval') pending++
      else if (displayStatus === 'Late') late++
    })

    return { total, pending, approved, late }
  }, [submissions])

  const filteredSubmissions = useMemo(() => {
    return submissions
      .map((sub) => ({
        ...sub,
        derivedStatus: getLateStatus(sub.dueDate, sub.status)
      }))
      .filter((sub) => {
        const matchSearch =
          sub.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          sub.title.toLowerCase().includes(searchQuery.toLowerCase())

        const matchSubject = filterSubject === 'All' || sub.subject === filterSubject

        const activeStatus = activeStatFilter || filterStatus
        const matchStatus =
          activeStatus === 'All' ||
          (activeStatus === 'Late' && sub.derivedStatus === 'Late') ||
          (activeStatus === 'Pending Approval' && sub.derivedStatus === 'Pending Approval') ||
          (activeStatus === 'Approved' && sub.derivedStatus === 'Approved') ||
          (activeStatus === 'Rejected' && sub.derivedStatus === 'Rejected')

        return matchSearch && matchSubject && matchStatus
      })
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
  }, [submissions, filterSubject, filterStatus, searchQuery, activeStatFilter])

  const handleCardClick = (statKey) => {
    if (activeStatFilter === statKey) {
      setActiveStatFilter(null)
    } else {
      setActiveStatFilter(statKey)
      setFilterStatus('All')
    }
  }

  const handleOpenReject = (sub) => {
    setRejectingSub(sub)
    setFeedbackText('')
  }

  const handleCloseReject = () => {
    setRejectingSub(null)
    setFeedbackText('')
  }

  const handleConfirmReject = () => {
    if (rejectingSub) {
      onUpdateStatus(rejectingSub.id, 'Rejected', feedbackText.trim())
      handleCloseReject()
    }
  }

  const resetAllFilters = () => {
    setFilterSubject('All')
    setFilterStatus('All')
    setSearchQuery('')
    setActiveStatFilter(null)
  }

  const hasActiveFilters = filterSubject !== 'All' || filterStatus !== 'All' || searchQuery !== '' || activeStatFilter !== null

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-500 text-white rounded-3xl p-6 shadow-xl shadow-indigo-100 flex items-center justify-between">
        <div>
          <span className="bg-indigo-500/35 border border-indigo-400/20 text-indigo-100 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full">
            Faculty Evaluation Dashboard
          </span>
          <h2 className="text-2xl sm:text-3xl font-black font-['Outfit'] mt-2">
            Gradebook Panel, {user.name}
          </h2>
          <p className="text-indigo-100 text-sm font-medium mt-1">
            Evaluate, approve, and filter submissions from all computer science courses.
          </p>
        </div>
      </div>

      {/* Summary Cards Section */}
      <SummaryCards
        stats={stats}
        activeFilter={activeStatFilter}
        onCardClick={handleCardClick}
      />

      {/* Filter Bar Component */}
      <FilterBar
        subjects={subjectsList}
        filterSubject={filterSubject}
        setFilterSubject={setFilterSubject}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        hasActiveFilters={hasActiveFilters}
        resetAllFilters={resetAllFilters}
        activeStatFilter={activeStatFilter}
        themeAccent={themeAccent}
      />

      {/* Main Submissions Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-800 font-['Outfit'] flex items-center gap-2">
              All Submissions
              <span className="text-xs px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-500 rounded-full font-semibold">
                {filteredSubmissions.length} shown
              </span>
            </h3>
          </div>
          {activeStatFilter && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-405 font-medium">Filtering by card:</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold">
                {activeStatFilter}
                <button onClick={() => setActiveStatFilter(null)} className="hover:text-indigo-900 ml-0.5 cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            </div>
          )}
        </div>

        <SubmissionsTable
          submissions={filteredSubmissions}
          onApprove={(id) => onUpdateStatus(id, 'Approved')}
          onReject={handleOpenReject}
          themeAccent={themeAccent}
        />
      </div>

      {/* Custom Confirmation Reject Dialog Portal */}
      {rejectingSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 sm:p-8 max-w-md w-full animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3.5 mb-4 text-rose-600">
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-2xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold font-['Outfit'] text-slate-800">
                  Confirm Rejection
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  This status will update in the student's dashboard.
                </p>
              </div>
            </div>

            <div className="bg-slate-50/70 border border-slate-100 p-4 rounded-2xl space-y-2.5 text-sm mb-5 text-slate-700 leading-normal">
              <p>
                <strong className="text-slate-800">Student:</strong> {rejectingSub.studentName} ({rejectingSub.studentId})
              </p>
              <p>
                <strong className="text-slate-800">Assignment:</strong> {rejectingSub.title}
              </p>
              <p>
                <strong className="text-slate-800">File:</strong> {rejectingSub.fileName}
              </p>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-505 mb-1.5">
                  Feedback Note (Optional)
                </label>
                <textarea
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="e.g. Please format using IEEE guidelines, and resubmit."
                  rows="3"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleCloseReject}
                className="py-3 px-4 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-650 rounded-xl font-bold text-sm transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-sm shadow-md shadow-rose-100 hover:shadow-rose-200 transition-all cursor-pointer"
              >
                Reject Assignment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ==========================================
// 3A. SUMMARY CARDS
// ==========================================
function SummaryCards({ stats, activeFilter, onCardClick }) {
  const cards = [
    {
      key: 'All',
      title: 'Total Submissions',
      count: stats.total,
      icon: ClipboardList,
      bg: 'bg-white border-slate-200/80 hover:border-slate-300',
      activeBorder: 'ring-2 ring-indigo-505 border-transparent',
      textColor: 'text-slate-800',
      accentColor: 'bg-slate-100 text-slate-650'
    },
    {
      key: 'Pending Approval',
      title: 'Pending Review',
      count: stats.pending,
      icon: Clock,
      bg: 'bg-white border-amber-200/60 hover:border-amber-350 hover:bg-amber-50/10',
      activeBorder: 'ring-2 ring-amber-500 border-transparent bg-amber-50/20',
      textColor: 'text-slate-800',
      accentColor: 'bg-amber-100 text-amber-705'
    },
    {
      key: 'Approved',
      title: 'Approved',
      count: stats.approved,
      icon: CheckCircle,
      bg: 'bg-white border-emerald-200/60 hover:border-emerald-355 hover:bg-emerald-50/10',
      activeBorder: 'ring-2 ring-emerald-500 border-transparent bg-emerald-50/20',
      textColor: 'text-slate-800',
      accentColor: 'bg-emerald-100 text-emerald-705'
    },
    {
      key: 'Late',
      title: 'Late (Overdue)',
      count: stats.late,
      icon: AlertTriangle,
      bg: 'bg-white border-rose-200/60 hover:border-rose-350 hover:bg-rose-50/10',
      activeBorder: 'ring-2 ring-rose-500 border-transparent bg-rose-50/20',
      textColor: 'text-slate-800',
      accentColor: 'bg-rose-100 text-rose-705'
    }
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const IconComponent = card.icon
        const isActive = activeFilter === card.key || (activeFilter === null && card.key === 'All')
        
        return (
          <button
            key={card.key}
            onClick={() => onCardClick(card.key === 'All' ? null : card.key)}
            className={`border p-5 rounded-3xl text-left transition-all duration-200 shadow-xs flex flex-col justify-between h-32 relative cursor-pointer hover:shadow-md ${
              isActive ? card.activeBorder : card.bg
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {card.title}
              </span>
              <div className={`p-2 rounded-xl ${card.accentColor}`}>
                <IconComponent className="w-5 h-5" />
              </div>
            </div>
            
            <div className="mt-3">
              <span className={`text-2xl sm:text-3xl font-black font-['Outfit'] ${card.textColor}`}>
                {card.count}
              </span>
            </div>
          </button>
        )
      })}
    </div>
  )
}

// ==========================================
// 3B. FILTER BAR
// ==========================================
function FilterBar({
  subjects,
  filterSubject,
  setFilterSubject,
  filterStatus,
  setFilterStatus,
  searchQuery,
  setSearchQuery,
  hasActiveFilters,
  resetAllFilters,
  activeStatFilter,
  themeAccent
}) {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-5 flex flex-col lg:flex-row items-center gap-4">
      
      {/* Search Input */}
      <div className="relative w-full lg:flex-1">
        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <Search className="w-4 h-4 text-slate-450" />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by student name or assignment title..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-505 focus:border-transparent transition-all placeholder:text-slate-400"
        />
      </div>

      {/* Filter Dropdowns Grid */}
      <div className="grid grid-cols-2 gap-3 w-full lg:w-auto">
        {/* Subject Filter */}
        <div className="relative">
          <select
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
            className="w-full pl-8.5 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 bg-white appearance-none cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          >
            {subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub === 'All' ? 'All Subjects' : sub}
              </option>
            ))}
          </select>
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-405">
            <Layers className="w-4 h-4" />
          </span>
          <ChevronDown className="w-4 h-4 text-slate-450 absolute right-3 top-3.5 pointer-events-none" />
        </div>

        {/* Status Filter */}
        <div className="relative">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            disabled={activeStatFilter !== null}
            className="w-full pl-8.5 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 bg-white appearance-none cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="All">All Statuses</option>
            <option value="Pending Approval">Pending Review</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Late">Late (Overdue)</option>
          </select>
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-405">
            <Filter className="w-4 h-4" />
          </span>
          <ChevronDown className="w-4 h-4 text-slate-455 absolute right-3 top-3.5 pointer-events-none" />
        </div>
      </div>

      {/* Reset Filter Button */}
      {hasActiveFilters && (
        <button
          onClick={resetAllFilters}
          className="w-full lg:w-auto px-4 py-2.5 bg-slate-105 hover:bg-slate-200 border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-800 rounded-xl font-bold text-xs tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <X className="w-4 h-4" />
          <span>Clear Filters</span>
        </button>
      )}
    </div>
  )
}

// ==========================================
// 3C. SUBMISSIONS TABLE
// ==========================================
function SubmissionsTable({ submissions, onApprove, onReject, themeAccent }) {
  if (submissions.length === 0) {
    return (
      <div className="text-center py-16 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
        <div className="inline-flex p-3.5 bg-indigo-50 text-indigo-500 rounded-xl mb-3">
          <FileText className="w-6 h-6" />
        </div>
        <h4 className="font-bold text-slate-705">No submissions found</h4>
        <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1 leading-normal">
          Try relaxing your filters or query text above to see matched assignment uploads.
        </p>
      </div>
    )
  }

  const triggerSimulatedDownload = (fileName) => {
    alert(`[Demo Mode] Downloading file: "${fileName}"\n(In a production environment, this triggers a direct attachment download from a cloud storage bucket)`)
  }

  return (
    <div className="overflow-x-auto -mx-6">
      <table className="min-w-full divide-y divide-slate-100">
        <thead>
          <tr className="bg-slate-50 text-slate-400 text-left text-[11px] font-bold uppercase tracking-wider">
            <th className="px-6 py-3.5">Student Details</th>
            <th className="px-6 py-3.5">Assignment Description</th>
            <th className="px-6 py-3.5">Course / Subject</th>
            <th className="px-6 py-3.5">Due Date & Remainder</th>
            <th className="px-6 py-3.5">Submitted On</th>
            <th className="px-6 py-3.5">Status</th>
            <th className="px-6 py-3.5 text-center">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {submissions.map((sub) => {
            const displayStatus = sub.derivedStatus
            const dueDateMeta = getDueDateLabel(sub.dueDate)
            const isPending = displayStatus === 'Pending Approval' || displayStatus === 'Late'
            
            return (
              <tr key={sub.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-650 border border-slate-200">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-sm leading-tight">{sub.studentName}</p>
                      <p className="text-[10px] font-semibold text-slate-400 tracking-wide mt-0.5 uppercase">
                        {sub.studentId}
                      </p>
                    </div>
                  </div>
                </td>
                
                <td className="px-6 py-4">
                  <p className="font-semibold text-slate-800 text-sm leading-tight">{sub.title}</p>
                  
                  <button
                    onClick={() => triggerSimulatedDownload(sub.fileName)}
                    className="inline-flex items-center gap-1.5 mt-1.5 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer group"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-450 group-hover:text-indigo-700 transition-colors" />
                    <span className="underline decoration-indigo-200 group-hover:decoration-indigo-500">{sub.fileName}</span>
                  </button>
                  
                  {sub.feedback && (
                    <div className="mt-2 text-xs bg-slate-50 border border-slate-150 p-2.5 rounded-lg text-slate-650 max-w-xs leading-normal">
                      <span className="font-bold text-slate-800 block mb-0.5">Feedback Given:</span>
                      {sub.feedback}
                    </div>
                  )}
                </td>

                <td className="px-6 py-4 text-xs font-semibold text-slate-650">
                  {sub.subject}
                </td>

                <td className="px-6 py-4">
                  <span className="text-xs font-medium text-slate-700 block">
                    {new Date(sub.dueDate).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                  {isPending && (
                    <span className={`inline-block text-[10px] font-semibold mt-0.5 ${
                      dueDateMeta.type === 'danger'
                        ? 'text-rose-600'
                        : dueDateMeta.type === 'warning'
                        ? 'text-amber-600'
                        : 'text-indigo-500'
                    }`}>
                      {dueDateMeta.text}
                    </span>
                  )}
                </td>

                <td className="px-6 py-4 text-xs text-slate-500">
                  {new Date(sub.submittedAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </td>

                <td className="px-6 py-4">
                  <StatusBadge status={displayStatus} />
                </td>

                <td className="px-6 py-4 text-center">
                  {isPending ? (
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => onApprove(sub.id)}
                        title="Approve Submission"
                        className="p-1.5 bg-emerald-50 hover:bg-emerald-500 text-emerald-700 hover:text-white rounded-lg border border-emerald-250 transition-all cursor-pointer hover:shadow-xs"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onReject(sub)}
                        title="Reject Submission"
                        className="p-1.5 bg-rose-50 hover:bg-rose-500 text-rose-700 hover:text-white rounded-lg border border-rose-250 transition-all cursor-pointer hover:shadow-xs"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-medium text-slate-400 select-none">No Actions</span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

// ==========================================
// STATUS BADGE UTILITY
// ==========================================
function StatusBadge({ status }) {
  const styles = {
    'Approved': 'bg-emerald-50 border-emerald-200 text-emerald-700',
    'Rejected': 'bg-rose-50 border-rose-205 text-rose-700',
    'Pending Approval': 'bg-amber-50 border-amber-200 text-amber-700',
    'Late': 'bg-rose-50 border-rose-200 text-rose-800 ring-1 ring-rose-500/25'
  }

  const icons = {
    'Approved': CheckCircle,
    'Rejected': XCircle,
    'Pending Approval': Clock,
    'Late': AlertTriangle
  }

  const IconComponent = icons[status] || Clock

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
      styles[status] || 'bg-slate-50 text-slate-500 border-slate-200'
    }`}>
      <IconComponent className="w-3.5 h-3.5 flex-shrink-0" />
      <span>{status === 'Pending Approval' ? 'Pending Review' : status}</span>
    </span>
  )
}
