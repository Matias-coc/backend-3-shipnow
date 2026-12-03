import { expect } from 'chai';
import { ERROR_DICTIONARY } from '../../src/errors/errorDictionary.js';

export const expectSuccess = (response, httpStatus) => {
  expect(response.status, 'status HTTP').to.equal(httpStatus)
  const { pagination, ...body } = response.body;
  expect(body).to.have.all.keys('status', 'message', 'payload');
  expect(response.body.status).to.equal('success');
  expect(response.body.message).to.be.a('string');
};

export const expectError = (response, httpStatus, errorCode) => {
  expect(response.status, 'status HTTP').to.equal(httpStatus);
  expect(response.body).to.have.all.keys('status', 'error', 'message');
  expect(response.body.status).to.equal('error');
  expect(response.body.error).to.equal(errorCode);
  expect(response.body.message).to.equal(ERROR_DICTIONARY[errorCode].message);
};
