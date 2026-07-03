import fs from 'fs';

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
    const adminToken = adminData.access_token;
    
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
    };

    console.log("2. Creating roles 'user' and 'admin'...");
    await fetch('http://localhost:8080/admin/realms/globetrotter/roles', {
        method: 'POST', headers, body: JSON.stringify({ name: 'user' })
    });
    await fetch('http://localhost:8080/admin/realms/globetrotter/roles', {
        method: 'POST', headers, body: JSON.stringify({ name: 'admin' })
    });

    console.log("3. Fetching roles to get IDs...");
    const rolesRes = await fetch('http://localhost:8080/admin/realms/globetrotter/roles', { headers });
    const roles = await rolesRes.json();
    const userRole = roles.find(r => r.name === 'user');
    const adminRole = roles.find(r => r.name === 'admin');

    console.log("4. Fetching testuser to assign 'user' role...");
    const usersRes = await fetch('http://localhost:8080/admin/realms/globetrotter/users?username=testuser', { headers });
    const users = await usersRes.json();
    if (users.length > 0) {
        const testuserId = users[0].id;
        await fetch(`http://localhost:8080/admin/realms/globetrotter/users/${testuserId}/role-mappings/realm`, {
            method: 'POST', headers, body: JSON.stringify([userRole])
        });
        console.log("Assigned 'user' role to testuser.");
    }

    console.log("5. Creating 'adminuser' and assigning 'admin' role...");
    await fetch('http://localhost:8080/admin/realms/globetrotter/users', {
        method: 'POST', headers, body: JSON.stringify({
            username: 'adminuser',
            enabled: true,
            email: 'admin@example.com',
            firstName: 'Admin',
            lastName: 'User',
            credentials: [{ type: 'password', value: 'adminpass', temporary: false }]
        })
    });
    
    // Fetch newly created admin user
    const adminUsersRes = await fetch('http://localhost:8080/admin/realms/globetrotter/users?username=adminuser', { headers });
    const adminUsers = await adminUsersRes.json();
    if (adminUsers.length > 0) {
        const adminUserId = adminUsers[0].id;
        await fetch(`http://localhost:8080/admin/realms/globetrotter/users/${adminUserId}/role-mappings/realm`, {
            method: 'POST', headers, body: JSON.stringify([adminRole])
        });
        console.log("Assigned 'admin' role to adminuser.");
    }
    
    console.log("RBAC Setup in Keycloak complete.");
}

main().catch(console.error);
