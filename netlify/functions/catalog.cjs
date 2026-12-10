const catalogHandler = require('../../api/catalog.js');

exports.handler = async function handler(event) {
  const method = event.httpMethod || 'GET';
  const request = { method, headers: event.headers || {}, queryStringParameters: event.queryStringParameters || {} };
  let statusCode = 200;
  let headers = {};
  let body = '';

  const response = {
    setHeader(name, value) { headers[name] = value; },
    end(value) { body = value || ''; }
  };

  await catalogHandler(request, response);
  statusCode = response.statusCode || statusCode;

  return {
    statusCode,
    headers: { ...headers, 'Cache-Control': headers['Cache-Control'] || 'public, s-maxage=21600, stale-while-revalidate=3600' },
    body
  };
};
