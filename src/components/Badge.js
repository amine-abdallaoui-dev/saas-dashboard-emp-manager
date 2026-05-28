import React from 'react';
import { statusColors } from '../utils/formatters';

const Badge = ({ status, children }) => {
  const colorClass = statusColors[status] || statusColors.active;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
      {children || status?.replace('_', ' ')}
    </span>
  );
};

export default Badge;
