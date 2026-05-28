const generateEmployeeId = () => {
  const prefix = 'EMP';
  const year = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${year}${random}`;
};

const calculateWorkingHours = (checkIn, checkOut) => {
  const diff = checkOut - checkIn;
  return Math.round((diff / (1000 * 60 * 60)) * 100) / 100;
};

const calculateLeaveDays = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  let count = 0;
  const current = new Date(start);

  while (current <= end) {
    const day = current.getDay();
    if (day !== 0 && day !== 6) count++;
    current.setDate(current.getDate() + 1);
  }
  return count;
};

const paginate = (page = 1, limit = 10) => {
  const p = Math.max(1, parseInt(page));
  const l = Math.min(50, Math.max(1, parseInt(limit)));
  const skip = (p - 1) * l;
  return { skip, limit: l, page: p };
};

const buildFilter = (query, allowedFields) => {
  const filter = {};
  for (const field of allowedFields) {
    if (query[field] !== undefined && query[field] !== '') {
      if (field === 'search') {
        filter.$or = [
          { name: { $regex: query[field], $options: 'i' } },
          { email: { $regex: query[field], $options: 'i' } },
          { position: { $regex: query[field], $options: 'i' } },
        ];
      } else if (field === 'startDate' || field === 'endDate') {
        continue;
      } else {
        filter[field] = query[field];
      }
    }
  }

  if (query.startDate || query.endDate) {
    filter.createdAt = {};
    if (query.startDate) filter.createdAt.$gte = new Date(query.startDate);
    if (query.endDate) filter.createdAt.$lte = new Date(query.endDate);
  }

  return filter;
};

module.exports = {
  generateEmployeeId,
  calculateWorkingHours,
  calculateLeaveDays,
  paginate,
  buildFilter,
};
