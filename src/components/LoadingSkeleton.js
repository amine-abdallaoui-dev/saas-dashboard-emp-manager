import React from 'react';

const SkeletonRow = ({ cols = 4 }) => (
  <div className="flex gap-4 p-4">
    {Array.from({ length: cols }).map((_, i) => (
      <div key={i} className="flex-1 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
    ))}
  </div>
);

const LoadingSkeleton = ({ type = 'table', rows = 5, cols = 4 }) => {
  if (type === 'card') {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 animate-pulse mb-3" />
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 animate-pulse mb-2" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4 animate-pulse" />
      </div>
    );
  }

  if (type === 'chart') {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 animate-pulse mb-4" />
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="border-b border-gray-200 dark:border-gray-700">
        <SkeletonRow cols={cols} />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
          <SkeletonRow cols={cols} />
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
