import {
  CircleCheck,
  Clock,
  Activity,
  Bot,
  Code,
  ShieldCheck,
  FlaskConical,
  Server,
  Search,
  GitBranch,
  RotateCcw,
} from 'lucide-react'

function IncidentTimeline() {
  const events = [
    {
      title: '1. Failure Detection',
      description: 'Application failure detected and incident created.',
      time: 'Sample Event',
      icon: Activity,
      color: 'text-red-400',
      status: 'Detected',
    },
    {
      title: '2. Evidence Collection',
      description: 'Application logs, source code and project context collected.',
      time: 'Sample Event',
      icon: Search,
      color: 'text-blue-400',
      status: 'Collected',
    },
    {
      title: '3. Failure Reproduction',
      description: 'Original failure must be reproduced before attempting repair.',
      time: 'Awaiting',
      icon: GitBranch,
      color: 'text-yellow-400',
      status: 'Pending',
    },
    {
      title: '4. Gemini Root Cause Analysis',
      description: 'LLM analyses logs, stack traces and source code.',
      time: 'Awaiting',
      icon: Bot,
      color: 'text-purple-400',
      status: 'Pending',
    },
    {
      title: '5. Candidate Patch Generation',
      description: 'AI proposes a code repair with an explanation.',
      time: 'Awaiting',
      icon: Code,
      color: 'text-blue-400',
      status: 'Pending',
    },
    {
      title: '6. Human Approval',
      description: 'Candidate patch reviewed before execution.',
      time: 'Awaiting',
      icon: ShieldCheck,
      color: 'text-yellow-400',
      status: 'Pending',
    },
    {
      title: '7. Automated Verification',
      description: 'Reproduction replay, regression, security and contract checks.',
      time: 'Awaiting',
      icon: FlaskConical,
      color: 'text-gray-400',
      status: 'Pending',
    },
    {
      title: '8. Application Recovery',
      description: 'Application health verified or rollback initiated if necessary.',
      time: 'Awaiting',
      icon: Server,
      color: 'text-gray-400',
      status: 'Pending',
    },
  ]

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-6">

      {/* Heading */}
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-purple-500/10 p-3 rounded-lg">
          <Clock className="text-purple-400" size={22} />
        </div>

        <div>
          <h2 className="text-white font-semibold text-lg">
            Incident Timeline
          </h2>
          <p className="text-gray-500 text-xs mt-1">
            End-to-end AI investigation and recovery workflow
          </p>
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-6">

        {events.map((event, index) => {
          const Icon = event.icon

          return (
            <div key={index} className="flex gap-4">

              <div className="flex flex-col items-center">
                <div className="bg-[#080d18] p-2 rounded-full border border-gray-700">
                  <Icon size={18} className={event.color} />
                </div>

                {index !== events.length - 1 && (
                  <div className="w-px h-12 bg-gray-700 mt-2" />
                )}
              </div>

              <div className="flex-1 pb-2">

                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="text-white text-sm font-medium">
                    {event.title}
                  </h3>

                  <span className={`text-xs ${
                    event.status === 'Detected' ||
                    event.status === 'Collected'
                      ? 'text-green-400'
                      : 'text-gray-500'
                  }`}>
                    {event.status}
                  </span>
                </div>

                <p className="text-gray-400 text-xs mt-2 leading-5">
                  {event.description}
                </p>

                <p className="text-gray-600 text-xs mt-2">
                  {event.time}
                </p>

              </div>

            </div>
          )
        })}

      </div>

      {/* Final decision */}
      <div className="mt-6 bg-purple-500/5 border border-purple-500/20 rounded-lg p-4">

        <div className="flex items-center gap-2 mb-2">
          <ShieldCheck size={18} className="text-purple-400" />

          <h3 className="text-purple-400 text-sm font-medium">
            Evidence-Gated Final Decision
          </h3>
        </div>

        <p className="text-gray-400 text-sm leading-6">
          AutoSRE determines ACCEPT, REJECT or UNVERIFIED based on
          reproduction results, regression tests, security checks
          and application health evidence.
        </p>

        <div className="flex flex-wrap gap-3 mt-3 text-xs">
          <span className="text-green-400 flex items-center gap-1">
            <CircleCheck size={14} />
            ACCEPT
          </span>

          <span className="text-red-400 flex items-center gap-1">
            <RotateCcw size={14} />
            REJECT
          </span>

          <span className="text-yellow-400 flex items-center gap-1">
            <Clock size={14} />
            UNVERIFIED
          </span>
        </div>

      </div>

      {/* Notice */}
      <div className="mt-4 flex items-center gap-2 text-yellow-400 text-xs">
        <Clock size={15} />
        Demonstration timeline — actual event history will come from the backend.
      </div>

    </div>
  )
}

export default IncidentTimeline