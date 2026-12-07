
import { useState } from 'react'
import {
  ArrowLeft,
  AlertTriangle,
  Bot,
  Code,
  ShieldCheck,
  Play,
  CheckCircle,
  FileText,
  Loader2,
} from 'lucide-react'

import type { Incident } from './Incidents'
import apiRequest from '../services/api'

type ApiResult = Record<string, any>

function IncidentDetails({
  incident,
  onBack,
}: {
  incident: Incident
  onBack: () => void
}) {
  const [investigation, setInvestigation] = useState<ApiResult | null>(null)
  const [repair, setRepair] = useState<ApiResult | null>(null)
  const [repairId, setRepairId] = useState('')
  const [verification, setVerification] = useState<ApiResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const runAction = async (
    action: () => Promise<void>,
    successMessage: string
  ) => {
    setBusy(true)
    setError('')
    setMessage('')

    try {
      await action()
      setMessage(successMessage)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  const investigate = () =>
    runAction(async () => {
      const result = await apiRequest<ApiResult>(
        `/incidents/${incident.id}/investigate`,
        { method: 'POST' }
      )
      setInvestigation(result)
    }, 'AI investigation completed.')

  const generateRepair = () =>
    runAction(async () => {
      const result = await apiRequest<ApiResult>(
        `/incidents/${incident.id}/repair`,
        { method: 'POST' }
      )

      setRepair(result)
      setRepairId(result.repair_id || '')
      setVerification(null)
    }, 'Repair generated and validated.')

  const approveRepair = () =>
    runAction(async () => {
      if (!repairId) throw new Error('Generate a repair first.')

      const result = await apiRequest<ApiResult>(
        `/repairs/${repairId}/approve`,
        { method: 'POST' }
      )

      setRepair((previous) => ({ ...previous, ...result }))
    }, 'Repair approved.')

  const applyRepair = () =>
    runAction(async () => {
      if (!repairId) throw new Error('Generate a repair first.')

      const result = await apiRequest<ApiResult>(
        `/repairs/${repairId}/apply`,
        { method: 'POST' }
      )

      setRepair((previous) => ({ ...previous, ...result }))
    }, 'Repair applied in isolated workspace.')

  const verifyRepair = () =>
    runAction(async () => {
      if (!repairId) throw new Error('Generate a repair first.')

      const result = await apiRequest<ApiResult>(
        `/repairs/${repairId}/verify`,
        { method: 'POST' }
      )

      setVerification(result)
      setRepair((previous) => ({ ...previous, ...result }))
    }, 'Repair verification finished.')

  const downloadReport = () => {
    const report = `
AUTOSRE INCIDENT REPORT

Incident ID: ${incident.id}
Title: ${incident.title}
Status: ${incident.status}
Reproduction: ${incident.reproduction_status || 'Not available'}

Error:
${incident.error_message}

Investigation:
${investigation?.summary || 'Not performed in this session.'}

Repair:
${repair?.explanation || 'Not generated in this session.'}

Verification:
${verification?.verification_result || 'Not verified in this session.'}
`

    const blob = new Blob([report], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `AutoSRE-Incident-${incident.id}.txt`
    link.click()

    URL.revokeObjectURL(url)
  }

  const showData = (data: ApiResult | null) =>
    data ? (
      <pre className="bg-[#080d18] text-gray-300 text-xs p-4 rounded-lg overflow-x-auto whitespace-pre-wrap">
        {JSON.stringify(data, null, 2)}
      </pre>
    ) : (
      <p className="text-gray-500 text-sm">
        No result yet. Run the action above.
      </p>
    )

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-purple-400 hover:text-purple-300"
      >
        <ArrowLeft size={18} />
        Back to Incidents
      </button>

      <div>
        <p className="text-purple-400 text-sm">Incident Details</p>
        <h1 className="text-white text-2xl font-bold mt-1">
          {incident.title}
        </h1>
        <p className="text-gray-500 text-xs mt-2 break-all">
          Incident ID: {incident.id}
        </p>
      </div>

      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-red-400">
          <AlertTriangle size={20} />
          <h2 className="font-semibold text-white">Incident Information</h2>
        </div>

        <p className="text-gray-300 text-sm">{incident.error_message}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <p className="text-gray-400">
            Status: <span className="text-white">{incident.status}</span>
          </p>
          <p className="text-gray-400">
            Reproduction:{' '}
            <span className="text-white">
              {incident.reproduction_status || 'Not available'}
            </span>
          </p>
          <p className="text-gray-400 break-all">
            Project: <span className="text-white">{incident.project_id}</span>
          </p>
          <p className="text-gray-400 break-all">
            Commit: <span className="text-white">{incident.commit_sha || 'Not available'}</span>
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-950/40 border border-red-800 text-red-300 rounded-lg p-4 text-sm">
          {error}
        </div>
      )}

      {message && (
        <div className="bg-green-950/30 border border-green-800 text-green-300 rounded-lg p-4 text-sm">
          {message}
        </div>
      )}

      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Bot className="text-purple-400" size={22} />
          <h2 className="text-white font-semibold">AI Root Cause Investigation</h2>
        </div>

        <p className="text-gray-400 text-sm">
          Ask Gemini to investigate the incident using the available source
          code and test evidence.
        </p>

        <button
          onClick={investigate}
          disabled={busy}
          className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-sm"
        >
          {busy ? 'Please wait...' : 'Run AI Investigation'}
        </button>

        {investigation && (
          <div className="space-y-3">
            <h3 className="text-white text-sm font-semibold">
              Investigation Result
            </h3>
            <p className="text-gray-300 text-sm">
              {investigation.summary}
            </p>
            {showData(investigation)}
          </div>
        )}
      </div>

      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Code className="text-blue-400" size={22} />
          <h2 className="text-white font-semibold">AI Repair Generation</h2>
        </div>

        <p className="text-gray-400 text-sm">
          Generate and validate a candidate code patch using the investigation.
        </p>

        <button
          onClick={generateRepair}
          disabled={busy || !investigation}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white px-5 py-2 rounded-lg text-sm"
        >
          Generate Repair
        </button>

        {repair && (
          <div className="space-y-3">
            <div className="text-sm text-gray-300">
              <p>Validation: {repair.validation_status || 'Not available'}</p>
              <p>Risk: {repair.risk_level || 'Not available'}</p>
              <p>Approval: {repair.approval_status || 'Not available'}</p>
              <p>Repair ID: {repairId}</p>
            </div>
            <p className="text-gray-300 text-sm">{repair.explanation}</p>
            {repair.patch && (
              <pre className="bg-[#080d18] text-green-300 text-xs p-4 rounded-lg overflow-x-auto whitespace-pre-wrap">
                {repair.patch}
              </pre>
            )}
            {showData(repair)}
          </div>
        )}
      </div>

      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-green-400" size={22} />
          <h2 className="text-white font-semibold">Human Approval</h2>
        </div>

        <p className="text-gray-400 text-sm">
          Review the generated repair before allowing it to be applied.
        </p>

        <button
          onClick={approveRepair}
          disabled={busy || !repairId || repair?.approval_status === 'approved'}
          className="bg-green-700 hover:bg-green-600 disabled:opacity-40 text-white px-5 py-2 rounded-lg text-sm"
        >
          Approve Repair
        </button>
      </div>

      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Play className="text-orange-400" size={22} />
          <h2 className="text-white font-semibold">Apply Repair</h2>
        </div>

        <p className="text-gray-400 text-sm">
          Apply the approved patch in the isolated workspace. The original
          repository is not modified by this action.
        </p>

        <button
          onClick={applyRepair}
          disabled={busy || !repairId || repair?.approval_status !== 'approved' || repair?.status === 'applied_in_isolated_workspace'}
          className="bg-orange-600 hover:bg-orange-500 disabled:opacity-40 text-white px-5 py-2 rounded-lg text-sm"
        >
          Apply Approved Repair
        </button>
      </div>

      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <CheckCircle className="text-green-400" size={22} />
          <h2 className="text-white font-semibold">Automated Verification</h2>
        </div>

        <p className="text-gray-400 text-sm">
          Run the test suite against the repaired isolated workspace.
        </p>

        <button
          onClick={verifyRepair}
          disabled={busy || !repairId || repair?.status !== 'applied_in_isolated_workspace'}
          className="bg-green-700 hover:bg-green-600 disabled:opacity-40 text-white px-5 py-2 rounded-lg text-sm"
        >
          Verify Repair
        </button>

        {verification && (
          <div className="space-y-3">
            <p className={`font-semibold text-lg ${
              verification.verification_result === 'PASSED'
                ? 'text-green-400'
                : 'text-red-400'
            }`}>
              {verification.verification_result || 'Verification completed'}
            </p>
            {showData(verification)}
          </div>
        )}
      </div>

      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-3">
          <FileText className="text-blue-400" size={22} />
          <h2 className="text-white font-semibold">Incident Report</h2>
        </div>

        <button
          onClick={downloadReport}
          className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-lg text-sm"
        >
          Download Report
        </button>
      </div>

      {busy && (
        <p className="text-gray-400 text-sm flex items-center gap-2">
          <Loader2 size={16} className="animate-spin" />
          Communicating with AutoSRE backend...
        </p>
      )}
    </div>
  )
}

export default IncidentDetails
