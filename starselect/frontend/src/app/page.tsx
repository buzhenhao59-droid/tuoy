'use client';

import React, { useState, useEffect } from 'react';
import { InfluencerCard } from '@/components/InfluencerCard';

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    countries: [] as string[],
    languages: [] as string[],
    platforms: [] as string[],
    categories: [] as string[],
    priceRange: { min: 0, max: 10000 },
    engagementRate: { min: 0, max: 1 },
    followerCount: { min: 0, max: 10000000 },
  });
  const [priceMin, setPriceMin] = useState<number | ''>('');
  const [priceMax, setPriceMax] = useState<number | ''>('');
  const [engagementMin, setEngagementMin] = useState<number | ''>('');
  const [engagementMax, setEngagementMax] = useState<number | ''>('');
  const [followerMin, setFollowerMin] = useState<number | ''>('');
  const [followerMax, setFollowerMax] = useState<number | ''>('');
  const [sortOption, setSortOption] = useState('employment_value_score_30d');
  const [influencers, setInfluencers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  // 从后端API获取数据
  const fetchInfluencers = async () => {
    setLoading(true);
    setError(null);
    try {
      // 构建查询参数
      const params = new URLSearchParams();
      if (searchTerm) {
        params.append('keyword', searchTerm);
      }
      if (filters.countries.length > 0) {
        params.append('countries', filters.countries.join(','));
      }
      if (filters.platforms.length > 0) {
        params.append('platforms', filters.platforms.join(','));
      }
      if (filters.categories.length > 0) {
        params.append('categories', filters.categories.join(','));
      }
      if (priceMin !== '') {
        params.append('minQuote', priceMin.toString());
      }
      if (priceMax !== '') {
        params.append('maxQuote', priceMax.toString());
      }
      if (engagementMin !== '') {
        params.append('minEngagementRate', engagementMin.toString());
      }
      if (engagementMax !== '') {
        params.append('maxEngagementRate', engagementMax.toString());
      }
      if (followerMin !== '') {
        params.append('minFollowers', followerMin.toString());
      }
      if (followerMax !== '') {
        params.append('maxFollowers', followerMax.toString());
      }
      params.append('sortBy', sortOption);
      params.append('sortOrder', 'desc');
      params.append('page', page.toString());
      params.append('limit', limit.toString());

      // 真实API请求
      const response = await fetch(`http://localhost:3001/influencers/search?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch influencers');
      }
      const data = await response.json();
      setInfluencers(data.data);
      setTotal(data.total);
    } catch (err) {
      setError('获取数据失败，请稍后重试');
      console.error('Error fetching influencers:', err);
      setInfluencers([]);
    } finally {
      setLoading(false);
    }
  };

  // 初始加载数据
  useEffect(() => {
    fetchInfluencers();
  }, []);

  // 搜索按钮点击事件
  const handleSearch = () => {
    setPage(1); // 重置页码
    fetchInfluencers();
  };

  // 搜索带货达人
  const [isShopSearch, setIsShopSearch] = useState(false);
  const [shopSearchTerm, setShopSearchTerm] = useState('');

  const fetchShopInfluencers = async () => {
    setLoading(true);
    setError(null);
    try {
      // 构建查询参数
      const params = new URLSearchParams();
      if (shopSearchTerm) {
        params.append('keyword', shopSearchTerm);
      }
      if (followerMin !== '') {
        params.append('minFollowers', followerMin.toString());
      }
      if (followerMax !== '') {
        params.append('maxFollowers', followerMax.toString());
      }
      params.append('page', page.toString());
      params.append('limit', limit.toString());

      // 真实API请求
      const response = await fetch(`http://localhost:3001/influencers/shop/search?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch shop influencers');
      }
      const data = await response.json();
      setInfluencers(data.data);
      setTotal(data.total);
    } catch (err) {
      setError('获取数据失败，请稍后重试');
      console.error('Error fetching shop influencers:', err);
      setInfluencers([]);
    } finally {
      setLoading(false);
    }
  };

  // 切换搜索模式
  const toggleSearchMode = () => {
    setIsShopSearch(!isShopSearch);
    // 切换模式时清空搜索词
    setSearchTerm('');
    setShopSearchTerm('');
    setPage(1); // 重置页码
    // 切换模式时重新加载数据
    if (!isShopSearch) {
      fetchShopInfluencers();
    } else {
      fetchInfluencers();
    }
  };

  // 排序选项变化
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortOption(e.target.value);
    setPage(1); // 重置页码
    fetchInfluencers();
  };

  // 重置筛选
  const handleReset = () => {
    setSearchTerm('');
    setShopSearchTerm('');
    setFilters({
      countries: [],
      languages: [],
      platforms: [],
      categories: [],
      priceRange: { min: 0, max: 10000 },
      engagementRate: { min: 0, max: 1 },
      followerCount: { min: 0, max: 10000000 },
    });
    setPriceMin('');
    setPriceMax('');
    setEngagementMin('');
    setEngagementMax('');
    setFollowerMin('');
    setFollowerMax('');
    setSortOption('employment_value_score_30d');
    setPage(1); // 重置页码
    fetchInfluencers();
  };

  // 查看达人详情
  const handleViewDetails = (influencer: any) => {
    console.log('查看达人详情:', influencer);
    // 这里可以打开详情弹窗或跳转到详情页
    alert(`查看达人详情: ${influencer.display_name}`);
  };

  // 添加达人到名单
  const handleAddToList = (influencer: any) => {
    console.log('添加达人到名单:', influencer);
    // 这里可以打开选择名单的弹窗
    alert(`添加达人到名单: ${influencer.display_name}`);
  };

  return (
    <div className="space-y-6">
      {/* 进度条 */}
      {loading && (
        <div className="fixed top-0 left-0 right-0 h-1 z-50">
          <div className="h-full bg-blue-600 animate-pulse"></div>
        </div>
      )}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {isShopSearch ? '带货达人检索' : '达人检索'}
          </h2>
          <button 
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
            onClick={toggleSearchMode}
          >
            {isShopSearch ? '切换到普通搜索' : '切换到带货达人搜索'}
          </button>
        </div>
        <div className="space-y-4">
          <div className="relative">
            <input
              type="text"
              placeholder={isShopSearch ? "搜索带货达人..." : "搜索达人名称、用户名或简介..."}
              value={isShopSearch ? shopSearchTerm : searchTerm}
              onChange={(e) => isShopSearch ? setShopSearchTerm(e.target.value) : setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <svg
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                平台
              </label>
              <div className="flex flex-wrap gap-2">
                {['tiktok', 'youtube', 'instagram', 'twitter', 'facebook'].map((platform) => (
                  <button
                    key={platform}
                    className={`px-3 py-1 rounded-full text-sm ${filters.platforms.includes(platform) ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-400' : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'}`}
                    onClick={() => {
                      if (filters.platforms.includes(platform)) {
                        setFilters({...filters, platforms: filters.platforms.filter(p => p !== platform)});
                      } else {
                        setFilters({...filters, platforms: [...filters.platforms, platform]});
                      }
                    }}
                  >
                    {platform}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                国家
              </label>
              <div className="flex flex-wrap gap-2">
                {['CN', 'US', 'JP', 'KR', 'UK'].map((country) => (
                  <button
                    key={country}
                    className={`px-3 py-1 rounded-full text-sm ${filters.countries.includes(country) ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-400' : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'}`}
                    onClick={() => {
                      if (filters.countries.includes(country)) {
                        setFilters({...filters, countries: filters.countries.filter(c => c !== country)});
                      } else {
                        setFilters({...filters, countries: [...filters.countries, country]});
                      }
                    }}
                  >
                    {country}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                分类
              </label>
              <div className="flex flex-wrap gap-2">
                {['Fashion', 'Beauty', 'Food', 'Travel', 'Technology', 'Fitness'].map((category) => (
                  <button
                    key={category}
                    className={`px-3 py-1 rounded-full text-sm ${filters.categories.includes(category) ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-400' : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'}`}
                    onClick={() => {
                      if (filters.categories.includes(category)) {
                        setFilters({...filters, categories: filters.categories.filter(c => c !== category)});
                      } else {
                        setFilters({...filters, categories: [...filters.categories, category]});
                      }
                    }}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                价格范围 (USD)
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={priceMin}
                  onChange={(e) => setPriceMin(e.target.value === '' ? '' : Number(e.target.value))}
                  className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-500">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value === '' ? '' : Number(e.target.value))}
                  className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                互动率
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  placeholder="Min"
                  step="0.01"
                  value={engagementMin}
                  onChange={(e) => setEngagementMin(e.target.value === '' ? '' : Number(e.target.value))}
                  className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-500">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  step="0.01"
                  value={engagementMax}
                  onChange={(e) => setEngagementMax(e.target.value === '' ? '' : Number(e.target.value))}
                  className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                粉丝数
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={followerMin}
                  onChange={(e) => setFollowerMin(e.target.value === '' ? '' : Number(e.target.value))}
                  className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-500">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={followerMax}
                  onChange={(e) => setFollowerMax(e.target.value === '' ? '' : Number(e.target.value))}
                  className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
          
          <div className="flex justify-between items-center">
            <button 
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              onClick={handleReset}
            >
              重置筛选
            </button>
            <button 
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
              onClick={() => isShopSearch ? fetchShopInfluencers() : handleSearch()}
              disabled={loading}
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  搜索中...
                </>
              ) : (
                isShopSearch ? '搜索带货达人' : '搜索'
              )}
            </button>
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            搜索结果 ({total})
          </h3>
          {!isShopSearch && (
            <div className="flex items-center space-x-2">
              <label className="text-sm text-gray-600 dark:text-gray-400">
                排序:
              </label>
              <select 
                className="px-3 py-1 border border-gray-300 rounded-lg text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                value={sortOption}
                onChange={handleSortChange}
              >
                <option value="employment_value_score_30d">综合评分</option>
                <option value="follower_count_latest">粉丝数</option>
                <option value="engagement_rate_avg_30d">互动率</option>
                <option value="follower_growth_rate_30d">增长率</option>
              </select>
            </div>
          )}
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <svg className="animate-spin h-12 w-12 text-blue-600 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="mt-4 text-gray-600 dark:text-gray-400">加载中...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <svg className="h-12 w-12 text-red-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="mt-4 text-red-500">{error}</p>
              <button 
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                onClick={isShopSearch ? fetchShopInfluencers : fetchInfluencers}
              >
                重试
              </button>
            </div>
          </div>
        ) : influencers.length === 0 ? (
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <svg className="h-12 w-12 text-gray-400 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <p className="mt-4 text-gray-500 dark:text-gray-400">没有找到匹配的达人</p>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {influencers.map((influencer) => (
                <InfluencerCard 
                  key={influencer.id} 
                  influencer={influencer}
                  onViewDetails={handleViewDetails}
                  onAddToList={handleAddToList}
                />
              ))}
            </div>
            
            {/* 分页 */}
            {total > limit && (
              <div className="mt-6 flex justify-center">
                <div className="flex items-center space-x-2">
                  <button 
                    className="px-3 py-1 border border-gray-300 rounded-lg text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                  >
                    上一页
                  </button>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    第 {page} 页，共 {Math.ceil(total / limit)} 页
                  </span>
                  <button 
                    className="px-3 py-1 border border-gray-300 rounded-lg text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    onClick={() => setPage(page + 1)}
                    disabled={page >= Math.ceil(total / limit)}
                  >
                    下一页
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
