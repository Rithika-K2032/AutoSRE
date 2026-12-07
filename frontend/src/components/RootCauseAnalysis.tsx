
import { Bot, ShieldCheck } from 'lucide-react'

function RootCauseAnalysis() {
  return (
    <div className="bg-[#111827] border border-purple-500/30 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="bg-purple-500/10 p-3 rounded-lg">
          <Bot className="text-purple-400" size={24} />
        </div>

        <div>
          <h2 className="text-white font-semibold">
            AI Root Cause Analysis
          </h2>
          <p className="text-gray-500 text-xs mt-1">
            AI-powered incident investigation
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-wider">
            Suspected Root Cause
          </p>

          <p className="text-white text-sm mt-2">
            The application may be using an incorrect database
            connection configuration or the database service
            may be unavailable.
          </p>
        </div>

        <div>
          <p className="text-gray-500 text-xs uppercase tracking-wider">
            Suggested Solution
          </p>

          <p className="text-gray-300 text-sm mt-2">
            Verify the database service status, connection
            configuration and network accessibility before
            applying any repair.
          </p>
        </div>

        <div className="flex items-center gap-2 text-purple-400 text-sm pt-2">
          <ShieldCheck size={17} />
          Root cause requires verification
        </div>

        <p className="text-xs text-gray-500">
          Demonstration content: actual Gemini analysis will appear
          after backend integration.
        </p>
      </div>
    </div>
  )
}

export default RootCauseAnalysis
