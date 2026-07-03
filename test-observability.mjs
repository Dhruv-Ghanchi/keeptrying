// Using native fetch
import crypto from 'crypto';

const KEYCLOAK_URL = 'http://localhost:8080';
const REALM = 'globetrotter';
const CLIENT_ID = 'globetrotter-web';
const KONG_URL = 'http://localhost:8000';

async function getToken(username, password) {
    const params = new URLSearchParams();
    params.append('client_id', CLIENT_ID);
    params.append('username', username);
    params.append('password', password);
    params.append('grant_type', 'password');

    const response = await fetch(`${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params
    });
    
    if (!response.ok) {
        throw new Error(`Failed to get token for ${username}: ${await response.text()}`);
    }
    const data = await response.json();
    return data.access_token;
}

async function testEndpoint(name, url, token, expectedStatus) {
    console.log(`\n--- Testing ${name} ---`);
    console.log(`GET ${url}`);
    
    const headers = {
        'x-request-id': crypto.randomUUID()
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
        method: 'GET',
        headers
    });

    const body = await response.text();
    console.log(`Status: ${response.status}`);
    if (response.status !== expectedStatus) {
        console.error(`❌ FAILED: Expected ${expectedStatus}, got ${response.status}`);
        console.error(`Response: ${body}`);
        return false;
    }
    console.log(`✅ PASSED: Got expected status ${expectedStatus}`);
    return true;
}

async function runTests() {
    try {
        console.log("Getting token for testuser (role: user)...");
        const userToken = await getToken('testuser', 'password');
        
        console.log("Getting token for adminuser (role: admin)...");
        const adminToken = await getToken('adminuser', 'adminpass');

        let allPassed = true;

        // Unauthorized access (No token) -> /api/trips (Should be blocked by Kong)
        const p0 = await testEndpoint('unauthorized access (no token) -> /api/trips', `${KONG_URL}/api/trips`, null, 401);
        allPassed = allPassed && p0;

        // testuser -> /api/trips (Requires 'user' role)
        const p1 = await testEndpoint('testuser requesting /api/trips', `${KONG_URL}/api/trips`, userToken, 200);
        allPassed = allPassed && p1;

        // testuser -> /api/admin/stats (Requires 'admin' role)
        const p2 = await testEndpoint('testuser requesting /api/admin/stats', `${KONG_URL}/api/admin/stats`, userToken, 403);
        allPassed = allPassed && p2;

        // adminuser -> /api/admin/stats (Requires 'admin' role)
        const p3 = await testEndpoint('adminuser requesting /api/admin/stats', `${KONG_URL}/api/admin/stats`, adminToken, 200);
        allPassed = allPassed && p3;

        // adminuser -> /api/trips (Requires 'user' role) - expect 403 since adminuser doesn't have 'user' role
        const p4 = await testEndpoint('adminuser requesting /api/trips', `${KONG_URL}/api/trips`, adminToken, 403);
        allPassed = allPassed && p4;

        if (allPassed) {
            console.log("\n✅ ALL RBAC TESTS PASSED!");
        } else {
            console.log("\n❌ SOME TESTS FAILED.");
            process.exit(1);
        }

    } catch (e) {
        console.error("Test execution failed:", e);
        process.exit(1);
    }
}

runTests();
