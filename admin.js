// Constants
const API_URL = 'http://localhost:5000/api';

// DOM Elements
const adminLoginForm = document.getElementById('admin-login-form');
const adminLoginError = document.getElementById('admin-login-error');
const adminLogin = document.getElementById('admin-login');
const adminDashboard = document.getElementById('admin-dashboard');
const adminName = document.getElementById('admin-name');
const adminLogout = document.getElementById('admin-logout');
const adminTabs = document.querySelectorAll('.admin-tab');
const adminSections = document.querySelectorAll('.admin-section');

// Stats Elements
const statTotalUsers = document.getElementById('stat-total-users');
const statTotalPayments = document.getElementById('stat-total-payments');
const statPendingPayouts = document.getElementById('stat-pending-payouts');
const statActiveUsers = document.getElementById('stat-active-users');

// Tables
const usersTableBody = document.getElementById('users-table-body');
const payoutsTableBody = document.getElementById('payouts-table-body');
const paymentsTableBody = document.getElementById('payments-table-body');
const adminsTableBody = document.getElementById('admins-table-body');

// Filters
const usersFilter = document.getElementById('users-filter');
const payoutsFilter = document.getElementById('payouts-filter');
const paymentsFilter = document.getElementById('payments-filter');

// Search inputs
const usersSearch = document.getElementById('users-search');
const payoutsSearch = document.getElementById('payouts-search');
const paymentsSearch = document.getElementById('payments-search');
const adminsSearch = document.getElementById('admins-search');

// Pagination
const usersPagination = document.getElementById('users-pagination');
const payoutsPagination = document.getElementById('payouts-pagination');
const paymentsPagination = document.getElementById('payments-pagination');

// Modals
const userModal = document.getElementById('user-modal');
const payoutModal = document.getElementById('payout-modal');
const paymentModal = document.getElementById('payment-modal');
const addAdminModal = document.getElementById('add-admin-modal');
const updatePayoutModal = document.getElementById('update-payout-modal');

// Modal close buttons
const modalCloseButtons = document.querySelectorAll('.admin-modal-close');

// Forms
const addAdminForm = document.getElementById('add-admin-form');
const updatePayoutForm = document.getElementById('update-payout-form');

// Add Admin Button
const addAdminBtn = document.getElementById('add-admin-btn');

// State
let currentAdminData = null;
let currentPage = {
    users: 1,
    payouts: 1,
    payments: 1
};
let currentFilters = {
    users: 'all',
    payouts: 'all',
    payments: 'all'
};
let currentSearch = {
    users: '',
    payouts: '',
    payments: '',
    admins: ''
};

// Check if admin is logged in
function checkAdminSession() {
    const adminToken = localStorage.getItem('adminToken');
    const adminData = JSON.parse(localStorage.getItem('adminData') || '{}');
    
    if (adminToken && adminData && adminData._id) {
        // Set current admin data
        currentAdminData = adminData;
        
        // Show admin name
        adminName.textContent = adminData.username || adminData.email;
        
        // Show dashboard
        adminLogin.style.display = 'none';
        adminDashboard.style.display = 'block';
        
        // Load initial data
        loadDashboardData();
    } else {
        // Show login form
        adminLogin.style.display = 'block';
        adminDashboard.style.display = 'none';
    }
}

// Load dashboard data
async function loadDashboardData() {
    try {
        // Load stats
        await loadStats();
        
        // Load users
        await loadUsers();
        
        // Load payouts
        await loadPayouts();
        
        // Load payments
        await loadPayments();
        
        // Load admins
        await loadAdmins();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showError('Failed to load dashboard data. Please try again.');
    }
}

// Load stats
async function loadStats() {
    try {
        // In a real application, you would fetch this data from the server
        // For now, we'll use placeholder data
        
        // Get total users count
        const usersResponse = await fetchWithAuth(`${API_URL}/admin/users`);
        const users = await usersResponse.json();
        
        // Update stats
        statTotalUsers.textContent = users.length;
        statActiveUsers.textContent = users.filter(user => user.activeSession).length;
        
        // Get pending payouts count
        const payoutsResponse = await fetchWithAuth(`${API_URL}/payouts/admin/all?status=pending`);
        const payoutsData = await payoutsResponse.json();
        statPendingPayouts.textContent = payoutsData.total || 0;
        
        // Calculate total payments (placeholder)
        statTotalPayments.textContent = '₹' + (Math.floor(Math.random() * 100000) + 10000);
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load users
async function loadUsers(page = 1, filter = 'all', search = '') {
    try {
        // Fetch users from API
        const response = await fetchWithAuth(`${API_URL}/admin/users`);
        const users = await response.json();
        
        // Filter users based on filter and search
        let filteredUsers = users;
        
        if (filter === 'active') {
            filteredUsers = users.filter(user => user.activeSession);
        } else if (filter === 'inactive') {
            filteredUsers = users.filter(user => !user.activeSession);
        }
        
        if (search) {
            const searchLower = search.toLowerCase();
            filteredUsers = filteredUsers.filter(user => 
                user.name.toLowerCase().includes(searchLower) || 
                user.email.toLowerCase().includes(searchLower)
            );
        }
        
        // Clear table
        usersTableBody.innerHTML = '';
        
        // Pagination
        const itemsPerPage = 10;
        const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
        const startIndex = (page - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedUsers = filteredUsers.slice(startIndex, endIndex);
        
        // Populate table
        paginatedUsers.forEach(user => {
            const row = document.createElement('tr');
            
            // Format date
            const joinedDate = new Date(user.createdAt).toLocaleDateString();
            
            row.innerHTML = `
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>₹${user.balance || 0}</td>
                <td>
                    <span class="status-badge ${user.activeSession ? 'status-completed' : 'status-failed'}">
                        ${user.activeSession ? 'Active' : 'Inactive'}
                    </span>
                </td>
                <td>${joinedDate}</td>
                <td>
                    <button class="admin-action-btn view-btn" data-user-id="${user._id}">View</button>
                </td>
            `;
            
            usersTableBody.appendChild(row);
        });
        
        // Add event listeners to view buttons
        const viewButtons = usersTableBody.querySelectorAll('.view-btn');
        viewButtons.forEach(button => {
            button.addEventListener('click', () => {
                const userId = button.getAttribute('data-user-id');
                viewUserDetails(userId);
            });
        });
        
        // Update pagination
        updatePagination(usersPagination, page, totalPages, 'users');
    } catch (error) {
        console.error('Error loading users:', error);
        usersTableBody.innerHTML = `<tr><td colspan="6">Error loading users. Please try again.</td></tr>`;
    }
}

// Load payouts
async function loadPayouts(page = 1, filter = 'all', search = '') {
    try {
        // Fetch payouts from API
        const response = await fetchWithAuth(`${API_URL}/payouts/admin/all`);
        const payoutsData = await response.json();
        const payouts = payoutsData.payouts || [];
        
        // Filter payouts based on filter and search
        let filteredPayouts = payouts;
        
        if (filter !== 'all') {
            filteredPayouts = payouts.filter(payout => payout.status === filter);
        }
        
        if (search) {
            const searchLower = search.toLowerCase();
            filteredPayouts = filteredPayouts.filter(payout => 
                payout.user.name.toLowerCase().includes(searchLower) || 
                payout.user.email.toLowerCase().includes(searchLower) ||
                payout.referenceId.toLowerCase().includes(searchLower)
            );
        }
        
        // Clear table
        payoutsTableBody.innerHTML = '';
        
        // Pagination
        const itemsPerPage = 10;
        const totalPages = Math.ceil(filteredPayouts.length / itemsPerPage);
        const startIndex = (page - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedPayouts = filteredPayouts.slice(startIndex, endIndex);
        
        // Populate table
        paginatedPayouts.forEach(payout => {
            const row = document.createElement('tr');
            
            // Format date
            const payoutDate = new Date(payout.createdAt).toLocaleDateString();
            
            row.innerHTML = `
                <td>${payout.user.name}</td>
                <td>₹${payout.amount}</td>
                <td>${formatPaymentMethod(payout.paymentMethod)}</td>
                <td>
                    <span class="status-badge status-${payout.status}">
                        ${capitalizeFirstLetter(payout.status)}
                    </span>
                </td>
                <td>${payoutDate}</td>
                <td>
                    <button class="admin-action-btn view-btn" data-payout-id="${payout._id}">View</button>
                    ${payout.status === 'pending' ? `
                        <button class="admin-action-btn approve-btn" data-payout-id="${payout._id}">Process</button>
                    ` : ''}
                </td>
            `;
            
            payoutsTableBody.appendChild(row);
        });
        
        // Add event listeners to buttons
        const viewButtons = payoutsTableBody.querySelectorAll('.view-btn');
        viewButtons.forEach(button => {
            button.addEventListener('click', () => {
                const payoutId = button.getAttribute('data-payout-id');
                viewPayoutDetails(payoutId);
            });
        });
        
        const approveButtons = payoutsTableBody.querySelectorAll('.approve-btn');
        approveButtons.forEach(button => {
            button.addEventListener('click', () => {
                const payoutId = button.getAttribute('data-payout-id');
                openUpdatePayoutModal(payoutId);
            });
        });
        
        // Update pagination
        updatePagination(payoutsPagination, page, totalPages, 'payouts');
    } catch (error) {
        console.error('Error loading payouts:', error);
        payoutsTableBody.innerHTML = `<tr><td colspan="6">Error loading payouts. Please try again.</td></tr>`;
    }
}

// Load payments
async function loadPayments(page = 1, filter = 'all', search = '') {
    try {
        // In a real application, you would fetch this data from the server
        // For now, we'll use placeholder data
        const payments = [];
        
        // Generate some dummy payments
        for (let i = 1; i <= 20; i++) {
            const statuses = ['created', 'authorized', 'captured', 'refunded', 'failed'];
            const methods = ['card', 'netbanking', 'upi', 'wallet'];
            
            payments.push({
                _id: `payment_${i}`,
                user: {
                    _id: `user_${i % 5 + 1}`,
                    name: `User ${i % 5 + 1}`,
                    email: `user${i % 5 + 1}@example.com`
                },
                amount: Math.floor(Math.random() * 1000) + 100,
                status: statuses[i % statuses.length],
                method: methods[i % methods.length],
                createdAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000)
            });
        }
        
        // Filter payments based on filter and search
        let filteredPayments = payments;
        
        if (filter !== 'all') {
            filteredPayments = payments.filter(payment => payment.status === filter);
        }
        
        if (search) {
            const searchLower = search.toLowerCase();
            filteredPayments = filteredPayments.filter(payment => 
                payment.user.name.toLowerCase().includes(searchLower) || 
                payment.user.email.toLowerCase().includes(searchLower)
            );
        }
        
        // Clear table
        paymentsTableBody.innerHTML = '';
        
        // Pagination
        const itemsPerPage = 10;
        const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);
        const startIndex = (page - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedPayments = filteredPayments.slice(startIndex, endIndex);
        
        // Populate table
        paginatedPayments.forEach(payment => {
            const row = document.createElement('tr');
            
            // Format date
            const paymentDate = payment.createdAt.toLocaleDateString();
            
            row.innerHTML = `
                <td>${payment.user.name}</td>
                <td>₹${payment.amount}</td>
                <td>
                    <span class="status-badge status-${payment.status === 'captured' ? 'completed' : payment.status === 'failed' ? 'failed' : 'processing'}">
                        ${capitalizeFirstLetter(payment.status)}
                    </span>
                </td>
                <td>${capitalizeFirstLetter(payment.method)}</td>
                <td>${paymentDate}</td>
                <td>
                    <button class="admin-action-btn view-btn" data-payment-id="${payment._id}">View</button>
                </td>
            `;
            
            paymentsTableBody.appendChild(row);
        });
        
        // Add event listeners to view buttons
        const viewButtons = paymentsTableBody.querySelectorAll('.view-btn');
        viewButtons.forEach(button => {
            button.addEventListener('click', () => {
                const paymentId = button.getAttribute('data-payment-id');
                viewPaymentDetails(paymentId);
            });
        });
        
        // Update pagination
        updatePagination(paymentsPagination, page, totalPages, 'payments');
    } catch (error) {
        console.error('Error loading payments:', error);
        paymentsTableBody.innerHTML = `<tr><td colspan="6">Error loading payments. Please try again.</td></tr>`;
    }
}

// Load admins
async function loadAdmins(search = '') {
    try {
        // Fetch admins from the server
        const response = await fetchWithAuth(`${API_URL}/admin/admins`);
        
        // Check if the response is ok
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to fetch admins');
        }
        
        // Parse the response
        const fetchedAdmins = await response.json();
        
        // Create a copy of the fetched admins
        let admins = [...fetchedAdmins];
        
        // Add current admin if not in the list
        if (currentAdminData && !admins.find(admin => admin._id === currentAdminData._id)) {
            admins.push({
                _id: currentAdminData._id,
                username: currentAdminData.username,
                email: currentAdminData.email,
                role: currentAdminData.role,
                lastLoginAt: new Date(),
                activeSession: true
            });
        }
        
        // Filter admins based on search
        let filteredAdmins = admins;
        
        if (search) {
            const searchLower = search.toLowerCase();
            filteredAdmins = admins.filter(admin => 
                admin.username.toLowerCase().includes(searchLower) || 
                admin.email.toLowerCase().includes(searchLower) ||
                admin.role.toLowerCase().includes(searchLower)
            );
        }
        
        // Clear table
        adminsTableBody.innerHTML = '';
        
        // Populate table
        filteredAdmins.forEach(admin => {
            const row = document.createElement('tr');
            
            // Format date
            const lastLoginDate = admin.lastLoginAt ? admin.lastLoginAt.toLocaleDateString() : 'Never';
            
            row.innerHTML = `
                <td>${admin.username}</td>
                <td>${admin.email}</td>
                <td>${capitalizeFirstLetter(admin.role)}</td>
                <td>${lastLoginDate}</td>
                <td>
                    <span class="status-badge ${admin.activeSession ? 'status-completed' : 'status-failed'}">
                        ${admin.activeSession ? 'Active' : 'Inactive'}
                    </span>
                </td>
                <td>
                    ${admin._id !== currentAdminData?._id ? `
                        <button class="admin-action-btn view-btn">View</button>
                    ` : 'Current User'}
                </td>
            `;
            
            adminsTableBody.appendChild(row);
        });
    } catch (error) {
        console.error('Error loading admins:', error);
        adminsTableBody.innerHTML = `<tr><td colspan="6">Error loading admins. Please try again.</td></tr>`;
    }
}

// View user details
async function viewUserDetails(userId) {
    try {
        // Fetch user details from API
        const response = await fetchWithAuth(`${API_URL}/admin/users/${userId}`);
        const user = await response.json();
        
        // Format dates
        const joinedDate = new Date(user.createdAt).toLocaleString();
        const lastLoginDate = user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Never';
        
        // Populate modal
        const userModalBody = document.getElementById('user-modal-body');
        userModalBody.innerHTML = `
            <div>
                <h3>${user.name}</h3>
                <p><strong>Email:</strong> ${user.email}</p>
                <p><strong>Balance:</strong> ₹${user.balance || 0}</p>
                <p><strong>Status:</strong> ${user.activeSession ? 'Active' : 'Inactive'}</p>
                <p><strong>Joined:</strong> ${joinedDate}</p>
                <p><strong>Last Login:</strong> ${lastLoginDate}</p>
                <p><strong>Last Login IP:</strong> ${user.lastLoginIP || 'N/A'}</p>
                
                <h4>Account Details</h4>
                ${user.accountDetails ? `
                    ${user.accountDetails.bankAccount ? `
                        <h5>Bank Account</h5>
                        <p><strong>Account Number:</strong> ${user.accountDetails.bankAccount.accountNumber || 'N/A'}</p>
                        <p><strong>IFSC Code:</strong> ${user.accountDetails.bankAccount.ifscCode || 'N/A'}</p>
                        <p><strong>Account Holder Name:</strong> ${user.accountDetails.bankAccount.accountHolderName || 'N/A'}</p>
                    ` : ''}
                    
                    ${user.accountDetails.upi ? `
                        <h5>UPI</h5>
                        <p><strong>UPI ID:</strong> ${user.accountDetails.upi.upiId || 'N/A'}</p>
                    ` : ''}
                    
                    ${user.accountDetails.wallet ? `
                        <h5>Wallet</h5>
                        <p><strong>Provider:</strong> ${user.accountDetails.wallet.provider || 'N/A'}</p>
                        <p><strong>ID:</strong> ${user.accountDetails.wallet.id || 'N/A'}</p>
                    ` : ''}
                ` : '<p>No account details available</p>'}
            </div>
        `;
        
        // Show modal
        userModal.classList.add('active');
    } catch (error) {
        console.error('Error fetching user details:', error);
        alert('Failed to load user details. Please try again.');
    }
}

// View payout details
async function viewPayoutDetails(payoutId) {
    try {
        // Fetch payout details from API
        const response = await fetchWithAuth(`${API_URL}/payouts/${payoutId}`);
        const payout = await response.json();
        
        // Format dates
        const createdDate = new Date(payout.createdAt).toLocaleString();
        const processedDate = payout.processingDetails?.processedAt ? 
            new Date(payout.processingDetails.processedAt).toLocaleString() : 'N/A';
        
        // Populate modal
        const payoutModalBody = document.getElementById('payout-modal-body');
        payoutModalBody.innerHTML = `
            <div>
                <h3>Payout #${payout.referenceId}</h3>
                <p><strong>Amount:</strong> ₹${payout.amount}</p>
                <p><strong>Status:</strong> 
                    <span class="status-badge status-${payout.status}">
                        ${capitalizeFirstLetter(payout.status)}
                    </span>
                </p>
                <p><strong>Payment Method:</strong> ${formatPaymentMethod(payout.paymentMethod)}</p>
                <p><strong>Created:</strong> ${createdDate}</p>
                <p><strong>Transaction ID:</strong> ${payout.transactionId || 'N/A'}</p>
                
                <h4>User Information</h4>
                <p><strong>Name:</strong> ${payout.user.name}</p>
                <p><strong>Email:</strong> ${payout.user.email}</p>
                
                <h4>Account Details</h4>
                ${payout.accountDetails ? `
                    ${payout.paymentMethod === 'bank_transfer' ? `
                        <p><strong>Account Number:</strong> ${payout.accountDetails.accountNumber || 'N/A'}</p>
                        <p><strong>IFSC Code:</strong> ${payout.accountDetails.ifscCode || 'N/A'}</p>
                        <p><strong>Account Holder Name:</strong> ${payout.accountDetails.accountHolderName || 'N/A'}</p>
                    ` : ''}
                    
                    ${payout.paymentMethod === 'upi' ? `
                        <p><strong>UPI ID:</strong> ${payout.accountDetails.upiId || 'N/A'}</p>
                    ` : ''}
                    
                    ${payout.paymentMethod === 'wallet' ? `
                        <p><strong>Provider:</strong> ${payout.accountDetails.walletProvider || 'N/A'}</p>
                        <p><strong>ID:</strong> ${payout.accountDetails.walletId || 'N/A'}</p>
                    ` : ''}
                ` : '<p>No account details available</p>'}
                
                <h4>Processing Details</h4>
                ${payout.processingDetails ? `
                    <p><strong>Processed At:</strong> ${processedDate}</p>
                    <p><strong>Processed By:</strong> ${payout.processingDetails.processedBy || 'N/A'}</p>
                    <p><strong>Remarks:</strong> ${payout.processingDetails.remarks || 'N/A'}</p>
                ` : '<p>Not processed yet</p>'}
                
                ${payout.status === 'failed' ? `
                    <p><strong>Failure Reason:</strong> ${payout.failureReason || 'Unknown'}</p>
                ` : ''}
                
                ${payout.status === 'pending' ? `
                    <button id="process-payout-btn" class="admin-form-submit" data-payout-id="${payout._id}">Process Payout</button>
                ` : ''}
            </div>
        `;
        
        // Add event listener to process button
        const processButton = document.getElementById('process-payout-btn');
        if (processButton) {
            processButton.addEventListener('click', () => {
                const payoutId = processButton.getAttribute('data-payout-id');
                payoutModal.classList.remove('active');
                openUpdatePayoutModal(payoutId);
            });
        }
        
        // Show modal
        payoutModal.classList.add('active');
    } catch (error) {
        console.error('Error fetching payout details:', error);
        alert('Failed to load payout details. Please try again.');
    }
}

// View payment details
function viewPaymentDetails(paymentId) {
    // In a real application, you would fetch this data from the server
    // For now, we'll use placeholder data
    const payment = {
        _id: paymentId,
        razorpayPaymentId: `pay_${Math.random().toString(36).substring(2, 10)}`,
        razorpayOrderId: `order_${Math.random().toString(36).substring(2, 10)}`,
        amount: Math.floor(Math.random() * 1000) + 100,
        currency: 'INR',
        status: ['created', 'authorized', 'captured', 'refunded', 'failed'][Math.floor(Math.random() * 5)],
        method: ['card', 'netbanking', 'upi', 'wallet'][Math.floor(Math.random() * 4)],
        description: 'Payment for services',
        createdAt: new Date(),
        user: {
            name: `User ${Math.floor(Math.random() * 5) + 1}`,
            email: `user${Math.floor(Math.random() * 5) + 1}@example.com`
        }
    };
    
    // Format dates
    const createdDate = payment.createdAt.toLocaleString();
    
    // Populate modal
    const paymentModalBody = document.getElementById('payment-modal-body');
    paymentModalBody.innerHTML = `
        <div>
            <h3>Payment #${payment.razorpayPaymentId}</h3>
            <p><strong>Amount:</strong> ₹${payment.amount}</p>
            <p><strong>Status:</strong> 
                <span class="status-badge status-${payment.status === 'captured' ? 'completed' : payment.status === 'failed' ? 'failed' : 'processing'}">
                    ${capitalizeFirstLetter(payment.status)}
                </span>
            </p>
            <p><strong>Payment Method:</strong> ${capitalizeFirstLetter(payment.method)}</p>
            <p><strong>Created:</strong> ${createdDate}</p>
            <p><strong>Order ID:</strong> ${payment.razorpayOrderId}</p>
            <p><strong>Description:</strong> ${payment.description}</p>
            
            <h4>User Information</h4>
            <p><strong>Name:</strong> ${payment.user.name}</p>
            <p><strong>Email:</strong> ${payment.user.email}</p>
        </div>
    `;
    
    // Show modal
    paymentModal.classList.add('active');
}

// Open update payout modal
function openUpdatePayoutModal(payoutId) {
    // Set payout ID in form
    document.getElementById('update-payout-id').value = payoutId;
    
    // Show modal
    updatePayoutModal.classList.add('active');
}

// Update pagination
function updatePagination(paginationElement, currentPage, totalPages, section) {
    paginationElement.innerHTML = '';
    
    // Previous button
    if (currentPage > 1) {
        const prevButton = document.createElement('button');
        prevButton.classList.add('admin-page-btn');
        prevButton.textContent = 'Previous';
        prevButton.addEventListener('click', () => {
            loadPageData(section, currentPage - 1);
        });
        paginationElement.appendChild(prevButton);
    }
    
    // Page buttons
    const maxButtons = 5;
    const startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    const endPage = Math.min(totalPages, startPage + maxButtons - 1);
    
    for (let i = startPage; i <= endPage; i++) {
        const pageButton = document.createElement('button');
        pageButton.classList.add('admin-page-btn');
        if (i === currentPage) {
            pageButton.classList.add('active');
        }
        pageButton.textContent = i;
        pageButton.addEventListener('click', () => {
            loadPageData(section, i);
        });
        paginationElement.appendChild(pageButton);
    }
    
    // Next button
    if (currentPage < totalPages) {
        const nextButton = document.createElement('button');
        nextButton.classList.add('admin-page-btn');
        nextButton.textContent = 'Next';
        nextButton.addEventListener('click', () => {
            loadPageData(section, currentPage + 1);
        });
        paginationElement.appendChild(nextButton);
    }
}

// Load page data based on section
function loadPageData(section, page) {
    currentPage[section] = page;
    
    if (section === 'users') {
        loadUsers(page, currentFilters.users, currentSearch.users);
    } else if (section === 'payouts') {
        loadPayouts(page, currentFilters.payouts, currentSearch.payouts);
    } else if (section === 'payments') {
        loadPayments(page, currentFilters.payments, currentSearch.payments);
    }
}

// Format payment method
function formatPaymentMethod(method) {
    switch (method) {
        case 'bank_transfer':
            return 'Bank Transfer';
        case 'upi':
            return 'UPI';
        case 'wallet':
            return 'Wallet';
        case 'other':
            return 'Other';
        default:
            return capitalizeFirstLetter(method);
    }
}

// Capitalize first letter
function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

// Fetch with authentication
async function fetchWithAuth(url, options = {}) {
    const adminToken = localStorage.getItem('adminToken');
    
    if (!adminToken) {
        throw new Error('Not authenticated');
    }
    
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`,
        ...options.headers
    };
    
    const response = await fetch(url, {
        ...options,
        headers
    });
    
    if (response.status === 401) {
        // Token expired or invalid
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminData');
        window.location.reload();
        throw new Error('Authentication expired');
    }
    
    return response;
}

// Show error message
function showError(message) {
    adminLoginError.textContent = message;
    adminLoginError.style.display = 'block';
    
    // Hide error after 5 seconds
    setTimeout(() => {
        adminLoginError.style.display = 'none';
    }, 5000);
}

// Event Listeners

// Admin login form
adminLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('admin-email').value;
    const password = document.getElementById('admin-password').value;
    
    try {
        // Clear previous error
        adminLoginError.style.display = 'none';
        
        // Send login request
        const response = await fetch(`${API_URL}/admin/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Login failed');
        }
        
        // Save token and admin data
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminData', JSON.stringify(data));
        
        // Redirect to dashboard
        checkAdminSession();
    } catch (error) {
        console.error('Login error:', error);
        showError(error.message || 'Login failed. Please try again.');
    }
});

// Admin logout
adminLogout.addEventListener('click', () => {
    // Clear admin data
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    
    // Redirect to login
    window.location.reload();
});

// Tab switching
adminTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // Remove active class from all tabs and sections
        adminTabs.forEach(t => t.classList.remove('active'));
        adminSections.forEach(s => s.classList.remove('active'));
        
        // Add active class to clicked tab and corresponding section
        tab.classList.add('active');
        const tabName = tab.getAttribute('data-tab');
        document.getElementById(`${tabName}-section`).classList.add('active');
    });
});

// Modal close buttons
modalCloseButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Close all modals
        document.querySelectorAll('.admin-modal').forEach(modal => {
            modal.classList.remove('active');
        });
    });
});

// Add admin button
addAdminBtn.addEventListener('click', () => {
    addAdminModal.classList.add('active');
});

// Add admin form
addAdminForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('admin-username').value;
    const email = document.getElementById('new-admin-email').value;
    const password = document.getElementById('new-admin-password').value;
    const role = document.getElementById('admin-role').value;
    
    try {
        // Send create admin request
        const response = await fetchWithAuth(`${API_URL}/admin`, {
            method: 'POST',
            body: JSON.stringify({ username, email, password, role })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to create admin');
        }
        
        // Close modal
        addAdminModal.classList.remove('active');
        
        // Reload admins
        loadAdmins();
        
        // Show success message
        alert('Admin created successfully');
    } catch (error) {
        console.error('Create admin error:', error);
        alert(error.message || 'Failed to create admin. Please try again.');
    }
});

// Update payout form
updatePayoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const payoutId = document.getElementById('update-payout-id').value;
    const status = document.getElementById('payout-status').value;
    const transactionId = document.getElementById('payout-transaction-id').value;
    const remarks = document.getElementById('payout-remarks').value;
    
    try {
        // Send update payout request
        const response = await fetchWithAuth(`${API_URL}/payouts/${payoutId}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status, transactionId, remarks })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to update payout');
        }
        
        // Close modal
        updatePayoutModal.classList.remove('active');
        
        // Reload payouts
        loadPayouts(currentPage.payouts, currentFilters.payouts, currentSearch.payouts);
        
        // Reload stats
        loadStats();
        
        // Show success message
        alert(`Payout status updated to ${status}`);
    } catch (error) {
        console.error('Update payout error:', error);
        alert(error.message || 'Failed to update payout. Please try again.');
    }
});

// Filter change events
usersFilter.addEventListener('change', () => {
    currentFilters.users = usersFilter.value;
    loadUsers(1, currentFilters.users, currentSearch.users);
});

payoutsFilter.addEventListener('change', () => {
    currentFilters.payouts = payoutsFilter.value;
    loadPayouts(1, currentFilters.payouts, currentSearch.payouts);
});

paymentsFilter.addEventListener('change', () => {
    currentFilters.payments = paymentsFilter.value;
    loadPayments(1, currentFilters.payments, currentSearch.payments);
});

// Search input events
usersSearch.addEventListener('input', debounce(() => {
    currentSearch.users = usersSearch.value;
    loadUsers(1, currentFilters.users, currentSearch.users);
}, 300));

payoutsSearch.addEventListener('input', debounce(() => {
    currentSearch.payouts = payoutsSearch.value;
    loadPayouts(1, currentFilters.payouts, currentSearch.payouts);
}, 300));

paymentsSearch.addEventListener('input', debounce(() => {
    currentSearch.payments = paymentsSearch.value;
    loadPayments(1, currentFilters.payments, currentSearch.payments);
}, 300));

adminsSearch.addEventListener('input', debounce(() => {
    currentSearch.admins = adminsSearch.value;
    loadAdmins(currentSearch.admins);
}, 300));

// Debounce function for search inputs
function debounce(func, delay) {
    let timeout;
    return function() {
        const context = this;
        const args = arguments;
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(context, args), delay);
    };
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAdminSession();
});