const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://mvnbzcxgbltzkxodxicr.supabase.co';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function run() {
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/`, {
      headers: {
        'apikey': serviceRoleKey,
        'Authorization': `Bearer ${serviceRoleKey}`
      }
    });
    const spec = await res.json();
    console.log('Paths available:');
    console.log(Object.keys(spec.paths));
  } catch (err) {
    console.error('Error fetching OpenAPI spec:', err);
  }
}

run();
