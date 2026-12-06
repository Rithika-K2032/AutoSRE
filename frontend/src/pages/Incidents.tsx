import {
  AlertTriangle,
  AlertCircle,
  Clock,
  CheckCircle,
  Search,
  Filter,
  Bot,
} from 'lucide-react'

const incidents = [
  {
    id: 'INC-001',
    title: 'Database Connection Failed',
    service: 'Payment Service',
    severity: 'Critical',
    status: 'Investigating',
    time: '2 minutes ago',
    description: 'Unable to establish a connection with the database.',
  },
  {
    id: 'INC-002',
    title: 'High Memory Usage',
    service: 'User Management API',
    severity: 'High',
    status: 'Repairing',
    time: '15 minutes ago',
    description: 'Application memory consumption exceeded the threshold.',
  },
  {
    id: 'INC-003',
    title: 'API Response Timeout',
    service: 'API Gateway',
    severity: 'Medium',
    status: 'Resolved',
    time: '32 minutes ago',
    description: 'API requests experienced unusually high response times.',
  },
  {
    id: 'INC-004',
    title: 'Service Unavailable',
    service: 'Notification Service',
    severity: 'Critical',
    status: 'Investigating',
    time: '45 minutes ago',
    description: 'The notification service failed its health check.',
  },
]

function Incidents({ onSelectIncident }: { onSelectIncident: () => void }) {
  return (
    <div className="space-y-8">

      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          Incident Management
        </h1>

        <p className="text-gray-400 mt-2">
          Detect, investigate and resolve application failures.
        </p>
      </div>

      {/* Incident Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <AlertTriangle className="text-red-400" size={23} />
          <p className="text-gray-400 text-sm mt-4">Total Incidents</p>
          <h2 className="text-3xl font-bold text-white mt-2">4</h2>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <AlertCircle className="text-orange-400" size={23} />
          <p className="text-gray-400 text-sm mt-4">Critical Incidents</p>
          <h2 className="text-3xl font-bold text-white mt-2">2</h2>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <Clock className="text-blue-400" size={23} />
          <p className="text-gray-400 text-sm mt-4">Under Investigation</p>
          <h2 className="text-3xl font-bold text-white mt-2">2</h2>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
          <CheckCircle className="text-green-400" size={23} />
          <p className="text-gray-400 text-sm mt-4">Resolved</p>
          <h2 className="text-3xl font-bold text-white mt-2">1</h2>
        </div>

      </div>

      {/* Incident List */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl overflow-hidden">

        <div className="p-5 border-b border-gray-800 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h3 className="text-white font-semibold">
              All Incidents
            </h3>

            <p className="text-gray-500 text-sm mt-1">
              Monitor and track application failures.
            </p>
          </div>

          <div className="flex items-center gap-3">

            <div className="flex items-center bg-gray-800 rounded-lg px-3 py-2">
              <Search size={17} className="text-gray-400" />

              <input
                type="text"
                placeholder="Search incidents"
                className="bg-transparent outline-none text-sm text-white px-2 w-36 placeholder-gray-500"
              />
            </div>

            <button className="flex items-center gap-2 bg-gray-800 text-gray-300 px-3 py-2 rounded-lg text-sm">
              <Filter size={16} />
              Filter
            </button>

          </div>
        </div>

        <div className="divide-y divide-gray-800">

          {incidents.map((incident) => (

            <div
              key={incident.id}
              className="p-5 hover:bg-gray-800/30 transition"
            >

              <div className="flex flex-wrap justify-between gap-4">

                <div className="flex gap-4">

                  <div className="bg-red-500/10 p-3 rounded-lg h-fit">
                    <AlertTriangle
                      size={21}
                      className="text-red-400"
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-3">

                      <h4 className="text-white font-medium">
                        {incident.title}
                      </h4>

                      <span className={`text-xs px-2.5 py-1 rounded-full ${
                        incident.severity === 'Critical'
                          ? 'bg-red-500/10 text-red-400'
                          : incident.severity === 'High'
                          ? 'bg-orange-500/10 text-orange-400'
                          : 'bg-yellow-500/10 text-yellow-400'
                      }`}>
                        {incident.severity}
                      </span>

                    </div>

                    <p className="text-gray-400 text-sm mt-2">
                      {incident.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 mt-3">

                      <span className="text-xs text-gray-500">
                        {incident.id}
                      </span>

                      <span className="text-xs text-gray-500">
                        {incident.service}
                      </span>

                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock size={13} />
                        {incident.time}
                      </span>

                    </div>
                  </div>

                </div>

                <div className="flex flex-col items-end gap-3">

                  <span className={`text-xs px-3 py-1.5 rounded-full ${
                    incident.status === 'Resolved'
                      ? 'bg-green-500/10 text-green-400'
                      : incident.status === 'Repairing'
                      ? 'bg-blue-500/10 text-blue-400'
                      : 'bg-yellow-500/10 text-yellow-400'
                  }`}>
                    {incident.status}
                  </span>

                 <button
  onClick={onSelectIncident}
  className="flex items-center gap-2 text-purple-400 text-sm hover:text-purple-300"
>
  <Bot size={16} />
  View Details
</button>

                </div>

              </div>

            </div>

          ))}

        </div>

      </div>

    </div>
  )
}

export default Incidents