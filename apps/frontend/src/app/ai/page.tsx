'use client'

import Layout from '@/components/layout/Layout'
import { Card, Badge, Button } from '@/components/ui'
import { useMutation } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([])
  const [input, setInput] = useState('')
  const [selectedAction, setSelectedAction] = useState<'adapter' | 'insights' | 'explain'>('insights')

  const generateAdapterMutation = useMutation({
    mutationFn: (payload: any) => api.generateAdapter(payload),
    onSuccess: (data) => {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `**Generated Adapter Code:**\n\n\`\`\`${data.language}\n${data.code}\n\`\`\`\n\n**Explanation:** ${data.explanation}`
      }])
      toast.success('Adapter generated successfully')
    },
  })

  const getInsightsMutation = useMutation({
    mutationFn: (payload: any) => api.getInsights(payload),
    onSuccess: (data) => {
      const content = data.insights?.map((insight: any) => 
        `### ${insight.title}\n\n${insight.description}\n\n**Affected Services:** ${insight.affected_services.join(', ')}\n\n**Confidence:** ${(insight.confidence * 100).toFixed(0)}%\n\n**Suggested Action:** ${insight.suggested_action || 'N/A'}`
      ).join('\n\n---\n\n') || 'No insights available'

      setMessages(prev => [...prev, { role: 'assistant', content }])
      toast.success('Insights generated')
    },
  })

  const handleSend = () => {
    if (!input.trim()) return

    setMessages(prev => [...prev, { role: 'user', content: input }])
    setInput('')

    // Process based on selected action
    if (selectedAction === 'insights') {
      getInsightsMutation.mutate({
        service_ids: ['svc-1', 'svc-2', 'svc-3'],
        time_range: { start: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), end: new Date().toISOString() }
      })
    } else if (selectedAction === 'adapter') {
      // Mock adapter generation
      generateAdapterMutation.mutate({
        source_schema: { fields: [{ name: 'user_id', type: 'string' }] },
        target_schema: { fields: [{ name: 'id', type: 'string' }] },
        language: 'typescript',
        include_tests: true
      })
    }
  }

  return (
    <Layout 
      title="AI Assistant" 
      subtitle="Get AI-powered insights and code generation"
    >
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-12rem)]">
        {/* Actions Panel */}
        <Card className="lg:col-span-1">
          <h3 className="text-lg font-semibold text-white mb-4">Actions</h3>
          <div className="space-y-2">
            <button
              onClick={() => setSelectedAction('insights')}
              className={`w-full p-3 rounded-lg text-left transition-colors ${
                selectedAction === 'insights'
                  ? 'bg-primary-600 text-white'
                  : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
              }`}
            >
              <div className="font-medium">Get Insights</div>
              <div className="text-xs mt-1">Analyze services and get recommendations</div>
            </button>

            <button
              onClick={() => setSelectedAction('adapter')}
              className={`w-full p-3 rounded-lg text-left transition-colors ${
                selectedAction === 'adapter'
                  ? 'bg-primary-600 text-white'
                  : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
              }`}
            >
              <div className="font-medium">Generate Adapter</div>
              <div className="text-xs mt-1">Create transformation code between schemas</div>
            </button>

            <button
              onClick={() => setSelectedAction('explain')}
              className={`w-full p-3 rounded-lg text-left transition-colors ${
                selectedAction === 'explain'
                  ? 'bg-primary-600 text-white'
                  : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
              }`}
            >
              <div className="font-medium">Explain Anomaly</div>
              <div className="text-xs mt-1">Get AI explanation for detected anomalies</div>
            </button>
          </div>
        </Card>

        {/* Chat Panel */}
        <Card className="lg:col-span-3 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            {messages.length === 0 ? (
              <div className="text-center text-dark-400 py-12">
                Select an action and click "Run" to get started
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg ${
                    message.role === 'user'
                      ? 'bg-primary-600/20 border border-primary-500/30 ml-8'
                      : 'bg-dark-700/50 border border-dark-600 mr-8'
                  }`}
                >
                  <div className="text-xs text-dark-400 mb-1">
                    {message.role === 'user' ? 'You' : 'AI Assistant'}
                  </div>
                  <div className="text-white whitespace-pre-wrap">{message.content}</div>
                </div>
              ))
            )}
          </div>

          {/* Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type a message..."
              className="flex-1 px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <Button
              onClick={handleSend}
              disabled={generateAdapterMutation.isPending || getInsightsMutation.isPending}
            >
              {generateAdapterMutation.isPending || getInsightsMutation.isPending ? 'Running...' : 'Run'}
            </Button>
          </div>
        </Card>
      </div>
    </Layout>
  )
}
