'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Sparkles, MessageCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getExpiryAlerts, getLowStockMedicines, getMedicines } from '@/app/actions/medicines'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export function AIInsightsPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content:
        'Hello! I&apos;m MediStock AI Assistant. I can help you analyze your inventory, identify trends, and make smart recommendations. Ask me anything about your medicines, stock levels, expiry dates, or sales patterns!',
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [quickInsights, setQuickInsights] = useState({
    lowStock: 0,
    expiry: 0,
    medicines: 0,
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    Promise.all([getMedicines(), getLowStockMedicines(), getExpiryAlerts(90)])
      .then(([medicines, lowStock, expiry]) => setQuickInsights({
        lowStock: lowStock.length,
        expiry: expiry.length,
        medicines: medicines.length,
      }))
      .catch((error) => console.error('Error loading AI insights:', error))
  }, [])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      // In a real app, this would call the AI API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input }),
      })

      if (response.ok) {
        const data = await response.json()
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.message || 'I understand. Let me analyze that for you.',
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, assistantMessage])
      }
    } catch (error) {
      console.error('Chat error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content:
          'Sorry, I couldn&apos;t process that request. Please try again or rephrase your question.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const suggestedQuestions = [
    'What medicines are running low on stock?',
    'Which items are expiring soon?',
    'What are my top-selling medicines?',
    'Recommend optimal stock levels for me',
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Sparkles className="w-8 h-8 text-yellow-500" />
          AI Insights
        </h1>
        <p className="text-muted-foreground">Intelligent inventory analysis and recommendations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <Card className="h-full flex flex-col">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                AI Assistant
              </CardTitle>
              <CardDescription>Ask questions about your inventory</CardDescription>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col overflow-hidden p-4">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                      <p className="text-xs mt-1 opacity-70">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-muted text-muted-foreground px-4 py-2 rounded-lg">
                      <div className="flex gap-2">
                        <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-current rounded-full animate-bounce delay-100" />
                        <div className="w-2 h-2 bg-current rounded-full animate-bounce delay-200" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything..."
                  disabled={loading}
                />
                <Button type="submit" disabled={loading || !input.trim()} size="sm">
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Quick Questions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Suggested Questions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {suggestedQuestions.map((question, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full justify-start text-left h-auto py-3 text-sm"
                  onClick={() => {
                    setInput(question)
                  }}
                >
                  {question}
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Insights Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Insights</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="p-3 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-900">
                <p className="font-medium mb-1">⚠️ Low Stock Alert</p>
                <p className="text-xs">{quickInsights.lowStock} items below minimum threshold</p>
              </div>

              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-900">
                <p className="font-medium mb-1">📅 Expiry Alert</p>
                <p className="text-xs">{quickInsights.expiry} medicines expire within 90 days</p>
              </div>

              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-900">
                <p className="font-medium mb-1">📊 Inventory Status</p>
                <p className="text-xs">{quickInsights.medicines} medicines are currently tracked</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
