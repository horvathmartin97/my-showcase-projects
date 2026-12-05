import { useEffect } from 'react'
import { Link } from 'react-router'
import { Card } from '../components/ui'

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page not found · Break Tracker'
  }, [])
  return (
    <Card className="mx-auto max-w-xl text-center">
      <h1 className="mb-2 text-2xl font-bold">Page not found</h1>
      <p className="mb-4 text-slate-600 dark:text-slate-300">This address does not exist in Break Tracker.</p>
      <Link to="/" className="font-medium text-teal-700 underline underline-offset-4 dark:text-teal-400">
        Back to the tracker
      </Link>
    </Card>
  )
}
