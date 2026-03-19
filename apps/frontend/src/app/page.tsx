'use client'

import Layout from '@/components/layout/Layout'
import { redirect } from 'next/navigation'
import { useEffect } from 'react'

export default function Home() {
  useEffect(() => {
    redirect('/dashboard')
  }, [])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-white">Redirecting...</h1>
      </div>
    </div>
  )
}
