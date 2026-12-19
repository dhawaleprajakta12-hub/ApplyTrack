const assert = require('node:assert/strict');
const test = require('node:test');
const jwt = require('jsonwebtoken');
const { updateApplication } = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const errorMiddleware = require('../middleware/errorMiddleware');
const { Application } = require('../models/Application');
const User = require('../models/User');

function createResponse(statusCode = 200) {
  return {
    statusCode,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

function handleError(error, response) {
  errorMiddleware(error, {}, response, (nextError) => {
    throw nextError;
  });
}

test('preserves status codes set by route handlers', () => {
  const response = createResponse();
  response.status(404);

  handleError(new Error('Application not found'), response);

  assert.equal(response.statusCode, 404);
  assert.deepEqual(response.body, { message: 'Application not found' });
});

test('maps Mongoose validation and duplicate-key errors to client statuses', () => {
  const validationResponse = createResponse();
  const validationError = new Error('Company name is required');
  validationError.name = 'ValidationError';
  handleError(validationError, validationResponse);

  const duplicateResponse = createResponse();
  handleError(Object.assign(new Error('Duplicate key'), { code: 11000 }), duplicateResponse);

  assert.equal(validationResponse.statusCode, 400);
  assert.equal(duplicateResponse.statusCode, 409);
});

test('hides internal error details in production', () => {
  const originalEnvironment = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';

  try {
    const response = createResponse();
    handleError(new Error('Database connection details'), response);

    assert.equal(response.statusCode, 500);
    assert.deepEqual(response.body, { message: 'Internal server error.' });
  } finally {
    if (originalEnvironment === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = originalEnvironment;
    }
  }
});

test('forwards database errors from token user lookup', async () => {
  const originalSecret = process.env.JWT_SECRET;
  const originalFindById = User.findById;
  const databaseError = new Error('Database unavailable');
  process.env.JWT_SECRET = 'test-secret';
  User.findById = () => ({
    select: async () => {
      throw databaseError;
    },
  });

  try {
    const token = jwt.sign({ id: 'user-id' }, process.env.JWT_SECRET);
    const response = createResponse();
    let forwardedError;

    await protect(
      { headers: { authorization: `Bearer ${token}` } },
      response,
      (error) => {
        forwardedError = error;
      }
    );

    assert.equal(forwardedError, databaseError);
    assert.equal(response.statusCode, 200);
  } finally {
    User.findById = originalFindById;
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  }
});

test('does not allow application updates to change ownership', async () => {
  const originalFindOneAndUpdate = Application.findOneAndUpdate;
  let updateQuery;
  let updateBody;
  Application.findOneAndUpdate = async (query, updates) => {
    updateQuery = query;
    updateBody = updates;
    return { companyName: updates.companyName };
  };

  try {
    const response = createResponse();
    await updateApplication(
      {
        params: { id: 'application-id' },
        user: { _id: 'current-user' },
        body: { companyName: 'Updated company', user: 'another-user' },
      },
      response,
      (error) => {
        throw error;
      }
    );

    assert.deepEqual(updateQuery, {
      _id: 'application-id',
      user: 'current-user',
    });
    assert.deepEqual(updateBody, { companyName: 'Updated company' });
  } finally {
    Application.findOneAndUpdate = originalFindOneAndUpdate;
  }
});
