import { useState } from 'react'
import {
  FlaskConical,
  CheckCircle,
  XCircle,
  Clock,
  Play,
  Bug,
  RefreshCw,
  ShieldCheck,
  Lock,
  Activity,
  AlertTriangle,
} from 'lucide-react'

const verificationStages = [
  {
    name: 'Original Failure Reproduction',
    description:
      'Reproduce the original incident before making any code changes.',
    icon: Bug,
  },
  {
    name: 'Candidate Patch Validation',
    description:
      'Apply the AI-generated candidate patch in an isolated environment.',
    icon: ShieldCheck,
  },
  {
    name: 'Reproduction Test Replay',
    description:
      'Run the same reproduction test again after applying the patch.',
    icon: RefreshCw,
  },
  {
    name: 'Regression Testing',
    description:
      'Check that existing application functionality still works.',
    icon: FlaskConical,
  },
  {
    name: 'Security and Contract Checks',
    description:
      'Verify security requirements and project-specific contracts.',
    icon: Lock,
  },
  {
    name: 'Application Health Verification',
    description:
      'Confirm that the application has successfully recovered.',
    icon: Activity,
  },
]

function TestingPanel() {
  const [started, setStarted] = useState(false)

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 space-y-6">

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="bg-green-500/10 p-3 rounded-lg">
          <FlaskConical className="text-green-400" size={24} />
        </div>

        <div>
          <h2 className="text-white font-semibold">
            Automated Verification Pipeline
          </h2>
          <p className="text-gray-500 text-xs mt-1">
            Reproduce, repair, replay and verify
          </p>
        </div>
      </div>

      {/* Verification Status */}
      <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <AlertTriangle className="text-yellow-400" size={22} />

          <div>
            <h3 className="text-yellow-400 font-semibold text-sm">
              UNVERIFIED
            </h3>

            <p className="text-gray-400 text-xs mt-1">
              No actual verification evidence has been collected yet.
            </p>
          </div>
        </div>
      </div>

      {/* Verification Pipeline */}
      <div>
        <h3 className="text-white font-medium text-sm mb-4">
          Verification Stages
        </h3>

        <div className="space-y-3">

          {verificationStages.map((stage, index) => {
            const Icon = stage.icon

            return (
              <div
                key={stage.name}
                className="flex items-start gap-4 bg-[#080d18] border border-gray-800 rounded-lg p-4"
              >
                <div className="bg-blue-500/10 p-3 rounded-lg">
                  <Icon
                    size={21}
                    className="text-blue-400"
                  />
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap justify-between gap-2">
                    <h4 className="text-white text-sm font-medium">
                      {index + 1}. {stage.name}
                    </h4>

                    <span className="flex items-center gap-1 text-yellow-400 text-xs">
                      <Clock size={13} />
                      Pending
                    </span>
                  </div>

                  <p className="text-gray-400 text-xs mt-2 leading-5">
                    {stage.description}
                  </p>
                </div>
              </div>
            )
          })}

        </div>
      </div>

      {/* Run Verification */}
      <button
        onClick={() => setStarted(true)}
        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-5 py-3 rounded-lg text-sm font-medium transition"
      >
        <Play size={17} />
        Request Verification
      </button>

      {started && (
        <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4">
          <p className="text-blue-400 text-sm font-medium">
            Verification interface activated
          </p>

          <p className="text-gray-400 text-xs mt-2">
            Demo mode: actual reproduction tests, regression tests,
            security checks and health verification will execute
            through the backend after integration.
          </p>
        </div>
      )}

      {/* Final Decision */}
      <div>
        <h3 className="text-white font-medium text-sm mb-4">
          Evidence-Based Repair Decision
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

          <div className="bg-green-500/5 border border-green-500/20 rounded-lg p-4">
            <CheckCircle className="text-green-400 mb-2" size={22} />

            <h4 className="text-green-400 font-semibold text-sm">
              ACCEPT
            </h4>

            <p className="text-gray-400 text-xs mt-2 leading-5">
              Original failure reproduced, same test passes after
              repair, and all required checks pass.
            </p>
          </div>

          <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-4">
            <XCircle className="text-red-400 mb-2" size={22} />

            <h4 className="text-red-400 font-semibold text-sm">
              REJECT
            </h4>

            <p className="text-gray-400 text-xs mt-2 leading-5">
              Original failure remains or a required regression,
              security or contract check fails.
            </p>
          </div>

          <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-4">
            <AlertTriangle className="text-yellow-400 mb-2" size={22} />

            <h4 className="text-yellow-400 font-semibold text-sm">
              UNVERIFIED
            </h4>

            <p className="text-gray-400 text-xs mt-2 leading-5">
              Required evidence is missing, unavailable or
              insufficient to make a decision.
            </p>
          </div>

        </div>
      </div>

      {/* Important Note */}
      <p className="text-gray-500 text-xs leading-5">
        AutoSRE accepts a repair only when the original failure is
        reproduced, the same test passes after repair, required
        regression and security checks pass, and application
        recovery is verified. Missing evidence results in UNVERIFIED.
      </p>

    </div>
  )
}

export default TestingPanel