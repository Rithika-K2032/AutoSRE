import { useState } from 'react'
import {
  Code,
  CheckCircle,
  XCircle,
  GitBranch,
  ShieldAlert,
  AlertTriangle,
  FileCode,
} from 'lucide-react'

function CodePatchViewer() {
  const [decision, setDecision] = useState('pending')

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 space-y-5">

      {/* Heading */}
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div className="flex items-center gap-3">
          <div className="bg-blue-500/10 p-3 rounded-lg">
            <Code className="text-blue-400" size={24} />
          </div>

          <div>
            <h2 className="text-white font-semibold">
              AI-Generated Code Patch
            </h2>
            <p className="text-gray-500 text-xs mt-1">
              Review the candidate repair before verification
            </p>
          </div>
        </div>

        <span
          className={`text-xs px-3 py-1 rounded-full ${
            decision === 'approved'
              ? 'bg-green-500/10 text-green-400'
              : decision === 'rejected'
              ? 'bg-red-500/10 text-red-400'
              : 'bg-yellow-500/10 text-yellow-400'
          }`}
        >
          {decision === 'approved'
            ? 'Approved for Verification'
            : decision === 'rejected'
            ? 'Patch Rejected'
            : 'Candidate Patch - Awaiting Review'}
        </span>
      </div>

      {/* File information */}
      <div className="flex flex-wrap justify-between gap-3 border-b border-gray-800 pb-4">
        <div className="flex items-center gap-2 text-sm text-gray-300">
          <FileCode size={17} className="text-blue-400" />
          payment.py
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-500">
          <GitBranch size={15} />
          Candidate change
        </div>
      </div>

      {/* Original code */}
      <div>
        <p className="text-gray-400 text-sm mb-2">
          Original Code
        </p>

        <div className="bg-[#080d18] rounded-lg p-4 font-mono text-sm overflow-x-auto">
          <p className="text-gray-500">1</p>
          <p className="text-gray-300">
            def calculate_total(price, quantity):
          </p>
          <p className="text-red-400">
            2 &nbsp;&nbsp;&nbsp; return price + quantity
          </p>
        </div>
      </div>

      {/* Candidate patch */}
      <div>
        <p className="text-gray-400 text-sm mb-2">
          Candidate Patch
        </p>

        <div className="bg-[#080d18] rounded-lg p-4 font-mono text-sm overflow-x-auto">
          <p className="text-gray-500">1</p>
          <p className="text-gray-300">
            def calculate_total(price, quantity):
          </p>
          <p className="text-green-400">
            2 &nbsp;&nbsp;&nbsp; return price * quantity
          </p>
        </div>
      </div>

      {/* Explanation */}
      <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4">
        <h3 className="text-blue-400 text-sm font-medium mb-2">
          AI Patch Explanation
        </h3>

        <p className="text-gray-400 text-sm leading-6">
          The candidate changes the calculation from addition to
          multiplication. This is appropriate only if the intended
          operation is price multiplied by quantity. The actual
          application requirements must be checked before accepting
          this change.
        </p>
      </div>

      {/* Risk assessment */}
      <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-4 space-y-2">
        <div className="flex items-center gap-2">
          <ShieldAlert size={18} className="text-yellow-400" />
          <h3 className="text-yellow-400 text-sm font-medium">
            Patch Risk Assessment
          </h3>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-300">
          <AlertTriangle size={15} className="text-yellow-400" />
          Risk level: Not evaluated
        </div>

        <p className="text-gray-500 text-xs leading-5">
          Risk assessment, repository context and compatibility checks
          will be provided by the backend after Gemini analysis.
        </p>
      </div>

      {/* Verification */}
      <div className="bg-purple-500/5 border border-purple-500/20 rounded-lg p-4">
        <h3 className="text-purple-400 text-sm font-medium mb-2">
          Evidence-Gated Approval
        </h3>

        <p className="text-gray-400 text-sm leading-6">
          Approval does not mean the repair is successful. The backend
          must apply the candidate in an isolated environment and run
          reproduction, regression, security, contract and health checks.
          Only sufficient passing evidence can produce ACCEPT.
        </p>
      </div>

      {/* Buttons */}
      <div className="flex flex-wrap gap-3 pt-2">
        <button
          onClick={() => setDecision('approved')}
          disabled={decision === 'approved'}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm"
        >
          <CheckCircle size={17} />
          Approve Candidate
        </button>

        <button
          onClick={() => setDecision('rejected')}
          disabled={decision === 'rejected'}
          className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 disabled:opacity-50 text-red-400 px-4 py-2 rounded-lg text-sm border border-red-500/20"
        >
          <XCircle size={17} />
          Reject Candidate
        </button>

        <button
          onClick={() => setDecision('pending')}
          className="text-gray-400 hover:text-white px-3 py-2 text-sm"
        >
          Reset
        </button>
      </div>

      {/* Notice */}
      <p className="text-xs text-gray-500 border-t border-gray-800 pt-4">
        Demonstration patch only. Buttons currently update frontend state.
        Gemini-generated patches, risk assessment, approval actions and
        patch application will be connected to the backend.
      </p>

    </div>
  )
}

export default CodePatchViewer