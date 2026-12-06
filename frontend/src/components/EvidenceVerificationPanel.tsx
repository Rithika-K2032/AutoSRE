import {
  ShieldCheck,
  FlaskConical,
  Bug,
  RefreshCw,
  Lock,
  Activity,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from 'lucide-react'

const verificationStages = [
  {
    title: 'Original Failure Reproduction',
    description:
      'Reproduce the reported failure before applying any code changes.',
    icon: Bug,
    status: 'Pending',
  },
  {
    title: 'Candidate Patch Validation',
    description:
      'Apply the proposed AI-generated patch in an isolated workspace.',
    icon: ShieldCheck,
    status: 'Pending',
  },
  {
    title: 'Reproduction Test Replay',
    description:
      'Execute the same reproduction test after applying the patch.',
    icon: RefreshCw,
    status: 'Pending',
  },
  {
    title: 'Regression Testing',
    description:
      'Verify that existing application functionality remains intact.',
    icon: FlaskConical,
    status: 'Pending',
  },
  {
    title: 'Security and Contract Checks',
    description:
      'Validate security requirements and project-specific contracts.',
    icon: Lock,
    status: 'Pending',
  },
  {
    title: 'Application Health Verification',
    description:
      'Check whether the application has successfully recovered.',
    icon: Activity,
    status: 'Pending',
  },
]

function EvidenceVerificationPanel() {
  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 space-y-6">

      {/* Header */}
      <div className="flex items-center gap-3">

        <div className="bg-blue-500/10 p-3 rounded-lg">
          <ShieldCheck size={25} className="text-blue-400" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-white">
            Evidence-Gated Repair
          </h2>

          <p className="text-sm text-gray-400">
            Reproduce, repair, test and verify.
          </p>
        </div>

      </div>

      {/* Decision Status */}
      <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-5">

        <div className="flex items-center gap-3">

          <AlertTriangle className="text-yellow-400" size={23} />

          <div>
            <h3 className="font-semibold text-yellow-400">
              UNVERIFIED
            </h3>

            <p className="text-sm text-gray-400 mt-1">
              Verification evidence has not yet been collected.
            </p>
          </div>

        </div>

      </div>

      {/* Verification Stages */}
      <div>
        <h3 className="text-white font-semibold mb-4">
          Verification Pipeline
        </h3>

        <div className="space-y-3">

          {verificationStages.map((stage, index) => {

            const Icon = stage.icon

            return (
              <div
                key={stage.title}
                className="flex items-start gap-4 bg-gray-900 border border-gray-800 rounded-lg p-4"
              >

                <div className="bg-blue-500/10 p-3 rounded-lg">
                  <Icon size={21} className="text-blue-400" />
                </div>

                <div className="flex-1">

                  <div className="flex flex-wrap justify-between gap-2">

                    <h4 className="text-white font-medium">
                      {index + 1}. {stage.title}
                    </h4>

                    <span className="text-xs text-gray-500">
                      {stage.status}
                    </span>

                  </div>

                  <p className="text-sm text-gray-400 mt-2">
                    {stage.description}
                  </p>

                </div>

              </div>
            )
          })}

        </div>
      </div>

      {/* Final Decisions */}
      <div>
        <h3 className="text-white font-semibold mb-4">
          Repair Decision
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

          <div className="border border-green-500/20 bg-green-500/5 rounded-lg p-4">
            <CheckCircle className="text-green-400 mb-2" size={22} />
            <h4 className="text-green-400 font-semibold">ACCEPT</h4>
            <p className="text-xs text-gray-400 mt-2">
              All required verification checks pass.
            </p>
          </div>

          <div className="border border-red-500/20 bg-red-500/5 rounded-lg p-4">
            <XCircle className="text-red-400 mb-2" size={22} />
            <h4 className="text-red-400 font-semibold">REJECT</h4>
            <p className="text-xs text-gray-400 mt-2">
              A required test or invariant fails.
            </p>
          </div>

          <div className="border border-yellow-500/20 bg-yellow-500/5 rounded-lg p-4">
            <AlertTriangle className="text-yellow-400 mb-2" size={22} />
            <h4 className="text-yellow-400 font-semibold">UNVERIFIED</h4>
            <p className="text-xs text-gray-400 mt-2">
              Evidence is missing or insufficient.
            </p>
          </div>

        </div>
      </div>

      <p className="text-xs text-gray-500">
        Demonstration interface: verification statuses will be populated
        from actual backend test results.
      </p>

    </div>
  )
}

export default EvidenceVerificationPanel