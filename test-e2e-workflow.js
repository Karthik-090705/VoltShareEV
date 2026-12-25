/**
 * VoltShare Complete End-to-End Workflow Verification Suite
 * Tests all core modules:
 * 1. Auth & Role-Based Access Control
 * 2. Charger Registration & Geospatial Discovery
 * 3. Location Privacy (Exact Address Masking & Post-Approval Unlocking)
 * 4. Booking Lifecycle (Pending -> Accepted -> Confirmed -> Completed)
 * 5. Payment & Revenue Splitting (Gross Value, Platform Take, Host Earnings)
 * 6. Review & Rating Recalculation
 * 7. Super Admin Analytics & CSV Reports
 */

const BASE_URL = process.env.API_URL || 'http://localhost:5000/api';

async function runTests() {
  console.log('⚡ ==============================================================');
  console.log('🚀 VOLTSHARE PRODUCTION ECOSYSTEM E2E INTEGRATION TEST SUITE');
  console.log('⚡ ==============================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // 0. Health Check
    console.log('📋 STEP 0: Backend Health Check');
    const healthRes = await fetch(`${BASE_URL}/health`);
    const healthData = await healthRes.json();
    assert(healthRes.ok && healthData.status === 'ok', 'Server is healthy and responding');

    // 1. Authentication
    console.log('\n📋 STEP 1: Authentication & Role Authorization');
    // Admin login
    const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@voltshare.com', password: 'Admin@123' }),
    });
    const adminData = await adminLoginRes.json();
    if (!adminLoginRes.ok) console.log('Admin login error:', adminData);
    assert(adminLoginRes.ok && adminData.user && adminData.user.role === 'SUPER_ADMIN', 'Super Admin logged in successfully');
    const adminToken = adminData.token;

    // Host login
    const hostLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'sarah@voltshare.com', password: 'Host@123' }),
    });
    const hostData = await hostLoginRes.json();
    if (!hostLoginRes.ok) console.log('Host login error:', hostData);
    assert(hostLoginRes.ok && hostData.user && hostData.user.role === 'CHARGER_GIVER', 'Charger Host (Sarah) logged in successfully');
    const hostToken = hostData.token;

    // Borrower login
    const borrowerLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'elena@voltshare.com', password: 'User@123' }),
    });
    const borrowerData = await borrowerLoginRes.json();
    if (!borrowerLoginRes.ok) console.log('Borrower login error:', borrowerData);
    assert(borrowerLoginRes.ok && borrowerData.user && borrowerData.user.role === 'BORROWER', 'EV Driver (Elena) logged in successfully');
    assert(borrowerData.user.roles && borrowerData.user.roles.includes('CHARGER_GIVER'), 'Elena has dual roles enabled (BORROWER + CHARGER_GIVER)');
    const borrowerToken = borrowerData.token;

    // Test Role Switching with the same account
    const switchRoleRes = await fetch(`${BASE_URL}/auth/switch-role`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${borrowerToken}` },
    });
    const switchData = await switchRoleRes.json();
    assert(switchRoleRes.ok && switchData.user.role === 'CHARGER_GIVER', 'Elena successfully switched to CHARGER_GIVER with same account');

    // Switch back to BORROWER for remaining booking workflow
    const switchBackRes = await fetch(`${BASE_URL}/auth/switch-role`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${switchData.token}` },
    });
    const switchBackData = await switchBackRes.json();
    assert(switchBackRes.ok && switchBackData.user.role === 'BORROWER', 'Elena successfully switched back to BORROWER mode');

    // 2. Geospatial Charger Discovery & Location Privacy
    console.log('\n📋 STEP 2: Geospatial Discovery & Location Privacy Verification');
    const nearbyRes = await fetch(`${BASE_URL}/chargers/nearby?latitude=30.2450&longitude=-97.7410&radiusMiles=25`, {
      headers: { Authorization: `Bearer ${borrowerToken}` },
    });
    const nearbyData = await nearbyRes.json();
    assert(nearbyRes.ok && nearbyData.chargers.length > 0, `Discovered ${nearbyData.chargers.length} nearby stations via 2dsphere index`);

    // Find Sarah's private station
    const sarahStation = nearbyData.chargers.find((c) => {
      const hId = c.hostId?._id ? c.hostId._id.toString() : c.hostId?.toString();
      return hId === hostData.user.id || c.name.includes('Travis Heights');
    });
    const privateStation = sarahStation || nearbyData.chargers.find((c) => c.isPrivate);
    assert(privateStation !== undefined, 'Found private shared station in search results');

    // Verify Street Address Privacy Masking before approval
    assert(
      privateStation.address.street.includes('Exact address revealed') ||
      privateStation.address.street.includes('after owner approval'),
      'Location Privacy: Exact street address is HIDDEN from borrower before owner approval'
    );

    // 3. Booking Creation
    console.log('\n📋 STEP 3: Borrower Booking Request Workflow');
    const bookingRes = await fetch(`${BASE_URL}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${borrowerToken}`,
      },
      body: JSON.stringify({
        chargerId: privateStation._id || privateStation.id,
        bookingDate: '2026-11-25',
        startTime: '13:00',
        durationHours: 2,
        vehicleDetails: {
          make: 'Tesla',
          model: 'Model 3',
          licensePlate: 'TX-ELN-33',
        },
      }),
    });
    const bookingData = await bookingRes.json();
    assert(bookingRes.ok && bookingData.booking.status === 'PENDING', `Created booking request #${bookingData.booking?.bookingCode} (Status: PENDING)`);
    const newBookingId = bookingData.booking._id;

    // 4. Host Request Inspection & Approval
    console.log('\n📋 STEP 4: Host Approval & Location Unlock');
    const acceptRes = await fetch(`${BASE_URL}/bookings/${newBookingId}/accept`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${hostToken}` },
    });
    const acceptData = await acceptRes.json();
    if (!acceptRes.ok) console.log('Accept error:', acceptData);
    assert(acceptRes.ok && acceptData.booking && acceptData.booking.status === 'ACCEPTED', 'Host approved booking request (Status: ACCEPTED)');
    assert(acceptData.booking?.exactLocationRevealed === true, 'Host approval unlocked exact street location flag');

    // Verify Borrower now sees unlocked exact street address!
    const borrowerBookingsRes = await fetch(`${BASE_URL}/bookings/my-bookings`, {
      headers: { Authorization: `Bearer ${borrowerToken}` },
    });
    const borrowerBookingsData = await borrowerBookingsRes.json();
    const verifiedBooking = borrowerBookingsData.bookings.find((b) => b._id === newBookingId);
    assert(
      verifiedBooking && verifiedBooking.chargerAddress && verifiedBooking.chargerAddress.street && !verifiedBooking.chargerAddress.street.includes('hidden'),
      `Location Privacy Verified: Borrower now sees exact confirmed street: "${verifiedBooking?.chargerAddress?.street}"`
    );

    // 5. Payment & Revenue Disbursement
    console.log('\n📋 STEP 5: Payment Verification & Revenue Separation');
    const payRes = await fetch(`${BASE_URL}/payments/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${borrowerToken}`,
      },
      body: JSON.stringify({
        bookingId: newBookingId,
        isSimulated: true,
        paymentMethod: 'Razorpay UPI',
      }),
    });
    const payData = await payRes.json();
    assert(payRes.ok && payData.booking.status === 'CONFIRMED', 'Payment verified: Booking status updated to CONFIRMED');
    assert(payData.transaction !== undefined, `Transaction #${payData.transaction?.transactionId} recorded in ledger`);

    // Verify revenue calculation rule
    const gross = payData.transaction.grossAmount;
    const commission = payData.transaction.platformCommission;
    const hostEarnings = payData.transaction.hostEarnings;
    assert(
      Math.abs(gross - (commission + hostEarnings)) < 0.05,
      `Revenue math verified: Gross ($${gross}) = Platform Commission ($${commission}) + Host Net ($${hostEarnings})`
    );

    // 6. Complete Session & Review
    console.log('\n📋 STEP 6: Session Completion & Review System');
    const completeRes = await fetch(`${BASE_URL}/bookings/${newBookingId}/complete`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${hostToken}` },
    });
    const completeData = await completeRes.json();
    assert(completeRes.ok && completeData.booking.status === 'COMPLETED', 'Session marked as COMPLETED');

    const reviewRes = await fetch(`${BASE_URL}/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${borrowerToken}`,
      },
      body: JSON.stringify({
        bookingId: newBookingId,
        rating: 5,
        comment: 'Flawless charging speed and great host communication!',
      }),
    });
    const reviewData = await reviewRes.json();
    assert(reviewRes.ok && reviewData.success, 'Driver review submitted and station rating updated');

    // 7. Super Admin Dashboard Verification
    console.log('\n📋 STEP 7: Super Admin Overview & CSV Reports');
    const overviewRes = await fetch(`${BASE_URL}/admin/overview`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const overviewData = await overviewRes.json();
    if (!overviewRes.ok) console.log('Admin overview error:', overviewData);
    assert(overviewRes.ok && overviewData.overview && overviewData.overview.grossTransactionValue > 0, `Admin overview reports Gross Volume: $${overviewData.overview?.grossTransactionValue}`);

    const reportRes = await fetch(`${BASE_URL}/admin/reports/export?type=revenue`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const reportCsv = await reportRes.text();
    if (!reportRes.ok) console.log('Admin report error:', reportCsv);
    assert(reportRes.ok && reportCsv.includes('TransactionID'), 'Admin revenue CSV report generated and downloaded successfully');

    console.log('\n⚡ ==============================================================');
    console.log(`🏁 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log('⚡ ==============================================================');

    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('Fatal error during test execution:', err);
    process.exit(1);
  }
}

runTests();
