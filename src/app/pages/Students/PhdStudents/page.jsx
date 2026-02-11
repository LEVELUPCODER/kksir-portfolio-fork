"use client"
import { useEffect } from "react"
import { useRouter } from "next/navigation"

// Redirect to unified Students page with PhD tab
const PhdStudents = () => {
  const router = useRouter()
  
  useEffect(() => {
    router.replace('/pages/Students?tab=phd')
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="w-16 h-16 border-4 border-[#0891B2] border-t-transparent rounded-full animate-spin"></div>
    </div>
  )
}

export default PhdStudents
