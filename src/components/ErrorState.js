import React from 'react';
import { HiOutlineExclamationCircle } from 'react-icons/hi';

const ErrorState = ({ message = 'Something went wrong', onRetry }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
        <HiOutlineExclamationCircle className="w-8 h-8 text-red-500" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">Error</h3>
      <p className="text-sm text-red-600 dark:text-red-400 mb-4 text-center max-w-sm">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">
          Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorState;
