import IncidentTimeline from '../components/IncidentTimeline'
import RecoveryPanel from '../components/RecoveryPanel'
import TestingPanel from '../components/TestingPanel'
import ApprovalPanel from '../components/ApprovalPanel'
import CodePatchViewer from '../components/CodePatchViewer'
import EvidenceVerificationPanel from '../components/EvidenceVerificationPanel'

import {
  AlertTriangle,
  Activity,
  Clock,
  Bot,
  FileText,
  Code,
  ShieldCheck,
  Terminal,
} from 'lucide-react'

function IncidentDetails({ onBack }: { onBack: () => void }) {
  return (
    <div className="space-y-7">

      {/* Back Button */}
      <button
        onClick={onBack}
        className="text-sm text-purple-400 hover:text-purple-300 mb-6"
      >
        ← Back to Incidents
      </button>

      {/* Incident Heading */}
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">
              Database Connection Failed
            </h1>

            <span className="bg-red-500/10 text-red-400 px-3 py-1 rounded-full text-xs">
              CRITICAL
            </span>
          </div>

          <p className="text-gray-400 mt-2">
            Incident INC-001 · Payment Service
          </p>
        </div>

        <span className="bg-yellow-500/10 text-yellow-400 px-4 py-2 rounded-lg text-sm">
          Investigating
        </span>
      </div>

      {/* Incident Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <AlertTriangle className="text-red-400" size={23} />
          <p className="text-gray-400 text-sm mt-4">Severity</p>
          <h2 className="text-white text-xl font-semibold mt-2">
            Critical
          </h2>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <Clock className="text-blue-400" size={23} />
          <p className="text-gray-400 text-sm mt-4">Detected</p>
          <h2 className="text-white text-xl font-semibold mt-2">
            10 minutes ago
          </h2>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <Activity className="text-orange-400" size={23} />
          <p className="text-gray-400 text-sm mt-4">Affected Service</p>
          <h2 className="text-white text-xl font-semibold mt-2">
            Payment API
          </h2>
        </div>

      </div>

      {/* Error Description */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6">

        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="text-red-400" size={21} />
          <h2 className="text-white font-semibold">
            Error Description
          </h2>
        </div>

        <p className="text-gray-400 text-sm leading-7">
          The Payment Service is unable to establish a connection
          with its database. Database connection attempts are failing,
          causing payment requests to return server errors.
        </p>

        <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-4 mt-5">
          <p className="text-red-300 text-sm font-mono">
            ERROR: Database connection refused.
          </p>
        </div>

      </div>

      {/* AI Root Cause Analysis */}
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

      {/* Application Logs */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6">

        <div className="flex items-center gap-3 mb-5">
          <Terminal className="text-orange-400" size={22} />
          <h2 className="text-white font-semibold">
            Application Logs
          </h2>
        </div>

        <div className="bg-[#080d18] rounded-lg p-5 font-mono text-xs space-y-3 overflow-x-auto">

          <p className="text-gray-500">
            [10:42:01] Starting Payment Service...
          </p>

          <p className="text-green-400">
            [10:42:02] Application server started.
          </p>

          <p className="text-gray-400">
            [10:42:03] Attempting database connection...
          </p>

          <p className="text-red-400">
            [10:42:04] ERROR: Connection refused.
          </p>

          <p className="text-red-400">
            [10:42:05] Database connection failed.
          </p>

          <p className="text-yellow-400">
            [10:42:06] Health check unsuccessful.
          </p>

        </div>

        <p className="text-xs text-gray-500 mt-3">
          Demonstration logs. Actual application logs will be collected
          by the backend.
        </p>

      </div>

      {/* Suggested Repair */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6">

        <div className="flex items-center gap-3 mb-5">
          <Code className="text-blue-400" size={22} />
          <h2 className="text-white font-semibold">
            Suggested Repair
          </h2>
        </div>

        <p className="text-gray-400 text-sm mb-4">
          AI-generated repair suggestions will appear here after
          the investigation is completed.
        </p>

        <div className="bg-[#080d18] rounded-lg p-5">
          <p className="text-gray-500 text-xs mb-3">
            REPAIR STATUS
          </p>

          <p className="text-yellow-400 text-sm">
            Waiting for investigation and patch generation.
          </p>
        </div>

      </div>

      {/* AI Code Patch Viewer */}
      <CodePatchViewer />

      {/* Human Approval */}
      <ApprovalPanel />

      {/* Automated Testing */}
      <TestingPanel />

      {/* Application Recovery */}
      <RecoveryPanel />

      {/* Evidence-Gated Repair Verification */}
      <EvidenceVerificationPanel />

      {/* Incident Report */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6">

        <div className="flex flex-wrap justify-between items-center gap-4">

          <div className="flex items-center gap-3">
            <FileText className="text-blue-400" size={22} />
            <h2 className="text-white font-semibold">
              Incident Report
            </h2>
          </div>

          <button
            onClick={() => {
              const report = `
AUTOSRE - INCIDENT REPORT

Incident ID: INC-001
Incident: Database Connection Failed
Service: Payment Service
Severity: Critical
Status: Investigating

ROOT CAUSE:
Possible incorrect database connection configuration
or unavailable database service.

ERROR:
Database connection refused.

SUGGESTED SOLUTION:
Verify database service status, connection configuration
and network accessibility.

TESTING:
Awaiting actual backend test results.

RECOVERY:
Awaiting actual health verification.

EVIDENCE VERIFICATION:
Awaiting actual reproduction, regression, security
and application health verification results.

DECISION:
UNVERIFIED - Evidence has not yet been collected.

NOTE:
This is a demonstration report.
              `

              const blob = new Blob([report], {
                type: 'text/plain',
              })

              const url = URL.createObjectURL(blob)
              const link = document.createElement('a')

              link.href = url
              link.download = 'AutoSRE-Incident-INC-001.txt'
              link.click()

              URL.revokeObjectURL(url)
            }}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm"
          >
            Download Report
          </button>

        </div>

        <p className="text-gray-400 text-sm mt-4">
          Download a summary of the incident, suspected root cause,
          suggested repair, testing and recovery status.
        </p>

      </div>

      {/* Incident Timeline */}
      <IncidentTimeline />

      <p className="text-gray-400 text-sm mt-4">
        A detailed incident report containing the root cause,
        repair actions, test results and recovery information
        will be generated here.
      </p>

    </div>
  )
}

export default IncidentDetails