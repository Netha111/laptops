const https = require('https');

const options = {
  hostname: 'mvnbzcxgbltzkxodxicr.supabase.co',
  path: '/rest/v1/',
  headers: {
    'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY
  }
};

https.get(options, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const swagger = JSON.parse(data);
      console.log('Available tables/paths in REST API:');
      console.log(Object.keys(swagger.paths || {}));
    } catch (e) {
      console.error('Error parsing JSON:', e.message);
      console.log('Response was:', data.substring(0, 1000));
    }
  });
}).on('error', (err) => {
  console.error('Error:', err.message);
});
