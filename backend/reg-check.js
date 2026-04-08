async function testRegister() {
  console.log('Testing registration API...');
  const data = {
    name: 'Test Agent Author',
    email: `test_${Date.now()}@test.com`,
    password: 'password123'
  };
  
  try {
    const res = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    console.log('✅ Result:', JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('❌ Failed:', error.message);
  }
}

testRegister();
