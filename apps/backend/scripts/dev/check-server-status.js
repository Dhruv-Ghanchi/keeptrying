/**
 * Check if server is running and responding
 */

import http from 'http';

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/health',
    method: 'GET',
    timeout: 2000
};

console.log('🔍 Checking if server is running on port 3000...\n');

const req = http.request(options, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
        data += chunk;
    });
    
    res.on('end', () => {
        try {
            const response = JSON.parse(data);
            if (response.success) {
                console.log('✅ Server IS running and responding!');
                console.log('   Response:', response.message);
                console.log('');
                console.log('🎉 Your server is ready!');
                console.log('   Try signup/login in your browser now.');
                console.log('');
                process.exit(0);
            } else {
                console.log('⚠️  Server responded but with unexpected format');
                console.log('   Response:', data);
                process.exit(1);
            }
        } catch (error) {
            console.log('⚠️  Server responded but response is not JSON');
            console.log('   Response:', data);
            process.exit(1);
        }
    });
});

req.on('error', (error) => {
    if (error.code === 'ECONNREFUSED') {
        console.log('❌ Server is NOT running on port 3000');
        console.log('   Something else is using the port, or server crashed.');
        console.log('');
        console.log('💡 Solution:');
        console.log('   1. Kill the process using port 3000');
        console.log('   2. Then run: node server.js');
    } else {
        console.log('❌ Error checking server:', error.message);
    }
    process.exit(1);
});

req.on('timeout', () => {
    console.log('❌ Request timed out - server might not be responding');
    req.destroy();
    process.exit(1);
});

req.end();




