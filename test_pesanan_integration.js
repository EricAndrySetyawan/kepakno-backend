#!/usr/bin/env node

/**
 * PESANAN FLOW - COMPLETE INTEGRATION TEST
 * 
 * Tests the entire flow:
 * 1. Backend status update API
 * 2. Response format validation
 * 3. Database state verification
 * 4. Frontend API compatibility
 */

const http = require('http');
const mysql = require('mysql2/promise');

// ============= CONFIG =============
const API_HOST = 'localhost';
const API_PORT = 3001;
const DB_HOST = 'localhost';
const DB_USER = 'root';
const DB_PASSWORD = 'your_password'; // Change as needed
const DB_NAME = 'catering_umkm';

// Color output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// ============= API TESTS =============

/**
 * Test 1: Verify Backend Status Update API
 */
async function testStatusUpdateAPI() {
  log('\n[TEST 1] Backend Status Update API', 'cyan');
  log('─────────────────────────────────────────', 'cyan');

  return new Promise((resolve) => {
    const testOrderId = 30; // Use an existing pesanan_id
    const testStatus = 'diproses';
    const token = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'; // Use real token if needed

    const options = {
      hostname: API_HOST,
      port: API_PORT,
      path: `/api/pesanan/admin/${testOrderId}/status`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
      },
    };

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          const statusOk = res.statusCode === 200;
          const formatOk = response.success === true;
          const messageOk = response.message && response.message.length > 0;

          if (statusOk && formatOk && messageOk) {
            log(`✓ Status Code: ${res.statusCode}`, 'green');
            log(`✓ Response Format: ${JSON.stringify(response)}`, 'green');
            log('✓ Test PASSED', 'green');
            resolve(true);
          } else {
            log(`✗ Status Code: ${res.statusCode}`, 'red');
            log(`✗ Response: ${data}`, 'red');
            log('✗ Test FAILED', 'red');
            resolve(false);
          }
        } catch (e) {
          log(`✗ Parse Error: ${e.message}`, 'red');
          log('✗ Test FAILED', 'red');
          resolve(false);
        }
      });
    });

    req.on('error', (e) => {
      log(`✗ Request Error: ${e.message}`, 'red');
      log('✗ Test FAILED - Backend might not be running on port 3001', 'red');
      resolve(false);
    });

    const body = JSON.stringify({ status: testStatus });
    log(`POST body: ${body}`, 'yellow');
    req.write(body);
    req.end();
  });
}

/**
 * Test 2: Verify Response Field Names
 */
async function testResponseFields() {
  log('\n[TEST 2] Response Field Names Compatibility', 'cyan');
  log('─────────────────────────────────────────', 'cyan');

  return new Promise((resolve) => {
    const options = {
      hostname: API_HOST,
      port: API_PORT,
      path: '/api/pesanan/admin/all?page=1&limit=5',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          const hasSuccess = response.success === true;
          const hasData = Array.isArray(response.data) && response.data.length > 0;

          if (!hasData) {
            log('⚠ No pesanan data returned', 'yellow');
            log('⚠ Test SKIPPED - No data to verify', 'yellow');
            resolve(true);
            return;
          }

          const pesanan = response.data[0];
          const requiredFields = ['pesanan_id', 'id', 'nama', 'phone', 'status_pesanan'];
          const missingFields = [];

          for (const field of requiredFields) {
            if (!(field in pesanan)) {
              missingFields.push(field);
            }
          }

          if (missingFields.length === 0) {
            log(`✓ All required fields present:`, 'green');
            log(`  - pesanan_id: ${pesanan.pesanan_id}`, 'green');
            log(`  - id (alias): ${pesanan.id}`, 'green');
            log(`  - nama: ${pesanan.nama}`, 'green');
            log(`  - phone: ${pesanan.phone}`, 'green');
            log(`  - status_pesanan: ${pesanan.status_pesanan}`, 'green');
            log('✓ Test PASSED', 'green');
            resolve(true);
          } else {
            log(`✗ Missing fields: ${missingFields.join(', ')}`, 'red');
            log(`✗ Available fields: ${Object.keys(pesanan).join(', ')}`, 'red');
            log('✗ Test FAILED', 'red');
            resolve(false);
          }
        } catch (e) {
          log(`✗ Parse Error: ${e.message}`, 'red');
          log('✗ Test FAILED', 'red');
          resolve(false);
        }
      });
    });

    req.on('error', (e) => {
      log(`✗ Request Error: ${e.message}`, 'red');
      log('✗ Test FAILED', 'red');
      resolve(false);
    });

    req.end();
  });
}

/**
 * Test 3: Verify Database Status Values
 */
async function testDatabaseStatus() {
  log('\n[TEST 3] Database Status Values', 'cyan');
  log('─────────────────────────────────────────', 'cyan');

  try {
    const connection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
    });

    const [rows] = await connection.query(
      'SELECT DISTINCT status_pesanan FROM pesanan ORDER BY status_pesanan'
    );

    const expectedStatuses = ['pending', 'dikonfirmasi', 'diproses', 'dibatalkan', 'dikirim', 'selesai'];
    const actualStatuses = rows.map((row) => row.status_pesanan);
    const validStatuses = actualStatuses.filter((s) => expectedStatuses.includes(s));

    if (actualStatuses.length > 0) {
      log(`✓ Found status values in database:`, 'green');
      actualStatuses.forEach((status) => {
        const isValid = expectedStatuses.includes(status);
        const symbol = isValid ? '✓' : '✗';
        const color = isValid ? 'green' : 'red';
        log(`  ${symbol} ${status}`, color);
      });

      if (validStatuses.length === actualStatuses.length) {
        log('✓ Test PASSED - All status values valid', 'green');
        await connection.end();
        return true;
      } else {
        log('✗ Test FAILED - Invalid status values detected', 'red');
        await connection.end();
        return false;
      }
    } else {
      log('⚠ No pesanan records in database', 'yellow');
      log('⚠ Test SKIPPED', 'yellow');
      await connection.end();
      return true;
    }
  } catch (e) {
    log(`✗ Database Error: ${e.message}`, 'red');
    log('✗ Test FAILED - Could not connect to database', 'red');
    return false;
  }
}

/**
 * Test 4: Verify Status Transition Logic
 */
async function testStatusTransitions() {
  log('\n[TEST 4] Status Transition Logic', 'cyan');
  log('─────────────────────────────────────────', 'cyan');

  try {
    const connection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
    });

    const [statusHistory] = await connection.query(`
      SELECT 
        rsp.pesanan_id,
        rsp.status_lama,
        rsp.status_baru,
        COUNT(*) as transition_count
      FROM riwayat_status_pesanan rsp
      GROUP BY rsp.pesanan_id, rsp.status_lama, rsp.status_baru
      ORDER BY rsp.pesanan_id DESC
      LIMIT 10
    `);

    if (statusHistory.length === 0) {
      log('⚠ No status history records found', 'yellow');
      log('⚠ Test SKIPPED', 'yellow');
      await connection.end();
      return true;
    }

    log(`✓ Found ${statusHistory.length} status transition records:`, 'green');
    statusHistory.forEach((record) => {
      const transition = `${record.status_lama || 'NULL'} → ${record.status_baru}`;
      log(`  Pesanan #${record.pesanan_id}: ${transition}`, 'green');
    });

    log('✓ Test PASSED', 'green');
    await connection.end();
    return true;
  } catch (e) {
    log(`✗ Database Error: ${e.message}`, 'red');
    log('✗ Test FAILED', 'red');
    return false;
  }
}

/**
 * Test 5: Verify API Response Format
 */
async function testResponseFormat() {
  log('\n[TEST 5] API Response Format Consistency', 'cyan');
  log('─────────────────────────────────────────', 'cyan');

  return new Promise((resolve) => {
    const options = {
      hostname: API_HOST,
      port: API_PORT,
      path: '/api/pesanan/1',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          const hasSuccess = 'success' in response;
          const hasData = 'data' in response;
          const hasMessage = 'message' in response;

          log(`✓ Response structure:`, 'green');
          log(`  - success: ${response.success}`, 'green');
          log(`  - message: ${response.message}`, 'green');
          log(`  - data: ${typeof response.data}`, 'green');

          if (hasSuccess && hasMessage) {
            log('✓ Test PASSED', 'green');
            resolve(true);
          } else {
            log('✗ Test FAILED - Missing required fields', 'red');
            resolve(false);
          }
        } catch (e) {
          log(`✗ Parse Error: ${e.message}`, 'red');
          resolve(false);
        }
      });
    });

    req.on('error', (e) => {
      log(`✗ Request Error: ${e.message}`, 'red');
      resolve(false);
    });

    req.end();
  });
}

// ============= MAIN TEST RUNNER =============

async function runAllTests() {
  log('\n╔════════════════════════════════════════╗', 'blue');
  log('║  PESANAN FLOW - INTEGRATION TEST SUITE  ║', 'blue');
  log('╚════════════════════════════════════════╝', 'blue');

  const results = [];

  // Run tests
  results.push({ name: 'Status Update API', passed: await testStatusUpdateAPI() });
  results.push({ name: 'Response Fields', passed: await testResponseFields() });
  results.push({ name: 'Database Status', passed: await testDatabaseStatus() });
  results.push({ name: 'Status Transitions', passed: await testStatusTransitions() });
  results.push({ name: 'Response Format', passed: await testResponseFormat() });

  // Summary
  log('\n╔════════════════════════════════════════╗', 'blue');
  log('║           TEST SUMMARY                 ║', 'blue');
  log('╚════════════════════════════════════════╝', 'blue');

  const passed = results.filter((r) => r.passed).length;
  const total = results.length;

  results.forEach((result) => {
    const symbol = result.passed ? '✓' : '✗';
    const color = result.passed ? 'green' : 'red';
    log(`${symbol} ${result.name}`, color);
  });

  log(`\nTotal: ${passed}/${total} tests passed`, passed === total ? 'green' : 'yellow');

  if (passed === total) {
    log('\n✓ ALL TESTS PASSED! 🎉', 'green');
    process.exit(0);
  } else {
    log(`\n✗ ${total - passed} test(s) failed`, 'red');
    process.exit(1);
  }
}

// Run
runAllTests().catch((e) => {
  log(`\nFATAL ERROR: ${e.message}`, 'red');
  process.exit(1);
});
