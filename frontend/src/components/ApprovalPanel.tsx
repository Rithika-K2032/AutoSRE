import { useState } from 'react'
import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Lock,
  RotateCcw,
  UserCheck,
} from 'lucide-react'

function ApprovalPanel() {
  const [status, setStatus] = useState('Pending Approval')

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 space-y-5">

      {/* Heading */}
      <div className="flex items-center gap-3">
        <div className="bg-yellow-500/10 p-3 rounded-lg">
          <ShieldCheck className="text-yellow-400" size={24} />
        </div>

        <div>
          <h2 className="text-white font-semibold">
            Human Approval & Safety Gate
          </h2>
          <p className="text-gray-500 text-xs mt-1">
            Human review before candidate repair execution
          </p>
        </div>
      </div>

      {/* Approval warning */}
      <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-4">
        <div className="flex items-center gap-2 text-yellow-400 mb-2">
          <AlertTriangle size={18} />
          <span className="text-sm font-medium">
            Human Authorization Required
          </span>
        </div>

        <p className="text-gray-400 text-sm leading-6">
          AI-generated repairs are candidate changes, not confirmed
          solutions. Review the proposed patch and its risk before
          allowing execution.
        </p>
      </div>

      {/* Risk assessment */}
      <div className="bg-[#080d18] rounded-lg p-4 space-y-3">
        <h3 className="text-white text-sm font-medium">
          Risk Review
        </h3>

        <div className="flex items-center justify-between">
          <span className="text-gray-400 text-sm">
            Risk Level
          </span>
          <span className="text-yellow-400 text-xs bg-yellow-500/10 px-3 py-1 rounded-full">
            Not Evaluated
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-400 text-sm">
            Security Impact
          </span>
          <span className="text-gray-400 text-xs">
            Awaiting Analysis
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-400 text-sm">
            Regression Risk
          </span>
          <span className="text-gray-400 text-xs">
            Awaiting Tests
          </span>
        </div>
      </div>

      {/* Safety conditions */}
      <div className="space-y-3">
        <h3 className="text-white text-sm font-medium">
          Approval Conditions
        </h3>

        <div className="flex items-center gap-3 text-sm text-gray-400">
          <CheckCircle size={16} className="text-blue-400" />
          Review the AI-generated candidate patch
        </div>

        <div className="flex items-center gap-3 text-sm text-gray-400">
          <Lock size={16} className="text-blue-400" />
          Execute changes in an isolated environment
        </div>

        <div className="flex items-center gap-3 text-sm text-gray-400">
          <ShieldCheck size={16} className="text-blue-400" />
          Verify security and regression checks
        </div>

        <div className="flex items-center gap-3 text-sm text-gray-400">
          <UserCheck size={16} className="text-blue-400" />
          Require human approval for risky changes
        </div>
      </div>

      {/* Approval status */}
      <div className="bg-[#080d18] rounded-lg p-4 flex items-center justify-between">
        <span className="text-gray-400 text-sm">
          Approval Status
        </span>

        <span className={`text-sm font-medium ${
          status === 'Approved'
            ? 'text-green-400'
            : status === 'Rejected'
            ? 'text-red-400'
            : 'text-yellow-400'
        }`}>
          {status}
        </span>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setStatus('Approved')}
          disabled={status !== 'Pending Approval'}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm"
        >
          <CheckCircle size={17} />
          Approve
        </button>

        <button
          onClick={() => setStatus('Rejected')}
          disabled={status !== 'Pending Approval'}
          className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 disabled:opacity-40 disabled:cursor-not-allowed text-red-400 px-4 py-2 rounded-lg text-sm border border-red-500/20"
        >
          <XCircle size={17} />
          Reject
        </button>

        <button
          onClick={() => setStatus('Pending Approval')}
          className="flex items-center gap-2 text-gray-400 hover:text-white px-3 py-2 text-sm"
        >
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      {/* Important note */}
      <div className="border-t border-gray-800 pt-4">
        <p className="text-xs text-gray-500 leading-5">
          Demonstration interface only. Approval currently changes
          frontend state. Actual authorization, risk assessment,
          isolated execution and repair application will be handled
          by the backend.
        </p>
      </div>

    </div>
  )
}

export default ApprovalPanel