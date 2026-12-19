function errorMiddleware(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const explicitStatus = error.statusCode || error.status;
  let statusCode = 500;
  if (Number.isInteger(explicitStatus) && explicitStatus >= 400 && explicitStatus < 600) {
    statusCode = explicitStatus;
  } else if (error.code === 11000) {
    statusCode = 409;
  } else if (error.name === 'ValidationError' || error.name === 'CastError') {
    statusCode = 400;
  } else if (Number.isInteger(res.statusCode) && res.statusCode >= 400 && res.statusCode < 600) {
    statusCode = res.statusCode;
  }

  const isProduction = process.env.NODE_ENV === 'production';
  const message = isProduction && statusCode >= 500
    ? 'Internal server error.'
    : error.message || 'An unexpected error occurred.';

  res.status(statusCode).json({ message });
}

module.exports = errorMiddleware;
