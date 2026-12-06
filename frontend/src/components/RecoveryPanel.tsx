import { useState } from 'react'
import {
  Server,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Activity,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react'

function RecoveryPanel() {
  const [status, setStatus] = useState('Recovery Pending')

  const handleRecovery = () => {
    setStatus('Recovery Initiated')
  }

  const handleRollback = () => {
    setStatus('Rollback Requested')
  }

  const handleReset = () => {
    setStatus('Recovery Pending')
  }

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 space-y-5">

      {/* Heading */}
      <div className="flex items-center gap-3">
        <div className="bg-blue-500/10 p-3 rounded-lg">
          <Server className="text-blue-400" size={24} />
        </div>

        <div>
          <h2 className="text-white font-semibold">
            Application Recovery & Rollback
          </h2>
          <p className="text-gray-500 text-xs mt-1">
            Restore and verify application health
          </p>
        </div>
      </div>

      {/* Recovery information */}
      <div className="bg-[#080d18] rounded-lg p-4 space-y-4">

        <div className="flex justify-between gap-3">
          <span className="text-gray-400 text-sm">
            Application Status
          </span>
          <span className="text-yellow-400 text-sm">
            Awaiting Verification
          </span>
        </div>

        <div className="flex justify-between gap-3">
          <span className="text-gray-400 text-sm">
            Health Check
          </span>
          <span className="text-gray-300 text-sm">
            Not Verified
          </span>
        </div>

        <div className="flex justify-between gap-3">
          <span className="text-gray-400 text-sm">
            Recovery Status
          </span>
          <span className="text-yellow-400 text-sm">
            {status}
          </span>
        </div>

        <div className="flex justify-between gap-3">
          <span className="text-gray-400 text-sm">
            Rollback Status
          </span>
          <span className="text-gray-300 text-sm">
            Not Required
          </span>
        </div>

      </div>

      {/* Recovery verification */}
      <div className="bg-green-500/5 border border-green-500/20 rounded-lg p-4 space-y-3">

        <div className="flex items-center gap-2">
          <ShieldCheck className="text-green-400" size={19} />
          <h3 className="text-green-400 text-sm font-medium">
            Recovery Verification
          </h3>
        </div>

        <div className="flex items-center gap-3 text-sm text-gray-400">
          <CheckCircle size={16} className="text-gray-500" />
          Original failure reproduction
        </div>

        <div className="flex items-center gap-3 text-sm text-gray-400">
          <CheckCircle size={16} className="text-gray-500" />
          Reproduction test replay
        </div>

        <div className="flex items-center gap-3 text-sm text-gray-400">
          <CheckCircle size={16} className="text-gray-500" />
          Regression and security checks
        </div>

        <div className="flex items-center gap-3 text-sm text-gray-400">
          <Activity size={16} className="text-gray-500" />
          Application health verification
        </div>

        <p className="text-xs text-gray-500">
          All checks are awaiting actual backend verification results.
        </p>

      </div>

      {/* Recovery explanation */}
      <div className="flex items-start gap-3 bg-blue-500/5 border border-blue-500/20 rounded-lg p-4">
        <Activity className="text-blue-400 mt-1" size={18} />

        <p className="text-gray-400 text-sm leading-6">
          AutoSRE verifies application health after applying a candidate
          repair. A repair is accepted only when the required tests pass
          and the application successfully recovers.
        </p>
      </div>

      {/* Recovery buttons */}
      <div className="flex flex-wrap gap-3">

        <button
          onClick={handleRecovery}
          disabled={status !== 'Recovery Pending'}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm"
        >
          <RefreshCw size={17} />
          Initiate Recovery
        </button>

        <button
          onClick={handleRollback}
          disabled={status === 'Rollback Requested'}
          className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 disabled:opacity-40 text-red-400 px-4 py-2 rounded-lg text-sm border border-red-500/20"
        >
          <RotateCcw size={17} />
          Request Rollback
        </button>

        <button
          onClick={handleReset}
          className="flex items-center gap-2 text-gray-400 hover:text-white px-3 py-2 text-sm"
        >
          <RefreshCw size={15} />
          Reset
        </button>

      </div>

      {/* Status messages */}
      {status === 'Recovery Initiated' && (
        <p className="text-yellow-400 text-sm flex items-center gap-2">
          <AlertTriangle size={16} />
          Recovery requested. Actual execution is awaiting backend integration.
        </p>
      )}

      {status === 'Rollback Requested' && (
        <p className="text-red-400 text-sm flex items-center gap-2">
          <XCircle size={16} />
          Rollback requested. No actual rollback has been executed.
        </p>
      )}

      {/* Demo notice */}
      <p className="text-xs text-gray-500 border-t border-gray-800 pt-4">
        Demonstration interface only. Actual recovery, health checks and
        rollback execution will be controlled by the backend.
      </p>

    </div>
  )
}

export default RecoveryPanel