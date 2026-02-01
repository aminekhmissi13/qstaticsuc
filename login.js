import { db, doc, getDoc, setDoc, collection, query, where, getDocs, updateDoc } from './firebase-config.js?v=FIX';

const loginForm = document.getElementById('loginForm');
const messageDiv = document.getElementById('message');
const loginBtn = document.getElementById('loginBtn');
const btnText = document.getElementById('btnText');
const loader = document.getElementById('loader');

async function seedMainAdmin() {
    const adminRef = doc(db, "users", "aminesaawc");
    const adminSnap = await getDoc(adminRef);

    if (!adminSnap.exists()) {
        await setDoc(adminRef, {
            username: "aminesaawc",
            passcode: "000013",
            role: "admin",
            active: true,
            sessionId: "initial",
            createdAt: new Date().toISOString()
        });
        console.log("Main admin seeded");
    }
}

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const passcode = document.getElementById('passcode').value.trim();

    // UI Loading State
    setLoading(true);
    messageDiv.textContent = '';

    try {
        // Seed if needed (for initial setup)
        if (username === "aminesaawc") {
            await seedMainAdmin();
        }

        const userRef = doc(db, "users", username);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
            const userData = userSnap.data();

            if (userData.passcode === passcode) {
                if (userData.active === false) {
                    showError("Your account is deactivated. Please contact admin.");
                } else {
                    // Success Login
                    console.log("Login success for:", userData.username, "Role:", userData.role);

                    // Generate Unique Session ID
                    const sessionId = Date.now().toString() + Math.random().toString(36).substring(2, 9);
                    console.log("Generated new sessionId for login:", sessionId);

                    // Update Firestore with new sessionId
                    console.log("Updating Firestore with new sessionId...");
                    await updateDoc(userRef, { sessionId: sessionId });

                    localStorage.setItem('user', JSON.stringify({
                        username: userData.username,
                        role: userData.role,
                        sessionId: sessionId
                    }));

                    // Tab-specific ID for multi-tab testing on the same browser
                    sessionStorage.setItem('tabSessionId', sessionId);
                    console.log("Session storage 'tabSessionId' set to:", sessionId);

                    showSuccess("Login successful! Redirecting...");

                    setTimeout(() => {
                        if (userData.role === 'admin') {
                            console.log("Redirecting to admin.html");
                            window.location.href = 'admin.html';
                        } else {
                            console.log("Redirecting to index.html");
                            window.location.href = 'index.html';
                        }
                    }, 1000);
                }
            } else {
                showError("Invalid access code.");
            }
        } else {
            showError("User not found.");
        }
    } catch (error) {
        console.error("Login error:", error);
        if (error.code === 'permission-denied') {
            showError("Firebase Permission Denied. Please update your Firestore Security Rules in the Firebase Console.");
        } else {
            showError("An error occurred. Check console for details.");
        }
    } finally {
        setLoading(false);
    }
});

function setLoading(isLoading) {
    if (isLoading) {
        btnText.style.display = 'none';
        loader.style.display = 'block';
        loginBtn.disabled = true;
    } else {
        btnText.style.display = 'block';
        loader.style.display = 'none';
        loginBtn.disabled = false;
    }
}

function showError(msg) {
    messageDiv.className = 'message error';
    messageDiv.textContent = msg;
}

function showSuccess(msg) {
    messageDiv.className = 'message success';
    messageDiv.textContent = msg;
}
