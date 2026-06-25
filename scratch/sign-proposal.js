const http = require('http');

const token = '0528727d83dd1f39172f75fb3f561f2177d6c29fff81090a';
const data = JSON.stringify({
  signatureName: 'John Client E2E',
  signatureData: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  signatureEmail: 'client-test@example.com',
  signaturePhone: '+94 77 111 2222'
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: `/api/proposals/share/${token}`,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

console.log('Sending mock signature request to API...');
const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    console.log(`Status Code: ${res.statusCode}`);
    console.log('Response Body:');
    try {
      console.log(JSON.stringify(JSON.parse(body), null, 2));
    } catch (e) {
      console.log(body);
    }
  });
});

req.on('error', (e) => {
  console.error(`Problem with request: ${e.message}`);
});

req.write(data);
req.end();
