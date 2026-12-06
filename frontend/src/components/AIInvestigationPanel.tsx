import {
  Bot,
  FileSearch,
  BrainCircuit,
  Code2,
  ShieldCheck,
  FlaskConical,
  Activity,
  Lock,
} from 'lucide-react'

const investigationSteps = [
  {
    title: 'Collect Application Context',
    description: 'Collect application logs, error messages and relevant source code.',
    icon: FileSearch,
  },
  {
    title: 'LLM Root Cause Analysis',
    description: 'Gemini analyses the collected context to identify the likely cause.',
    icon: BrainCircuit,
  },
  {
    title: 'AI Code Repair',
    description: 'The LLM proposes a code patch to address the identified issue.',
    icon: Code2,
  },
  {
    title: 'Risk Assessment',
    description: 'Evaluate the proposed changes before allowing execution.',
    icon: ShieldCheck,
  },
  {
    title: 'Automated Testing',
    description: 'Run tests to check whether the proposed repair works.',
    icon: FlaskConical,
  },
  {
    title: 'Recovery Verification',
    description: 'Check application health after the repair.',
    icon: Activity,
  },
]

function AIInvestigationPanel() {
  return (
    <div className="rounded-xl border border-gray-800 bg-[#111827] p-6 space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-purple-600/20 p-3">
            <Bot size={25} className="text-purple-400" />
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">
              AI Investigation Engine
            </h2>

            <p className="text-sm text-gray-400">
              LLM-powered incident analysis and recovery workflow
            </p>
          </div>
        </div>

        <span className="flex items-center gap-2 rounded-full bg-yellow-500/10 px-3 py-2 text-xs text-yellow-400">
          <Lock size={14} />
          Backend Integration Pending
        </span>

      </div>

      {/* Workflow */}
      <div className="space-y-4">

        {investigationSteps.map((step, index) => {
          const Icon = step.icon

          return (
            <div
              key={step.title}
              className="flex items-start gap-4 rounded-lg border border-gray-800 bg-gray-900/70 p-4"
            >

              <div className="rounded-lg bg-purple-500/10 p-3">
                <Icon size={21} className="text-purple-400" />
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold text-white">
                    {index + 1}. {step.title}
                  </h3>

                  <span className="text-xs text-gray-500">
                    Awaiting integration
                  </span>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-gray-400">
                  {step.description}
                </p>
              </div>

            </div>
          )
        })}

      </div>

      {/* LLM Information */}
      <div className="rounded-lg border border-purple-500/20 bg-purple-500/5 p-4">

        <div className="flex items-center gap-2">
          <BrainCircuit size={19} className="text-purple-400" />

          <h3 className="font-semibold text-white">
            LLM Intelligence
          </h3>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-gray-400">
          AutoSRE uses Gemini to understand application failures,
          analyse technical context, identify likely root causes
          and generate suggested code repairs.
        </p>

        <p className="mt-2 text-xs text-yellow-400">
          Live Gemini results will appear here after backend integration.
        </p>

      </div>

    </div>
  )
}

export default AIInvestigationPanel