import { db, doc, getDoc, setDoc, collection, getDocs, deleteDoc, updateDoc, onSnapshot } from './firebase-config.js?v=FIX';

// Security Check
console.log("Admin security check running...");
const user = JSON.parse(localStorage.getItem('user'));
console.log("Current user from localStorage:", user);

if (!user) {
    console.warn("No user found in localStorage. Redirecting to login.");
    window.location.href = 'admin-login.html';
} else if (user.role !== 'admin') {
    console.warn("User is not an admin. Role:", user.role, ". Redirecting to user login.");
    window.location.href = 'login.html';
} else {
    console.log("Security check passed. Welcome admin.");
}

const userTableBody = document.getElementById('userTableBody');
const addUserForm = document.getElementById('addUserForm');
const logoutBtn = document.getElementById('logoutBtn');
const loadingOverlay = document.getElementById('loadingOverlay');

async function loadUsers() {
    setLoading(true);
    try {
        const querySnapshot = await getDocs(collection(db, "users"));
        userTableBody.innerHTML = '';

        querySnapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const tr = document.createElement('tr');

            tr.innerHTML = `
                <td>${data.username}</td>
                <td><code>${data.passcode}</code></td>
                <td><span class="badge ${data.role === 'admin' ? 'badge-admin' : ''}">${data.role}</span></td>
                <td>
                    <span class="badge ${data.active ? 'badge-active' : 'badge-inactive'}">
                        ${data.active ? 'Active' : 'Inactive'}
                    </span>
                </td>
                <td class="actions">
                    <button class="btn btn-outline" onclick="window.toggleUser('${data.username}', ${data.active})">
                        ${data.active ? 'Disable' : 'Enable'}
                    </button>
                    ${data.username !== 'aminesaawc' ? `
                        <button class="btn btn-danger" onclick="window.deleteUser('${data.username}')">Delete</button>
                    ` : ''}
                </td>
            `;
            userTableBody.appendChild(tr);
        });
    } catch (error) {
        console.error("Error loading users:", error);
        if (error.code === 'permission-denied') {
            alert("Permission Denied: Cannot load users. Check Firestore Security Rules.");
        }
    } finally {
        setLoading(false);
    }
}

addUserForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('newUsername').value.trim();
    const passcode = document.getElementById('newPasscode').value.trim();
    const role = document.getElementById('newRole').value;

    if (!username || !passcode) return;

    setLoading(true);
    try {
        await setDoc(doc(db, "users", username), {
            username,
            passcode,
            role,
            active: true,
            sessionId: "initial",
            createdAt: new Date().toISOString()
        });
        addUserForm.reset();
        await loadUsers();
    } catch (error) {
        console.error("Error adding user:", error);
        if (error.code === 'permission-denied') {
            alert("Permission Denied: Cannot add user. Check Firestore Security Rules.");
        } else {
            alert("Failed to add user.");
        }
    } finally {
        setLoading(false);
    }
});

window.toggleUser = async (username, currentStatus) => {
    setLoading(true);
    try {
        await updateDoc(doc(db, "users", username), {
            active: !currentStatus
        });
        await loadUsers();
    } catch (error) {
        console.error("Error toggling user:", error);
        if (error.code === 'permission-denied') {
            alert("Permission Denied: Cannot update user status.");
        }
    } finally {
        setLoading(false);
    }
};

window.deleteUser = async (username) => {
    if (!confirm(`Are you sure you want to delete ${username}?`)) return;

    setLoading(true);
    try {
        await deleteDoc(doc(db, "users", username));
        await loadUsers();
    } catch (error) {
        console.error("Error deleting user:", error);
        if (error.code === 'permission-denied') {
            alert("Permission Denied: Cannot delete user.");
        }
    } finally {
        setLoading(false);
    }
};

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('user');
    window.location.href = 'login.html';
});

function setLoading(isLoading) {
    loadingOverlay.style.display = isLoading ? 'flex' : 'none';
}

// Session Listener for multi-session prevention
if (user && user.username && user.sessionId) {
    if (!sessionStorage.getItem('tabSessionId')) {
        console.log("Admin: Initializing tabSessionId with:", user.sessionId);
        sessionStorage.setItem('tabSessionId', user.sessionId);
    }
    const localSessionId = sessionStorage.getItem('tabSessionId');
    const userRef = doc(db, "users", user.username);

    console.log("Admin: Monitoring session for:", user.username, "Local ID:", localSessionId);

    onSnapshot(userRef, (docSnap) => {
        if (docSnap.exists()) {
            const data = docSnap.data();
            console.log("Admin: Firestore sync check. Remote:", data.sessionId, "Local:", localSessionId);

            if (data.sessionId && data.sessionId !== localSessionId) {
                console.error("Admin: Session mismatch detected!");
                alert("Account logged in elsewhere. Redirecting to login.");
                localStorage.removeItem('user');
                sessionStorage.removeItem('tabSessionId');
                window.location.href = 'login.html';
            }
        }
    });
} else {
    console.warn("Admin: Session listener skipped. No active session data.");
}

// Initial Load
loadUsers();
