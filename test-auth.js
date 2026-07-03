const http = require('http');

async function main() {
    console.log("1. Getting admin token...");
    const adminRes = await fetch('http://localhost:8080/realms/master/protocol/openid-connect/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            client_id: 'admin-cli',
            username: 'admin',
            password: 'change_me_securely',
            grant_type: 'password'
        })
    });
    const adminData = await adminRes.json();
    if (!adminData.access_token) {
        console.error("Failed to get admin token:", adminData);
        return;
    }
    const adminToken = adminData.access_token;
    console.log("Admin token acquired.");

    console.log("2. Creating realm 'globetrotter'...");
    const realmRes = await fetch('http://localhost:8080/admin/realms', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
            realm: 'globetrotter',
            enabled: true,
            registrationAllowed: true,
            clients: [{
                clientId: 'globetrotter-web',
                enabled: true,
                publicClient: true,
                directAccessGrantsEnabled: true,
                redirectUris: ['http://localhost:3001/*'],
                webOrigins: ['http://localhost:3001']
            }],
            users: [{
                username: 'testuser',
                enabled: true,
                email: 'testuser@example.com',
                firstName: 'Test',
                lastName: 'User',
                credentials: [{
                    type: 'password',
                    value: 'password',
                    temporary: false
                }]
            }]
        })
    });
    
    if (realmRes.ok || realmRes.status === 409) {
        console.log("Realm 'globetrotter' created or already exists.");
    } else {
        console.error("Failed to create realm:", await realmRes.text());
        return;
    }

    // Wait a second for Keycloak to process the realm
    await new Promise(r => setTimeout(r, 1000));

    console.log("3. Getting user token for testuser...");
    const userRes = await fetch('http://localhost:8080/realms/globetrotter/protocol/openid-connect/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            client_id: 'globetrotter-web',
            username: 'testuser',
            password: 'password',
            grant_type: 'password'
        })
    });
    const userData = await userRes.json();
    if (!userData.access_token) {
        console.error("Failed to get user token:", userData);
        return;
    }
    const userToken = userData.access_token;
    console.log("User token acquired!");
    
    console.log("4. Firing authenticated request via Kong...");
    const apiRes = await fetch('http://localhost:8000/api/trips', {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${userToken}`
        }
    });
    
    console.log(`API Response Status: ${apiRes.status}`);
    const apiData = await apiRes.json();
    console.log("API Response Body:", apiData);
}

main().catch(console.error);
