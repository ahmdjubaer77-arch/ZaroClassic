export function errorHandler(error, _request, response, _next) {
  let status =
    Number.isInteger(error.status) && error.status >= 400 && error.status < 600
      ? error.status
      : 500
  let message = status === 500 ? 'Internal server error' : error.message

  if (error.code === 11000) {
    status = 409
    message = 'A resource with one of these unique values already exists.'
  } else if (error.name === 'MulterError') {
    status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'Image files must be 5 MB or smaller.'
        : 'Invalid image upload request.'
  } else if (error.name === 'ValidationError' || error.name === 'CastError') {
    status = 400
    message = error.message
  }

  if (status === 500) {
    console.error(error)
  }

  response.status(status).json({
    success: false,
    error: {
      message,
      ...(error.name === 'ValidationError' && {
        details: Object.fromEntries(
          Object.entries(error.errors).map(([field, issue]) => [
            field,
            issue.message,
          ]),
        ),
      }),
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
    },
  })
}
