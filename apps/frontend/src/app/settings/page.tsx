'use client'

import Layout from '@/components/layout/Layout'
import { Card, Button } from '@/components/ui'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const [mockDb, setMockDb] = useState(
    typeof window !== 'undefined' ? localStorage.getItem('mock_db') === 'true' : true
  )

  const handleSave = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('mock_db', String(mockDb))
    }
    toast.success('Settings saved. Refresh the page to apply changes.')
  }

  const handleClearData = () => {
    if (typeof window !== 'undefined') {
      localStorage.clear()
    }
    toast.success('Local data cleared')
  }

  return (
    <Layout 
      title="Settings" 
      subtitle="Configure your APIronAI instance"
    >
      <div className="max-w-2xl space-y-6">
        {/* Mock Database Settings */}
        <Card title="Mock Database">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-white font-medium">Enable Mock Mode</h4>
                <p className="text-sm text-dark-400 mt-1">
                  Use in-memory mock data instead of connecting to real databases
                </p>
              </div>
              <button
                onClick={() => setMockDb(!mockDb)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  mockDb ? 'bg-primary-600' : 'bg-dark-600'
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                    mockDb ? 'left-7' : 'left-1'
                  }`}
                />
              </button>
            </div>

            {mockDb && (
              <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-sm text-yellow-400">
                Mock mode is enabled. All data is stored in memory and will be lost on refresh.
              </div>
            )}
          </div>
        </Card>

        {/* Data Management */}
        <Card title="Data Management">
          <div className="space-y-4">
            <div>
              <h4 className="text-white font-medium mb-2">Clear Local Data</h4>
              <p className="text-sm text-dark-400 mb-3">
                Remove all locally stored data including user preferences and cached responses
              </p>
              <Button variant="outline" onClick={handleClearData}>
                Clear Local Data
              </Button>
            </div>
          </div>
        </Card>

        {/* API Configuration */}
        <Card title="API Configuration">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                API Base URL
              </label>
              <input
                type="text"
                defaultValue={process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}
                className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                readOnly
              />
              <p className="text-xs text-dark-400 mt-1">
                Set via NEXT_PUBLIC_API_URL environment variable
              </p>
            </div>
          </div>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave}>
            Save Changes
          </Button>
        </div>

        {/* About */}
        <Card>
          <div className="text-center text-sm text-dark-400">
            <p className="text-white font-medium">APIronAI</p>
            <p className="mt-1">Version 0.1.0</p>
            <p className="mt-2">
              Native API Observability & Integration Intelligence Platform
            </p>
          </div>
        </Card>
      </div>
    </Layout>
  )
}
