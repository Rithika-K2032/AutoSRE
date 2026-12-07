import {
  LayoutDashboard,
  FolderGit2,
  AlertTriangle,
  Activity,
  Settings,
  ShieldCheck,
  Bot,
  FileText,
} from 'lucide-react'

interface SidebarProps {
  activePage: string
  onNavigate: (page: string) => void
}

function Sidebar({ activePage, onNavigate }: SidebarProps) {
    const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Projects', icon: FolderGit2 },
    { name: 'Incidents', icon: AlertTriangle },
    { name: 'Reports', icon: FileText },
  ]

  return (
    <aside className="w-64 min-h-screen bg-[#111827] border-r border-gray-800 flex flex-col">

      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <ShieldCheck size={25} className="text-white" />
          </div>

          <div>
            <h1 className="text-xl font-bold text-white">AutoSRE</h1>
            <p className="text-xs text-gray-400">AI On-Call Engineer</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="p-4 flex-1">

        <p className="text-xs uppercase tracking-wider text-gray-500 mb-4">
          Workspace
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.name

            return (
              <button
                key={item.name}
                onClick={() => onNavigate(item.name)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            )
          })}
        </nav>

        <p className="text-xs uppercase tracking-wider text-gray-500 mt-9 mb-4">
          System
        </p>

        <div className="space-y-2">
          <div className="flex items-center gap-3 px-4 py-3 text-gray-400 text-sm">
            <Activity size={19} />
            System Health
          </div>

          <div className="flex items-center gap-3 px-4 py-3 text-gray-400 text-sm">
            <Bot size={19} />
            AI Automation
          </div>

          <div className="flex items-center gap-3 px-4 py-3 text-gray-400 text-sm">
            <Settings size={19} />
            Settings
          </div>
        </div>
      </div>

      {/* Bottom Status */}
      <div className="p-4 border-t border-gray-800">
        <div className="bg-gray-800 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span className="text-sm text-gray-300">System Online</span>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            AutoSRE Monitoring Active
          </p>
        </div>
      </div>

    </aside>
  )
}

export default Sidebar