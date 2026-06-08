import { useState, useEffect } from 'react'
import { knowledgeApi } from '../services/api'
import { KnowledgeAsset, SearchResult, AgentResponse } from '../types/knowledge'
import { Search, MessageSquare, BookOpen, Clock, ArrowRight, ChevronDown, ChevronUp, Star } from 'lucide-react'
import { format } from 'date-fns'

const SearchPage = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [agentQuery, setAgentQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult | null>(null)
  const [agentResponse, setAgentResponse] = useState<AgentResponse | null>(null)
  const [loadingSearch, setLoadingSearch] = useState(false)
  const [loadingAgent, setLoadingAgent] = useState(false)
  const [showTrace, setShowTrace] = useState(true)
  const [showSources, setShowSources] = useState(true)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim() || loadingSearch) return

    try {
      setLoadingSearch(true)
      const results = await knowledgeApi.searchAssets(searchQuery)
      setSearchResults(results)
    } catch (error) {
      console.error('搜索失败:', error)
    } finally {
      setLoadingSearch(false)
    }
  }

  const handleAskAgent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!agentQuery.trim() || loadingAgent) return

    try {
      setLoadingAgent(true)
      const response = await knowledgeApi.askAgent(agentQuery)
      setAgentResponse(response)
    } catch (error) {
      console.error('Agent问答失败:', error)
    } finally {
      setLoadingAgent(false)
    }
  }

  const clearSearch = () => {
    setSearchQuery('')
    setSearchResults(null)
  }

  const clearAgent = () => {
    setAgentQuery('')
    setAgentResponse(null)
  }

  return (
    <div className="space-y-8">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">智能检索与Agent问答</h1>
        <p className="text-gray-600">
          通过智能检索快速查找知识资产，或通过AI Agent进行问答交互
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 左侧：知识检索 */}
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-primary-50 rounded-lg">
                <Search size={20} className="text-primary-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">知识资产检索</h2>
            </div>

            <form onSubmit={handleSearch} className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="输入关键词检索知识资产..."
                  className="input-field pr-24"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  disabled={loadingSearch}
                />
                <div className="absolute right-0 top-0 bottom-0 flex items-center">
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="px-3 h-full text-gray-400 hover:text-gray-600 text-sm"
                  >
                    清除
                  </button>
                  <button
                    type="submit"
                    disabled={!searchQuery.trim() || loadingSearch}
                    className="px-4 h-full bg-primary-600 text-white rounded-r-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {loadingSearch ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-2"></div>
                    ) : (
                      '检索'
                    )}
                  </button>
                </div>
              </div>

              <div className="text-sm text-gray-500">
                <p>支持标题、内容和标签的多维度检索</p>
              </div>
            </form>
          </div>

          {/* 搜索结果 */}
          {searchResults && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-green-50 rounded-lg">
                    <Search size={16} className="text-green-600" />
                  </div>
                  <h3 className="font-medium text-gray-900">搜索结果</h3>
                </div>
                <span className="text-sm text-gray-500">
                  {searchResults.items.length} 条匹配结果
                </span>
              </div>

              {searchResults.items.length > 0 ? (
                <div className="space-y-4">
                  {searchResults.items.map((item) => (
                    <div
                      key={item.assetId}
                      className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-primary-300 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{item.title}</h4>
                        <div className="flex items-center gap-1 px-2 py-1 bg-primary-50 rounded-lg">
                          <Star size={12} className="text-primary-600" />
                          <span className="text-xs font-medium text-primary-700">
                            {(item.score * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3">
                        {item.snippet}
                      </p>
                      
                      <div className="text-xs text-gray-500 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                          <span>匹配度：{(item.score * 100).toFixed(1)}%</span>
                        </div>
                        <span className="font-mono text-xs">ID: {item.assetId}</span>
                      </div>
                    </div>
                  ))}
                  
                  {/* 检索统计 */}
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="text-sm text-blue-800 flex items-center justify-between">
                      <span>检索统计</span>
                      <span className="font-medium">
                        Top {searchResults.items.length} / {searchResults.total} 个结果
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Search size={40} className="mx-auto mb-2 text-gray-300" />
                  <p>未找到匹配的知识资产</p>
                  <p className="text-sm mt-1">请尝试其他关键词，如 "AI平台"、"知识库"、"Agent"</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 右侧：Agent问答 */}
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-blue-50 rounded-lg">
                <MessageSquare size={20} className="text-blue-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">AI Agent问答</h2>
            </div>

            <form onSubmit={handleAskAgent} className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="向AI Agent提问..."
                  className="input-field pr-24"
                  value={agentQuery}
                  onChange={(e) => setAgentQuery(e.target.value)}
                  disabled={loadingAgent}
                />
                <div className="absolute right-0 top-0 bottom-0 flex items-center">
                  <button
                    type="button"
                    onClick={clearAgent}
                    className="px-3 h-full text-gray-400 hover:text-gray-600 text-sm"
                  >
                    清除
                  </button>
                  <button
                    type="submit"
                    disabled={!agentQuery.trim() || loadingAgent}
                    className="px-4 h-full bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {loadingAgent ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-2"></div>
                    ) : (
                      '提问'
                    )}
                  </button>
                </div>
              </div>

              <div className="text-sm text-gray-500">
                <p>Agent将基于知识库内容回答您的问题</p>
              </div>
            </form>
          </div>

          {/* Agent回答 */}
          {agentResponse && (
            <div className="space-y-6">
              <div className="card">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-1.5 bg-purple-50 rounded-lg">
                    <MessageSquare size={16} className="text-purple-600" />
                  </div>
                  <h3 className="font-medium text-gray-900">Agent回答</h3>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <p className="text-gray-700 leading-relaxed">{agentResponse.answer}</p>
                </div>

                {/* 引用来源 */}
                <div className="mb-4">
                  <button
                    onClick={() => setShowSources(!showSources)}
                    className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2"
                  >
                    <BookOpen size={16} />
                    <span>引用来源 ({agentResponse.sources.length})</span>
                    {showSources ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  
                  {showSources && (
                    <div className="space-y-2">
                      {agentResponse.sources.map((source) => (
                        <div
                          key={source.id}
                          className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-sm"
                        >
                          <div className="font-medium text-gray-900 mb-1">{source.title}</div>
                          <div className="text-gray-600 line-clamp-2">{source.content}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Agent Trace */}
                <div>
                  <button
                    onClick={() => setShowTrace(!showTrace)}
                    className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2"
                  >
                    <Clock size={16} />
                    <span>Agent执行过程</span>
                    {showTrace ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  
                  {showTrace && (
                    <div className="space-y-3">
                      {agentResponse.trace.map((step, index) => (
                        <div key={step.step} className="relative">
                          {/* 连接线 */}
                          {index < agentResponse.trace.length - 1 && (
                            <div className="absolute left-5 top-8 bottom-0 w-0.5 bg-gray-200"></div>
                          )}
                          
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 flex items-center justify-center bg-primary-50 rounded-full text-primary-700 font-medium text-sm">
                              {step.step}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-gray-900">{step.action}</h4>
                                <span className="text-xs text-gray-500">
                                  {format(new Date(step.timestamp), 'HH:mm:ss')}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600">{step.details}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 示例问题 */}
          <div className="card">
            <h4 className="font-medium text-gray-900 mb-3">示例问题</h4>
            <div className="space-y-2">
              {[
                'AIos平台是什么？',
                '数字资产知识库有什么作用？',
                'Agent工作流如何保证可靠性？',
                '智能检索如何实现？',
              ].map((question) => (
                <button
                  key={question}
                  onClick={() => setAgentQuery(question)}
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary-600 transition-colors"
                >
                  <ArrowRight size={12} />
                  <span>{question}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SearchPage