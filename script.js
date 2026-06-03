// 備審網頁互動邏輯

document.addEventListener("DOMContentLoaded", () => {
    // 1. 初始化 DOM 節點
    const navLinks = document.querySelectorAll(".nav-link, .mobile-nav-link");
    const tabContents = document.querySelectorAll(".tab-content");
    const themeToggleBtn = document.getElementById("theme-toggle");
    const sakuraContainer = document.getElementById("sakura-container");
    
    // 2. 頁面 Tab 切換邏輯
    function switchTab(tabId) {
        // 隱藏所有頁面
        tabContents.forEach(content => {
            content.classList.remove("active");
        });
        
        // 顯示選定頁面
        const activeTab = document.getElementById(tabId);
        if (activeTab) {
            activeTab.classList.add("active");
        }
        
        // 更新所有導覽連結的 active 樣式 (包含電腦端與行動端)
        navLinks.forEach(link => {
            if (link.getAttribute("data-tab") === tabId) {
                link.classList.add("active");
            } else {
                link.classList.remove("active");
            }
        });
        
        // 平滑滾動回頂部
        window.scrollTo({ top: 0, behavior: "smooth" });
        
        // 如果切換到讀書計劃頁，觸發進度條動畫
        if (tabId === "study-plan") {
            triggerProgressAnimations();
        }
    }

    // 為所有導覽按鈕綁定點擊事件
    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const tabId = link.getAttribute("data-tab");
            switchTab(tabId);
            
            // 同步更新 URL hash，讓使用者重新整理時也能保留在當前頁面
            window.location.hash = tabId;
        });
    });

    // 3. 根據網址 Hash 初始化頁面
    const initialHash = window.location.hash.replace("#", "");
    if (initialHash) {
        switchTab(initialHash);
    } else {
        switchTab("profile"); // 預設顯示個人簡歷
    }

    // 4. 暗色 / 亮色主題切換與本地儲存
    const savedTheme = localStorage.getItem("theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
    updateThemeIcon(savedTheme);

    themeToggleBtn.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        const newTheme = currentTheme === "dark" ? "light" : "dark";
        
        document.documentElement.setAttribute("data-theme", newTheme);
        localStorage.setItem("theme", newTheme);
        updateThemeIcon(newTheme);
    });

    function updateThemeIcon(theme) {
        const iconSpan = themeToggleBtn.querySelector(".icon");
        if (theme === "light") {
            iconSpan.textContent = "☀️";
        } else {
            iconSpan.textContent = "🌙";
        }
    }

    // 5. 讀書計劃頁 - 動態進度條動畫
    function triggerProgressAnimations() {
        const progressData = [
            { id: "lc", target: 45, label: "lc-val", bar: "lc-bar" }, // LeetCode 45%
            { id: "web", target: 60, label: "web-val", bar: "web-bar" }, // 前端網頁 60%
            { id: "ds", target: 50, label: "ds-val", bar: "ds-bar" }  // 資料結構預習 50%
        ];

        progressData.forEach(item => {
            const barElement = document.getElementById(item.bar);
            const valElement = document.getElementById(item.label);
            
            if (barElement && valElement) {
                // 重設寬度，以便每次進頁面都重新播放動畫
                barElement.style.width = "0%";
                valElement.textContent = "0%";
                
                // 動態增加寬度與數字百分比
                setTimeout(() => {
                    barElement.style.width = `${item.target}%`;
                    animateNumber(0, item.target, 1200, valElement);
                }, 100);
            }
        });
    }

    // 數字漸變動畫輔助函式
    function animateNumber(start, end, duration, element) {
        if (start === end) return;
        const range = end - start;
        let current = start;
        const increment = end > start ? 1 : -1;
        const stepTime = Math.abs(Math.floor(duration / range));
        
        const timer = setInterval(() => {
            current += increment;
            element.textContent = `${current}%`;
            if (current === end) {
                clearInterval(timer);
            }
        }, stepTime);
    }

    // 6. 櫻花游標飄落粒子特效 (Sakura Cursor Trail)
    let lastMouseX = 0;
    let lastMouseY = 0;
    const minDistance = 15; // 滑鼠移動超過 15 像素才產生一個櫻花瓣，節省效能

    window.addEventListener("mousemove", (e) => {
        const mouseX = e.clientX;
        const mouseY = e.clientY;
        
        // 計算移動距離
        const distance = Math.hypot(mouseX - lastMouseX, mouseY - lastMouseY);
        
        if (distance > minDistance) {
            createSakuraPetal(mouseX, mouseY);
            lastMouseX = mouseX;
            lastMouseY = mouseY;
        }
    });

    function createSakuraPetal(x, y) {
        if (!sakuraContainer) return;

        const petal = document.createElement("span");
        petal.classList.add("sakura-particle");
        
        // 隨機花瓣屬性
        const size = Math.random() * 8 + 6; // 大小介於 6px ~ 14px
        const rot = Math.random() * 360; // 初始旋轉角度
        
        // 動態位移與落軌效果
        const dx = (Math.random() - 0.5) * 80; // 左右隨機漂移距離 -40px ~ 40px
        const dy = Math.random() * 100 + 80;   // 下墜高度 80px ~ 180px
        const targetRot = rot + (Math.random() > 0.5 ? 180 : -180); // 飄落過程旋轉角度
        
        // 套用樣式變數給 CSS keyframe
        petal.style.width = `${size}px`;
        petal.style.height = `${size}px`;
        petal.style.left = `${x}px`;
        petal.style.top = `${y}px`;
        petal.style.transform = `rotate(${rot}deg)`;
        petal.style.setProperty("--dx", `${dx}px`);
        petal.style.setProperty("--dy", `${dy}px`);
        petal.style.setProperty("--rot", `${targetRot}deg`);

        sakuraContainer.appendChild(petal);

        // 動畫結束後徹底銷毀節點，防止內存溢出
        setTimeout(() => {
            petal.remove();
        }, 1200); // 配合 CSS 1.2s 的動畫時間
    }
});
