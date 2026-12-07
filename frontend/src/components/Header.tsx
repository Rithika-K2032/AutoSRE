import { Bell, Search, UserCircle, ChevronDown } from 'lucide-react'

function Header() {
  return (
    <header className="h-20 bg-[#111827] border-b border-gray-800 flex items-center justify-between px-8">

      {/* Page Title */}
      <div>
        <h2 className="text-xl font-semibold text-white">
          System Overview
        </h2>
        <p className="text-sm text-gray-400">
          Monitor and manage your applications
        </p>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-6">

        {/* Search */}
        <div className="flex items-center bg-[#1f2937] rounded-lg px-3 py-2">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none text-sm text-white px-2 w-36 placeholder-gray-500"
          />
        </div>

        {/* Notifications */}
        <button className="relative text-gray-400 hover:text-white">
          <Bell size={21} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* Profile */}
        <div className="flex items-center gap-2">
          <UserCircle size={30} className="text-blue-400" />

          <div>
            <p className="text-sm text-white font-medium">Admin</p>
            <p className="text-xs text-gray-400">Administrator</p>
          </div>

          <ChevronDown size={16} className="text-gray-400" />
        </div>

      </div>
    </header>
  )
}

export default Header