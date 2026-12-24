const https = require('https');

const options = {
  hostname: 'mvnbzcxgbltzkxodxicr.supabase.co',
  path: '/rest/v1/',
  headers: {
    'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY
  }
};

https.get(options, (res) => {
  console.log('Status Code:', res.statusCode);
  console.log('Headers:', res.headers);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('Body:', data.substring(0, 500));
  });
}).on('error', (err) => {
  console.error('Error:', err.message);
});
