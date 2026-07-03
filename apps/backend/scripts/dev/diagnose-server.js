/**
 * Diagnose Server Status
 * 
 * Checks if the server is running and responding correctly
 */

import dotenv from 'dotenv';
dotenv.config();

const API_URL = 'http://localhost:3000/api';

console.log('🔍 Diagnosing server status...\n');

// Test 1: Check if server is responding
console.log('Test 1: Checking if server is running...');
try {
    const healthResponse = await fetch(`${API_URL}/health`);
    if (healthResponse.ok) {
        const healthData = await healthResponse.json();
        console.log('✅ Server is running and responding');
        console.log(`   Response: ${JSON.stringify(healthData)}\n`);
    } else {
        console.log(`⚠️  Server responded with status ${healthResponse.status}\n`);
    }
} catch (error) {
    console.error('❌ Server is NOT running or not accessible');
    console.error(`   Error: ${error.message}`);
    console.error('\n💡 Solution: Start the server with: npm start\n');
    process.exit(1);
}

// Test 2: Test login endpoint (should return 401 for invalid credentials, not 500)
console.log('Test 2: Testing login endpoint...');
try {
    const loginResponse = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'nonexistent@test.com', password: 'wrongpassword' })
    });
    const loginData = await loginResponse.json();
    
    if (loginResponse.status === 401) {
        console.log('✅ Login endpoint is working (returned 401 as expected)');
    } else if (loginResponse.status === 500) {
        console.error('❌ Login endpoint is returning 500 errors!');
        console.error(`   Error: ${JSON.stringify(loginData, null, 2)}\n`);
        console.error('💡 Check the server terminal for error messages');
        console.error('💡 Check error.log file for detailed error information\n');
        process.exit(1);
    } else {
        console.log(`⚠️  Login endpoint returned status ${loginResponse.status}`);
        console.log(`   Response: ${JSON.stringify(loginData, null, 2)}\n`);
    }
} catch (error) {
    console.error('❌ Error testing login endpoint:', error.message);
    process.exit(1);
}

// Test 3: Test signup endpoint
console.log('Test 3: Testing signup endpoint...');
try {
    const signupResponse = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'diagnostictest@example.com', password: 'test123456' })
    });
    const signupData = await signupResponse.json();
    
    if (signupResponse.status === 201 || signupResponse.status === 409) {
        console.log('✅ Signup endpoint is working');
        if (signupResponse.status === 409) {
            console.log('   (User already exists, which is expected)');
        }
    } else if (signupResponse.status === 500) {
        console.error('❌ Signup endpoint is returning 500 errors!');
        console.error(`   Error: ${JSON.stringify(signupData, null, 2)}\n`);
        console.error('💡 Check the server terminal for error messages');
        console.error('💡 Check error.log file for detailed error information\n');
        process.exit(1);
    } else {
        console.log(`⚠️  Signup endpoint returned status ${signupResponse.status}`);
        console.log(`   Response: ${JSON.stringify(signupData, null, 2)}\n`);
    }
} catch (error) {
    console.error('❌ Error testing signup endpoint:', error.message);
    process.exit(1);
}

console.log('\n✅ All tests passed! Server is working correctly.');
console.log('💡 If you\'re still seeing 500 errors in the browser:');
console.log('   1. Make sure the server is running (npm start)');
console.log('   2. Check the browser console for the actual error message');
console.log('   3. Check the server terminal for error messages');
console.log('   4. Clear browser cache and try again\n');



