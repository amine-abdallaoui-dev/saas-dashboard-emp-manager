import React from 'react';
import { HiOutlineInbox } from 'react-icons/hi';

const EmptyState = ({ title = 'No data found', description = 'There are no items to display.', action, actionText }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
        <HiOutlineInbox className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">{title}</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 text-center max-w-sm">{description}</p>
      {action && (
        <button onClick={action} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">
          {actionText || 'Create'}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
