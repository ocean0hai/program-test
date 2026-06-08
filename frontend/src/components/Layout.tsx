import { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Brain, BookOpen, Search, PlusCircle } from 'lucide-react'

interface LayoutProps {
  children: ReactNode
}

const Layout = ({ children }: LayoutProps) => {
  const location = useLocation()
  
  const navItems = [
    { path: '/assets', label: '知识资产', icon: <BookOpen size={20} /> },
    { path: '/assets/new', label: '新增资产', icon: <PlusCircle size={20} /> },
    { path: '/search', label: '智能检索', icon: <Search size={20} /> },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* 导航栏 */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="p-2 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg">
                <Brain size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 group-hover:text-primary-600 transition-colors">
                  AI资产知识库
                </h1>
                <p className="text-xs text-gray-500">企业级AI Agent平台</p>
              </div>
            </Link>

            {/* 导航菜单 */}
            <div className="hidden md:flex space-x-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                      isActive
                        ? 'bg-primary-50 text-primary-700 border border-primary-200'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    {item.icon}
                    <span className="font-medium">{item.label}</span>
                  </Link>
                )
              })}
            </div>

            {/* 移动端菜单按钮 */}
            <button className="md:hidden p-2 text-gray-600 hover:text-gray-900">
              <div className="space-y-1">
                <span className="block w-6 h-0.5 bg-current"></span>
                <span className="block w-6 h-0.5 bg-current"></span>
                <span className="block w-4 h-0.5 bg-current"></span>
              </div>
            </button>
          </div>
        </div>
      </nav>

      {/* 主内容 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* 页脚 */}
      <footer className="border-t border-gray-200 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-primary-100 rounded-lg">
                  <Brain size={18} className="text-primary-600" />
                </div>
                <span className="text-sm font-medium text-gray-900">
                  AI资产知识库平台
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                企业级AI Agent与数字资产知识库工作台
              </p>
            </div>
            <div className="text-sm text-gray-500">
              <p>© {new Date().getFullYear()} 全栈AI项目评估</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Layout