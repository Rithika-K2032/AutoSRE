import { AlertCircle, AlertTriangle, Info, ArrowUpRight } from 'lucide-react'

const incidents = [
  {
    id: 'INC-001',
    title: 'Database Connection Failed',
    service: 'Payment Service',
    severity: 'Critical',
    status: 'Investigating',
    time: '2 min ago',
  },
  {
    id: 'INC-002',
    title: 'High Memory Usage',
    service: 'User Service',
    severity: 'High',
    status: 'Repairing',
    time: '15 min ago',
  },
  {
    id: 'INC-003',
    title: 'API Response Timeout',
    service: 'API Gateway',
    severity: 'Medium',
    status: 'Resolved',
    time: '32 min ago',
  },
]

function IncidentTable() {
  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl overflow-hidden">

      <div className="flex items-center justify-between p-5 border-b border-gray-800">
        <div>
          <h3 className="text-white font-semibold">Recent Incidents</h3>
          <p className="text-gray-500 text-sm mt-1">
            Latest detected application failures
          </p>
        </div>

        <button className="text-blue-400 text-sm flex items-center gap-1 hover:text-blue-300">
          View all <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">

          <thead>
            <tr className="text-xs text-gray-500 uppercase border-b border-gray-800">
              <th className="px-5 py-4">Incident</th>
              <th className="px-5 py-4">Service</th>
              <th className="px-5 py-4">Severity</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Time</th>
            </tr>
          </thead>

          <tbody>
            {incidents.map((incident) => (
              <tr
                key={incident.id}
                className="border-b border-gray-800 last:border-0 hover:bg-gray-800/40 transition"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="text-red-400">
                      {incident.severity === 'Critical' ? (
                        <AlertCircle size={19} />
                      ) : incident.severity === 'High' ? (
                        <AlertTriangle size={19} />
                      ) : (
                        <Info size={19} />
                      )}
                    </div>

                    <div>
                      <p className="text-sm text-white font-medium">
                        {incident.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {incident.id}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-gray-300">
                  {incident.service}
                </td>

                <td className="px-5 py-4">
                  <span className={`text-xs px-2.5 py-1 rounded-full ${
                    incident.severity === 'Critical'
                      ? 'bg-red-500/10 text-red-400'
                      : incident.severity === 'High'
                      ? 'bg-orange-500/10 text-orange-400'
                      : 'bg-yellow-500/10 text-yellow-400'
                  }`}>
                    {incident.severity}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span className={`text-xs px-2.5 py-1 rounded-full ${
                    incident.status === 'Resolved'
                      ? 'bg-green-500/10 text-green-400'
                      : incident.status === 'Repairing'
                      ? 'bg-blue-500/10 text-blue-400'
                      : 'bg-yellow-500/10 text-yellow-400'
                  }`}>
                    {incident.status}
                  </span>
                </td>

                <td className="px-5 py-4 text-sm text-gray-400">
                  {incident.time}
                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>
    </div>
  )
}

export default IncidentTable