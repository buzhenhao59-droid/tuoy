'use client';

import React from 'react';

interface Influencer {
  id: string;
  influencer_id: string;
  display_name: string;
  username: string;
  bio_text: string;
  country_codes: string[];
  language_codes: string[];
  platforms: string[];
  categories: string[];
  quote_min_usd: number;
  quote_max_usd: number;
  follower_count_latest: number;
  engagement_rate_avg_30d: number;
  follower_growth_rate_30d?: number;
  employment_value_score_30d?: number;
  avatar_url: string;
  is_shop_influencer?: boolean;
}

interface InfluencerCardProps {
  influencer: Influencer;
  onViewDetails?: (influencer: Influencer) => void;
  onAddToList?: (influencer: Influencer) => void;
}

export const InfluencerCard: React.FC<InfluencerCardProps> = ({ influencer, onViewDetails, onAddToList }) => {
  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatPercentage = (num: number | undefined): string => {
    if (num === undefined) return '0%';
    return (num * 100).toFixed(1) + '%';
  };

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-all duration-300 hover:border-blue-300 dark:border-gray-700 dark:hover:border-blue-700">
      {influencer.is_shop_influencer && (
        <div className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-3 py-1 text-xs font-medium">
          带货达人
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <div className="relative">
              <img
                src={influencer.avatar_url}
                alt={influencer.display_name}
                className="w-16 h-16 rounded-full object-cover border-2 border-white dark:border-gray-800 shadow-sm"
              />
              {influencer.employment_value_score_30d && (
                <div className="absolute bottom-0 right-0 bg-blue-600 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                  {Math.round(influencer.employment_value_score_30d)}
                </div>
              )}
            </div>
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1">
              {influencer.display_name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              @{influencer.username}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 line-clamp-2">
              {influencer.bio_text}
            </p>
          </div>
        </div>
        
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {influencer.platforms.map((platform) => (
              <span
                key={platform}
                className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs dark:bg-gray-700 dark:text-gray-300"
              >
                {platform}
              </span>
            ))}
            {influencer.country_codes.map((country) => (
              <span
                key={country}
                className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs dark:bg-gray-700 dark:text-gray-300"
              >
                {country}
              </span>
            ))}
          </div>
          
          <div className="flex flex-wrap gap-2">
            {influencer.categories.map((category) => (
              <span
                key={category}
                className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs dark:bg-blue-900/30 dark:text-blue-400"
              >
                {category}
              </span>
            ))}
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
            <div className="bg-gray-50 p-2 rounded-lg dark:bg-gray-800">
              <p className="text-xs text-gray-500 dark:text-gray-400">粉丝数</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {formatNumber(influencer.follower_count_latest)}
              </p>
            </div>
            <div className="bg-gray-50 p-2 rounded-lg dark:bg-gray-800">
              <p className="text-xs text-gray-500 dark:text-gray-400">互动率</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {formatPercentage(influencer.engagement_rate_avg_30d)}
              </p>
            </div>
            <div className="bg-gray-50 p-2 rounded-lg dark:bg-gray-800">
              <p className="text-xs text-gray-500 dark:text-gray-400">增长率</p>
              <p className={`font-medium ${influencer.follower_growth_rate_30d && influencer.follower_growth_rate_30d > 0 ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-white'}`}>
                {formatPercentage(influencer.follower_growth_rate_30d)}
              </p>
            </div>
            <div className="bg-gray-50 p-2 rounded-lg dark:bg-gray-800">
              <p className="text-xs text-gray-500 dark:text-gray-400">价格</p>
              <p className="font-medium text-gray-900 dark:text-white">
                ${influencer.quote_min_usd}
              </p>
            </div>
          </div>
        </div>
        
        <div className="mt-4 flex space-x-2">
          <button 
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm transition-colors"
            onClick={() => onViewDetails?.(influencer)}
          >
            查看详情
          </button>
          <button 
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700 text-sm transition-colors"
            onClick={() => onAddToList?.(influencer)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
