async function testApi() {
  console.log('Fetching categories from local server...');
  try {
    const response = await fetch('http://localhost:5000/api/categories');
    const data = await response.json();
    console.log('✅ Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('❌ API Call Failed:', error.message);
  }
}

testApi();
