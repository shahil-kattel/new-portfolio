/* =========================================
   FIREBASE BACKEND CONFIGURATION
========================================= */
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "shahil-portfolio.firebaseapp.com",
  projectId: "shahil-portfolio",
  storageBucket: "shahil-portfolio.appspot.com",
  messagingSenderId: "123456789",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

/* =========================================
   FETCH & RENDER DATA ON PAGE LOAD
========================================= */
// This pulls your live data from the server
async function loadLivePortfolioData() {
  try {
    const doc = await db.collection("portfolio").doc("mainData").get();
    
    if (doc.exists) {
      const data = doc.data();
      
      // Example: Update the Hero Section dynamically
      if(data.profile) {
        document.querySelector('.hero-text h1').innerHTML = `I Design Brands<br>&amp; Edit <span class="gradient-text">Cinematic</span><br>Stories`;
        document.querySelector('.hero-text .bio-text').innerText = data.profile.bio;
        // You would target the rest of your HTML elements here to update them
      }
      
      console.log("Live data loaded from Firebase successfully!");
    } else {
      console.log("No data found in database yet. Using default HTML content.");
    }
  } catch (error) {
    console.error("Error fetching data:", error);
  }
}

// Run this when the page loads
window.onload = loadLivePortfolioData;

/* =========================================
   SAVE DATA FROM ADMIN PANEL
========================================= */
// Bind this to a "Save" button in your Admin UI
async function saveProfileData() {
  // Grab the values from your admin inputs (you'll need to add IDs to your inputs in HTML)
  const newName = document.getElementById('admin-input-name').value;
  const newBio = document.getElementById('admin-input-bio').value;

  try {
    // Push the changes to the free Firebase server
    await db.collection("portfolio").doc("mainData").set({
      profile: {
        name: newName,
        bio: newBio
      }
    }, { merge: true }); // merge: true updates only the specific fields

    alert("Profile saved to database successfully! Visitors will now see this.");
  } catch (error) {
    console.error("Error saving to Firebase:", error);
    alert("Failed to save. Check console for details.");
  }
}
// Function to switch between main pages
function switchPage(targetPageId) {
  // Hide all pages
  const pages = document.querySelectorAll('.page');
  pages.forEach(page => page.classList.remove('active'));
  
  // Show target page
  const targetPage = document.getElementById(targetPageId);
  if(targetPage) {
    targetPage.classList.add('active');
  }

  // Update navigation button active states
  const navBtns = document.querySelectorAll('.nav-btn');
  navBtns.forEach(btn => {
    if (btn.dataset.target === targetPageId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Handle Admin Button highlight
  const adminBtn = document.querySelector('.admin-btn');
  if(targetPageId === 'admin-login' || targetPageId === 'admin-dashboard') {
    adminBtn.style.background = 'var(--gradient)';
    adminBtn.style.color = '#fff';
    adminBtn.style.border = 'none';
  } else {
    adminBtn.style.background = 'var(--bg3)';
    adminBtn.style.color = 'var(--text2)';
    adminBtn.style.border = '1px solid var(--border)';
  }

  // Hide footer if inside admin dashboard
  const footer = document.getElementById('main-footer');
  if(targetPageId === 'admin-dashboard' || targetPageId === 'admin-login') {
    footer.style.display = 'none';
  } else {
    footer.style.display = 'block';
  }

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Add event listeners to navigation buttons
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const target = e.target.dataset.target;
    switchPage(target);
  });
});

// Project Filtering Logic
const filterBtns = document.querySelectorAll('.filter-btn');
const projects = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    filterBtns.forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');

    const filterValue = e.target.dataset.filter;
    projects.forEach(project => {
      if (filterValue === 'all' || project.dataset.type === filterValue) {
        project.style.display = 'block';
      } else {
        project.style.display = 'none';
      }
    });
  });
});

// Admin Login Logic
function handleLogin() {
  const pwdInput = document.getElementById('admin-pwd');
  const errorMsg = document.getElementById('login-err');

  if (pwdInput.value === 'admin123') {
    pwdInput.value = '';
    errorMsg.style.display = 'none';
    switchPage('admin-dashboard');
  } else {
    pwdInput.style.borderColor = 'var(--danger)';
    errorMsg.style.display = 'block';
  }
}

// Press Enter to Login
document.getElementById('admin-pwd')?.addEventListener('keypress', function (e) {
  if (e.key === 'Enter') {
    handleLogin();
  }
});