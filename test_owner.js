const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/owner',
  method: 'GET',
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', chunk => { data += chunk; });
  res.on('end', () => {
    console.log(`STATUS: ${res.statusCode}`);
    if (res.statusCode === 500 || data.includes('Error')) {
      // Find the error trace in HTML
      const match = data.match(/<title>.*?Error:.*?<\/title>/) || data.match(/<h1.*?>.*?<\/h1>/);
      console.log('Error snippet:', match ? match[0] : 'No error snippet found');
      
      const errorRegex = /Error: [^<]+/g;
      const errors = data.match(errorRegex);
      if (errors) {
        console.log('Found errors:', errors);
      }
    } else {
      console.log('Headers:', res.headers);
    }
  });
});

req.on('error', error => {
  console.error(error);
});
req.end();
