(function () {
  const SIDEBAR_KEY = 'sidebarCollapsed';
  const NOTIF_KEY   = 'mwptd_notifications';

  /* ── helpers ── */
  function getNotifs() {
    try { return JSON.parse(localStorage.getItem(NOTIF_KEY) || '[]'); } catch { return []; }
  }
  function unreadCount(notifs) {
    return notifs.filter(n => !n.read).length;
  }
  function timeAgo(ts) {
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 60)   return 'Just now';
    if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
    return Math.floor(diff / 86400) + 'd ago';
  }

  function init() {
    const shell  = document.querySelector('.app-shell');
    const topbar = document.querySelector('.topbar');
    if (!shell || !topbar) return;

    /* ── restore sidebar state ── */
    if (localStorage.getItem(SIDEBAR_KEY) === '1') {
      shell.classList.add('sidebar-collapsed');
    }

    /* ── RESPONSIVE: manage sidebar visibility on resize ── */
    const SMALL_BP = 860;

    function isSmall() { return window.innerWidth <= SMALL_BP; }

    function handleResize() {
      if (isSmall()) {
        // Small: close any open overlay sidebar, let CSS hide it
        shell.classList.remove('sidebar-open');
      } else {
        // Large: close overlay mode, restore normal collapsed/expanded state
        shell.classList.remove('sidebar-open');
        if (localStorage.getItem(SIDEBAR_KEY) === '1') {
          shell.classList.add('sidebar-collapsed');
        } else {
          shell.classList.remove('sidebar-collapsed');
        }
      }
    }
    window.addEventListener('resize', handleResize);
    handleResize();

    /* ── TOGGLE BUTTON ── */
    const btn = document.createElement('button');
    btn.className = 'sidebar-toggle-btn no-print';
    btn.title = 'Toggle sidebar';
    btn.innerHTML = `
      <div class="tb-bars">
        <span></span><span></span><span></span>
      </div>`;
    btn.addEventListener('click', function () {
      if (isSmall()) {
        // Small screen: slide in/out as overlay
        shell.classList.toggle('sidebar-open');
      } else {
        // Large screen: collapse/expand normally
        const collapsed = shell.classList.toggle('sidebar-collapsed');
        localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0');
      }
    });

    /* ── Close overlay by clicking the dim backdrop ── */
    document.addEventListener('click', function (e) {
      if (isSmall() && shell.classList.contains('sidebar-open')) {
        if (!e.target.closest('.sidebar') && !e.target.closest('.sidebar-toggle-btn')) {
          shell.classList.remove('sidebar-open');
        }
      }
    });

    /* ── Wrap toggle + existing title into .topbar-left ── */
    const titleEl   = topbar.querySelector('.topbar-title');
    const leftGroup = document.createElement('div');
    leftGroup.className = 'topbar-left';
    leftGroup.appendChild(btn);
    if (titleEl) leftGroup.appendChild(titleEl);
    topbar.insertBefore(leftGroup, topbar.firstChild);

    /* ── NOTIFICATION BELL ── */
    const bellWrap = document.createElement('div');
    bellWrap.className = 'notif-bell-wrap no-print';

    const bellBtn = document.createElement('button');
    bellBtn.className = 'notif-bell-btn';
    bellBtn.title = 'Notifications';
    bellBtn.innerHTML = '<i class="fas fa-bell"></i>';

    const badge = document.createElement('span');
    badge.className = 'notif-badge';
    bellBtn.appendChild(badge);

    const dropdown = document.createElement('div');
    dropdown.className = 'notif-dropdown';
    dropdown.innerHTML = `
      <div class="notif-dropdown-hdr">
        <span><i class="fas fa-bell" style="margin-right:6px;"></i>Notifications</span>
        <button class="notif-clear-btn">Mark all read</button>
      </div>
      <div class="notif-list"></div>`;

    bellWrap.appendChild(bellBtn);
    bellWrap.appendChild(dropdown);

    /* ── DATE LABEL (always first in topbar-actions) ── */
    const rightEl = topbar.querySelector('.topbar-right, .topbar-actions');
    let dateEl = rightEl ? rightEl.querySelector('#topbarDate') : null;
    if (!dateEl) {
      dateEl = document.createElement('span');
      if (rightEl) rightEl.insertBefore(dateEl, rightEl.firstChild);
      else topbar.appendChild(dateEl);
    }
    dateEl.className = 'topbar-date-label no-print';
    dateEl.textContent = new Date().toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    });

    /* ── inject bell after date ── */
    if (rightEl) {
      rightEl.appendChild(bellWrap);
    } else {
      topbar.appendChild(bellWrap);
    }

    /* ── render dropdown list ── */
    function renderList() {
      const notifs = getNotifs();
      const list   = dropdown.querySelector('.notif-list');
      const count  = unreadCount(notifs);

      /* update badge */
      badge.textContent = count > 9 ? '9+' : count;
      badge.classList.toggle('visible', count > 0);
      bellBtn.classList.toggle('has-notif', count > 0);

      if (notifs.length === 0) {
        list.innerHTML = `<div class="notif-empty"><i class="fas fa-bell-slash"></i>No notifications yet</div>`;
        return;
      }
      // Determine role for routing
      const cu = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
      const canEdit = cu && (cu.role === 'admin' || cu.role === 'conciliator');
      list.innerHTML = notifs.slice().reverse().slice(0, 10).map(n => {
        const href = canEdit
          ? `entry-form.html?notif=1&id=${n.caseId}`
          : `case-details.html?id=${n.caseId}`;
        return `
        <div class="notif-item notif-item-clickable" onclick="notifNavigate('${href}', ${n.caseId})" style="cursor:pointer;">
          <div class="notif-item-icon"><i class="fas fa-folder-plus"></i></div>
          <div class="notif-item-body">
            <div class="notif-item-title">New Entry — ${n.name || '(no name)'}</div>
            <div class="notif-item-sub">${timeAgo(n.timestamp)}${n.by ? ' · by ' + n.by : ''}</div>
          </div>
        </div>`;
      }).join('');
    }

    /* ── notification click navigation ── */
    window.notifNavigate = function(href, caseId) {
      const cu = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
      if (cu && (cu.role === 'admin' || cu.role === 'conciliator')) {
        sessionStorage.setItem('editCaseId', caseId);
        window.location.href = 'entry-form.html';
      } else {
        sessionStorage.setItem('viewCaseId', caseId);
        window.location.href = 'case-details.html';
      }
    };

    /* ── toggle dropdown ── */
    bellBtn.addEventListener('click', function (e) {
      e.stopPropagation();

      /* trigger bell animation */
      const icon = bellBtn.querySelector('i');
      icon.style.animation = 'none';
      void icon.offsetWidth; // reflow
      icon.style.animation = '';

      dropdown.classList.toggle('open');
      if (dropdown.classList.contains('open')) renderList();
    });

    /* ── mark all read ── */
    dropdown.querySelector('.notif-clear-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      const notifs = getNotifs().map(n => ({ ...n, read: true }));
      localStorage.setItem(NOTIF_KEY, JSON.stringify(notifs));
      renderList();
    });

    /* ── close on outside click ── */
    document.addEventListener('click', function () {
      dropdown.classList.remove('open');
    });
    dropdown.addEventListener('click', e => e.stopPropagation());

    /* ── live update (storage event from other pages + polling) ── */
    window.addEventListener('storage', function (e) {
      if (e.key === NOTIF_KEY) renderList();
    });
    setInterval(renderList, 5000);

    /* ── initial render ── */
    renderList();

    /* ── hide User Management sidebar link for non-admins ── */
    (function () {
      const cu = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
      if (!cu || cu.role !== 'admin') {
        document.querySelectorAll('.sidebar-nav a[href="users.html"]').forEach(el => {
          el.style.display = 'none';
        });
      }
    })();

    /* ── USER ACCOUNT DROPDOWN (icon button, always injected) ── */
    (function () {
      const cu = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
      const isAdmin = cu && cu.role === 'admin';
      const userName = cu ? (cu.full_name || cu.username || '') : '';
      const userRole = cu ? (cu.role || '') : '';
      const initial  = userName ? userName[0].toUpperCase() : '?';

      const menuItems = isAdmin
        ? `<a href="users.html" class="user-menu-item"><i class="fas fa-users-gear"></i> User Management</a>
           <a href="profile.html" class="user-menu-item"><i class="fas fa-circle-user"></i> My Profile</a>`
        : `<a href="profile.html" class="user-menu-item"><i class="fas fa-circle-user"></i> My Profile</a>`;

      const userWrap = document.createElement('div');
      userWrap.className = 'user-menu-wrap no-print';

      const userBtn = document.createElement('button');
      userBtn.className = 'user-menu-btn';
      userBtn.title = userName || 'Account';
      userBtn.innerHTML = '<i class="fas fa-circle-user"></i>';

      const userMenu = document.createElement('div');
      userMenu.className = 'user-menu-dropdown';
      userMenu.innerHTML = `
        <div class="user-menu-header">
          <div class="user-menu-header-avatar">${initial}</div>
          <div class="user-menu-header-info">
            <div class="user-menu-header-name">${userName}</div>
            <div class="user-menu-header-role">${userRole}</div>
          </div>
        </div>
        <div class="user-menu-list">
          ${menuItems}
          <a href="help.html" class="user-menu-item"><i class="fas fa-circle-question"></i> Help</a>
          <hr class="user-menu-divider">
          <button class="user-menu-item user-menu-logout"><i class="fas fa-right-from-bracket"></i> Logout</button>
        </div>
      `;

      userWrap.appendChild(userBtn);
      userWrap.appendChild(userMenu);

      if (rightEl) rightEl.appendChild(userWrap);
      else topbar.appendChild(userWrap);

      /* ── LOGOUT CONFIRMATION MODAL ── */
      const logoutOverlay = document.createElement('div');
      logoutOverlay.className = 'logout-overlay';
      logoutOverlay.innerHTML = `
        <div class="logout-card">
          <div class="logout-card-header">
            <div class="logout-card-icon"><i class="fas fa-right-from-bracket"></i></div>
            <div class="logout-card-title">Log Out</div>
          </div>
          <div class="logout-card-body">
            <div class="logout-card-msg">Are you sure you want to log out?</div>
            <div class="logout-card-actions">
              <button class="logout-btn-cancel">Cancel</button>
              <button class="logout-btn-confirm">Yes, Log Out</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(logoutOverlay);

      function showLogoutModal() {
        userMenu.classList.remove('open');
        logoutOverlay.classList.add('open');
      }
      function hideLogoutModal() {
        logoutOverlay.classList.remove('open');
      }
      function doLogout() {
        if (typeof window.logout === 'function') {
          window.logout();
        } else {
          sessionStorage.removeItem('currentUser');
          window.location.replace('login.html');
        }
      }

      userMenu.querySelector('.user-menu-logout').addEventListener('click', showLogoutModal);
      logoutOverlay.querySelector('.logout-btn-cancel').addEventListener('click', hideLogoutModal);
      logoutOverlay.querySelector('.logout-btn-confirm').addEventListener('click', doLogout);
      logoutOverlay.addEventListener('click', function (e) {
        if (e.target === logoutOverlay) hideLogoutModal();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') hideLogoutModal();
      });

      userBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        dropdown.classList.remove('open');
        userMenu.classList.toggle('open');
      });

      document.addEventListener('click', function () {
        userMenu.classList.remove('open');
      });

      userMenu.addEventListener('click', e => e.stopPropagation());
    })();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
