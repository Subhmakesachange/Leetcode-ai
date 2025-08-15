"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AuthGuard } from "@/components/auth/auth-guard"
import { useAuth } from "@/components/auth/auth-provider"
import { AnalyticsService } from "@/lib/analytics-service"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts"
import { TrendingUp, Target, Clock, Lightbulb, Trophy, Calendar, Brain, Zap, ArrowLeft } from "lucide-react"
import Link from "next/link"

interface UserStats {
  total_solved: number
  total_attempted: number
  current_streak: number
  easy_solved: number
  medium_solved: number
  hard_solved: number
  total_hints_used: number
  total_time_spent: number
  average_time_per_problem: number
}

interface DailyActivity {
  date: string
  problems_solved: number
  problems_attempted: number
  hints_used: number
  time_spent: number
}

interface LearningInsight {
  type: "strength" | "weakness" | "recommendation"
  title: string
  description: string
  action?: string
}

export default function Dashboard() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  )
}

function DashboardContent() {
  const { user } = useAuth()
  const [stats, setStats] = useState<UserStats | null>(null)
  const [dailyActivity, setDailyActivity] = useState<DailyActivity[]>([])
  const [insights, setInsights] = useState<LearningInsight[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadAnalytics()
    }
  }, [user])

  const loadAnalytics = async () => {
    if (!user) return

    try {
      setLoading(true)
      const [userStats, activity, learningInsights] = await Promise.all([
        AnalyticsService.getUserStats(user.id),
        AnalyticsService.getDailyActivity(user.id, 30), // Last 30 days
        AnalyticsService.getLearningInsights(user.id),
      ])

      setStats(userStats)
      setDailyActivity(activity)
      setInsights(learningInsights)
    } catch (error) {
      console.error("Failed to load analytics:", error)
    } finally {
      setLoading(false)
    }
  }

  const difficultyData = stats
    ? [
        { name: "Easy", value: stats.easy_solved, color: "#10B981" },
        { name: "Medium", value: stats.medium_solved, color: "#F59E0B" },
        { name: "Hard", value: stats.hard_solved, color: "#EF4444" },
      ]
    : []

  const weeklyData = dailyActivity.slice(-7).map((day) => ({
    day: new Date(day.date).toLocaleDateString("en", { weekday: "short" }),
    solved: day.problems_solved,
    attempted: day.problems_attempted,
  }))

  const getStreakColor = (streak: number) => {
    if (streak >= 30) return "text-purple-600 bg-purple-100"
    if (streak >= 14) return "text-blue-600 bg-blue-100"
    if (streak >= 7) return "text-green-600 bg-green-100"
    if (streak >= 3) return "text-yellow-600 bg-yellow-100"
    return "text-gray-600 bg-gray-100"
  }

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "strength":
        return <Trophy className="w-5 h-5 text-green-600" />
      case "weakness":
        return <Target className="w-5 h-5 text-red-600" />
      case "recommendation":
        return <Brain className="w-5 h-5 text-blue-600" />
      default:
        return <Lightbulb className="w-5 h-5 text-yellow-600" />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="text-gray-600 mt-1">Track your LeetCode learning progress, {user?.name}</p>
          </div>
          <Link href="/">
            <Button variant="outline" className="flex items-center gap-2 bg-transparent">
              <ArrowLeft className="w-4 h-4" />
              Back to Chat
            </Button>
          </Link>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-800">Problems Solved</CardTitle>
              <Trophy className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-900">{stats?.total_solved || 0}</div>
              <p className="text-xs text-green-700 mt-1">
                {stats?.total_attempted ? Math.round((stats.total_solved / stats.total_attempted) * 100) : 0}% success
                rate
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-800">Current Streak</CardTitle>
              <Zap className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">{stats?.current_streak || 0}</div>
              <Badge className={`text-xs mt-1 ${getStreakColor(stats?.current_streak || 0)}`}>
                {stats?.current_streak >= 7 ? "On Fire!" : stats?.current_streak >= 3 ? "Good Momentum" : "Keep Going!"}
              </Badge>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-purple-800">Time Invested</CardTitle>
              <Clock className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-900">
                {Math.round((stats?.total_time_spent || 0) / 3600)}h
              </div>
              <p className="text-xs text-purple-700 mt-1">
                Avg: {Math.round((stats?.average_time_per_problem || 0) / 60)}min per problem
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-yellow-800">Hints Used</CardTitle>
              <Lightbulb className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-900">{stats?.total_hints_used || 0}</div>
              <p className="text-xs text-yellow-700 mt-1">
                Avg:{" "}
                {stats?.total_attempted ? Math.round((stats.total_hints_used / stats.total_attempted) * 10) / 10 : 0}{" "}
                per problem
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
            <TabsTrigger value="goals">Goals</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Difficulty Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    Difficulty Breakdown
                  </CardTitle>
                  <CardDescription>Problems solved by difficulty level</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={difficultyData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {difficultyData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-4 mt-4">
                    {difficultyData.map((item) => (
                      <div key={item.name} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span className="text-sm">
                          {item.name}: {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Weekly Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Weekly Activity
                  </CardTitle>
                  <CardDescription>Problems solved vs attempted this week</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={weeklyData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="attempted" fill="#E5E7EB" name="Attempted" />
                        <Bar dataKey="solved" fill="#10B981" name="Solved" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="progress" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  30-Day Progress Trend
                </CardTitle>
                <CardDescription>Your problem-solving activity over the last month</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyActivity}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(value) =>
                          new Date(value).toLocaleDateString("en", { month: "short", day: "numeric" })
                        }
                      />
                      <YAxis />
                      <Tooltip
                        labelFormatter={(value) => new Date(value).toLocaleDateString()}
                        formatter={(value, name) => [value, name === "problems_solved" ? "Solved" : "Attempted"]}
                      />
                      <Area
                        type="monotone"
                        dataKey="problems_attempted"
                        stackId="1"
                        stroke="#6B7280"
                        fill="#E5E7EB"
                        name="Attempted"
                      />
                      <Area
                        type="monotone"
                        dataKey="problems_solved"
                        stackId="1"
                        stroke="#10B981"
                        fill="#10B981"
                        name="Solved"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {insights.map((insight, index) => (
                <Card key={index} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      {getInsightIcon(insight.type)}
                      {insight.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 mb-4">{insight.description}</p>
                    {insight.action && (
                      <Button variant="outline" size="sm">
                        {insight.action}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="goals" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Daily Goal Progress</CardTitle>
                  <CardDescription>Track your daily problem-solving target</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Today's Progress</span>
                    <span className="text-sm text-gray-600">2/3 problems</span>
                  </div>
                  <Progress value={67} className="w-full" />
                  <p className="text-xs text-gray-600">1 more problem to reach your daily goal!</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Weekly Streak Goal</CardTitle>
                  <CardDescription>Maintain consistency in your practice</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">This Week</span>
                    <span className="text-sm text-gray-600">5/7 days</span>
                  </div>
                  <Progress value={71} className="w-full" />
                  <p className="text-xs text-gray-600">Practice 2 more days to complete your weekly goal!</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
