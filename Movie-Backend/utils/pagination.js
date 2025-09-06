
const getPagination = (query, defaultLimit = 10) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || defaultLimit));
  const skip = (page - 1) * limit;

  return {
    page,
    limit,
    skip,
    calculateTotalPages: (totalDocs) => Math.ceil(totalDocs / limit)
  };
};

const formatPaginatedResponse = (data, totalDocs, pagination, message = 'Data retrieved successfully') => {
  const totalPages = pagination.calculateTotalPages(totalDocs);
  
  return {
    message,
    data,
    pagination: {
      currentPage: pagination.page,
      totalPages,
      totalDocs,
      limit: pagination.limit,
      hasNext: pagination.page < totalPages,
      hasPrev: pagination.page > 1,
      nextPage: pagination.page < totalPages ? pagination.page + 1 : null,
      prevPage: pagination.page > 1 ? pagination.page - 1 : null
    }
  };
};

module.exports = {
  getPagination,
  formatPaginatedResponse
};
