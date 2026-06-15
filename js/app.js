const App = (function() {
    let currentWindow = 'volunteer';
    let windows = {};

    function init() {
        AppData.initMockData();
        updateCurrentDate();
        initNavigation();
        initModal();
        loadWindow('volunteer');
        updateWarningPanel();
        updateConflictBadge();
    }

    function updateCurrentDate() {
        const now = new Date();
        const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
        document.getElementById('currentDate').textContent = now.toLocaleDateString('zh-CN', options);
    }

    function initNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const windowName = item.dataset.window;
                if (windowName && windowName !== currentWindow) {
                    switchWindow(windowName);
                }
            });
        });
    }

    function switchWindow(windowName) {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.window === windowName) {
                item.classList.add('active');
            }
        });
        
        currentWindow = windowName;
        loadWindow(windowName);
    }

    function registerWindow(name, windowObj) {
        windows[name] = windowObj;
    }

    function loadWindow(name) {
        const container = document.getElementById('windowContainer');
        
        if (windows[name] && typeof windows[name].render === 'function') {
            container.innerHTML = windows[name].render();
            if (typeof windows[name].init === 'function') {
                windows[name].init();
            }
        } else {
            container.innerHTML = `
                <div class="window active">
                    <div class="window-header">
                        <div>
                            <div class="window-title">功能开发中</div>
                            <div class="window-subtitle">该模块正在建设中...</div>
                        </div>
                    </div>
                    <div class="window-body">
                        <div class="empty-state">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                                <line x1="12" y1="8" x2="12" y2="12"/>
                                <line x1="12" y1="16" x2="12.01" y2="16"/>
                            </svg>
                            <p>此功能正在开发中，敬请期待</p>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    function initModal() {
        const overlay = document.getElementById('modalOverlay');
        const closeBtn = document.getElementById('modalClose');
        
        closeBtn.addEventListener('click', closeModal);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeModal();
            }
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && overlay.style.display !== 'none') {
                closeModal();
            }
        });
    }

    function showModal(title, content, footerButtons = [], options = {}) {
        const overlay = document.getElementById('modalOverlay');
        const modal = document.getElementById('modal');
        const titleEl = document.getElementById('modalTitle');
        const bodyEl = document.getElementById('modalBody');
        const footerEl = document.getElementById('modalFooter');
        
        titleEl.textContent = title;
        bodyEl.innerHTML = content;
        
        if (options.large) {
            modal.classList.add('modal-lg');
        } else {
            modal.classList.remove('modal-lg');
        }
        
        if (footerButtons.length > 0) {
            footerEl.innerHTML = '';
            footerButtons.forEach(btn => {
                const button = document.createElement('button');
                button.className = `btn ${btn.type || 'btn-secondary'}`;
                button.textContent = btn.text;
                button.addEventListener('click', () => {
                    if (btn.onClick) {
                        btn.onClick();
                    }
                });
                footerEl.appendChild(button);
            });
            footerEl.style.display = 'flex';
        } else {
            footerEl.style.display = 'none';
        }
        
        overlay.style.display = 'flex';
        
        if (options.onOpen && typeof options.onOpen === 'function') {
            options.onOpen();
        }
    }

    function closeModal() {
        document.getElementById('modalOverlay').style.display = 'none';
    }

    function showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };
        
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || 'ℹ'}</span>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3000);
    }

    function updateWarningPanel() {
        const warnings = AppData.getShortageWarning();
        const warningContent = document.getElementById('warningContent');
        
        if (warnings.length === 0) {
            warningContent.innerHTML = '<span style="color: #059669;">本周岗位充足 ✓</span>';
        } else {
            let html = '';
            warnings.slice(0, 3).forEach(w => {
                const typeMap = { guide: '讲解', ticket: '检票', order: '秩序', activity: '活动' };
                html += `<div style="margin-bottom: 6px;">
                    <strong>${w.date.slice(5)}</strong> ${typeMap[w.type] || ''}
                    <span style="color: #dc2626;">缺${w.shortage}人</span>
                </div>`;
            });
            if (warnings.length > 3) {
                html += `<div style="font-size: 11px; color: #b45309;">还有 ${warnings.length - 3} 个岗位缺人...</div>`;
            }
            warningContent.innerHTML = html;
        }
    }

    function updateConflictBadge() {
        const count = AppData.getConflictsCount();
        const badge = document.getElementById('conflictBadge');
        if (count > 0) {
            badge.textContent = count;
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    }

    function refreshCurrentWindow() {
        loadWindow(currentWindow);
        updateWarningPanel();
        updateConflictBadge();
    }

    function getCurrentWindow() {
        return currentWindow;
    }

    return {
        init,
        switchWindow,
        registerWindow,
        showModal,
        closeModal,
        showToast,
        refreshCurrentWindow,
        updateWarningPanel,
        updateConflictBadge,
        getCurrentWindow
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
