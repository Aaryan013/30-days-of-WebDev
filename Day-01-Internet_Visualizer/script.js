const themeToggle = document.getElementById('themeToggle');
const statusSelect = document.getElementById('statusSelect');
const sendBtn = document.getElementById('sendBtn');
const btnText = sendBtn.querySelector('.btn-text');
const btnSpinner = document.getElementById('btnSpinner');
const progressBar = document.getElementById('progressBar');
const packet = document.getElementById('packet');
const terminalLog = document.getElementById('terminalLog');
const responsePanel = document.getElementById('responsePanel');
const finalStatusText = document.getElementById('finalStatusText');
const jsonResponseEl = document.getElementById('jsonResponse');
const historyList = document.getElementById('historyList');

// Nodes
const nBrowser = document.getElementById('nodeBrowser');
const nDns = document.getElementById('nodeDns');
const nServer = document.getElementById('nodeServer');

// SVG paths need to be dynamically adjusted based on container size for the packet animation
const pBrowserDns = document.getElementById('pathBrowserDns');
const pDnsBrowser = document.getElementById('pathDnsBrowser');
const pBrowserServer = document.getElementById('pathBrowserServer');
const pServerBrowser = document.getElementById('pathServerBrowser');

const FAKE_JSON = {
    "user": {
        "id": 1042,
        "name": "Jane Doe",
        "role": "Admin",
        "preferences": { "theme": "dark", "notifications": true }
    }
};

const ERROR_JSON_404 = {
    "error": {
        "code": 404,
        "message": "Resource not found on this server."
    }
};

const ERROR_JSON_500 = {
    "error": {
        "code": 500,
        "message": "Internal Server Error. Database connection failed."
    }
};

// Theme Toggle Logic
let isLightMode = false;
themeToggle.addEventListener('click', () => {
    isLightMode = !isLightMode;
    document.body.classList.toggle('light-mode', isLightMode);
    themeToggle.innerText = isLightMode ? '🌙' : '☀️';
});

// Dynamic Path Adjustment to fit responsive nodes roughly
function adjustPaths() {
    const area = document.querySelector('.visualization-area');
    const w = area.clientWidth;
    const h = area.clientHeight;
    
    // Browser is ~10% w, 120px h
    // DNS is ~45% w, 40px h
    // Server is ~80% w, 120px h
    const bx = w * 0.1 + 40, by = 160;
    const dx = w * 0.45 + 40, dy = 80;
    const sx = w * 0.8 + 40, sy = 160;

    pBrowserDns.setAttribute('d', `M ${bx} ${by} Q ${bx + (dx-bx)/2} ${dy - 50} ${dx} ${dy}`);
    pDnsBrowser.setAttribute('d', `M ${dx} ${dy} Q ${dx - (dx-bx)/2} ${dy + 50} ${bx} ${by}`);
    
    pBrowserServer.setAttribute('d', `M ${bx} ${by} Q ${w/2} ${h + 50} ${sx} ${sy}`);
    pServerBrowser.setAttribute('d', `M ${sx} ${sy} Q ${w/2} ${h - 20} ${bx} ${by}`);
}

window.addEventListener('resize', adjustPaths);
adjustPaths();

// Utility Functions
function log(message) {
    const time = new Date().toLocaleTimeString();
    const div = document.createElement('div');
    div.className = 'log-line';
    div.innerHTML = `<span class="timestamp">[${time}]</span> ${message}`;
    terminalLog.appendChild(div);
    terminalLog.scrollTop = terminalLog.scrollHeight;
}

function clearLog() {
    terminalLog.innerHTML = '';
    responsePanel.style.display = 'none';
}

function setNodeActive(node, active, error = false) {
    node.classList.remove('active', 'error');
    if (active) node.classList.add(error ? 'error' : 'active');
}

function setPathActive(path, active) {
    if (active) path.classList.add('active');
    else path.classList.remove('active');
}

function setProgress(percent) {
    progressBar.style.width = `${percent}%`;
}

function animatePacketAlongPath(path, duration, emoji) {
    return new Promise(resolve => {
        packet.innerText = emoji;
        packet.style.opacity = '1';
        
        const pathLength = path.getTotalLength();
        let startTime = null;

        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            const progress = (timestamp - startTime) / duration;

            if (progress < 1) {
                const point = path.getPointAtLength(progress * pathLength);
                packet.style.left = `${point.x}px`;
                packet.style.top = `${point.y}px`;
                requestAnimationFrame(step);
            } else {
                const endPoint = path.getPointAtLength(pathLength);
                packet.style.left = `${endPoint.x}px`;
                packet.style.top = `${endPoint.y}px`;
                packet.style.opacity = '0';
                resolve();
            }
        }
        
        requestAnimationFrame(step);
    });
}

function addHistory(status, durationMs, startTimeStr) {
    const emptyMsg = document.querySelector('.history-empty');
    if (emptyMsg) emptyMsg.remove();

    const item = document.createElement('div');
    item.className = 'history-item';
    
    let statusClass = 's200';
    if (status === '404') statusClass = 's404';
    if (status === '500') statusClass = 's500';

    item.innerHTML = `
        <div class="status-badge ${statusClass}">${status}</div>
        <div class="details">
            <span>${startTimeStr}</span>
            <span>${durationMs}ms</span>
        </div>
    `;
    historyList.prepend(item);
}

// Orchestration
async function runSimulation() {
    const targetStatus = statusSelect.value;
    const startTime = performance.now();
    const startTimeStr = new Date().toLocaleTimeString();

    // UI Reset
    sendBtn.disabled = true;
    btnText.innerText = "Requesting...";
    btnSpinner.style.display = "block";
    clearLog();
    setProgress(0);
    log("Starting request flow...");
    
    // Clear node states
    setNodeActive(nBrowser, false); setNodeActive(nDns, false); setNodeActive(nServer, false);

    const animDuration = 800;

    // STEP 1: Browser -> DNS
    setProgress(10);
    log("Client checking cache for 'api.example.com'...");
    await new Promise(r => setTimeout(r, 400));
    log("Cache miss. Initiating DNS Lookup...");
    
    setNodeActive(nBrowser, true);
    setPathActive(pBrowserDns, true);
    await animatePacketAlongPath(pBrowserDns, animDuration, "🔍");
    setPathActive(pBrowserDns, false);
    setNodeActive(nBrowser, false);
    setProgress(25);

    // STEP 2: DNS -> Browser
    setNodeActive(nDns, true);
    log("DNS Server resolving domain...");
    await new Promise(r => setTimeout(r, 500));
    
    if (targetStatus === '404') {
        log("DNS Response: api.example.com is at 198.51.100.44");
    } else {
        log("DNS Response: api.example.com is at 198.51.100.42");
    }
    
    setPathActive(pDnsBrowser, true);
    await animatePacketAlongPath(pDnsBrowser, animDuration, "📍");
    setPathActive(pDnsBrowser, false);
    setNodeActive(nDns, false);
    setProgress(50);

    // STEP 3: Browser -> Server
    setNodeActive(nBrowser, true);
    log(`Establishing TCP connection...`);
    await new Promise(r => setTimeout(r, 400));
    log("Sending HTTP GET request...");
    
    setPathActive(pBrowserServer, true);
    await animatePacketAlongPath(pBrowserServer, animDuration, "📨");
    setPathActive(pBrowserServer, false);
    setNodeActive(nBrowser, false);
    setProgress(75);

    // STEP 4: Server -> Browser
    setNodeActive(nServer, true);
    log("Server received request.");
    await new Promise(r => setTimeout(r, 300));
    
    let jsonResult = {};
    if (targetStatus === '200') {
        log("Server processing data (Querying DB)...");
        await new Promise(r => setTimeout(r, 600));
        jsonResult = { ...FAKE_JSON, timestamp: new Date().toISOString() };
    } else if (targetStatus === '404') {
        log("<span style='color: var(--warning)'>Endpoint not found.</span>");
        await new Promise(r => setTimeout(r, 200));
        setNodeActive(nServer, true, true);
        jsonResult = ERROR_JSON_404;
    } else if (targetStatus === '500') {
        log("<span style='color: var(--error)'>Database connection timeout!</span>");
        await new Promise(r => setTimeout(r, 800));
        setNodeActive(nServer, true, true);
        jsonResult = ERROR_JSON_500;
    }
    
    log("Sending HTTP Response back to Client...");
    setPathActive(pServerBrowser, true);
    await animatePacketAlongPath(pServerBrowser, animDuration, targetStatus === '200' ? "📦" : "⚠️");
    setPathActive(pServerBrowser, false);
    setNodeActive(nServer, false);
    setProgress(100);

    // Finish
    setNodeActive(nBrowser, true);
    
    // Display Status Panel
    responsePanel.className = 'response-panel';
    if (targetStatus === '200') {
        log("<span style='color: var(--success)'>Received 200 OK!</span>");
        finalStatusText.innerText = "200 OK";
        finalStatusText.className = "success";
        responsePanel.classList.add('success-panel');
    } else if (targetStatus === '404') {
        log("<span style='color: var(--warning)'>Received 404 Not Found.</span>");
        finalStatusText.innerText = "404 Not Found";
        finalStatusText.className = "warning";
        responsePanel.classList.add('error-panel');
        setNodeActive(nBrowser, true, true);
    } else {
        log("<span style='color: var(--error)'>Received 500 Internal Server Error.</span>");
        finalStatusText.innerText = "500 Server Error";
        finalStatusText.className = "error";
        responsePanel.classList.add('error-panel');
        setNodeActive(nBrowser, true, true);
    }
    
    jsonResponseEl.innerText = JSON.stringify(jsonResult, null, 4);
    responsePanel.style.display = 'block';

    await new Promise(r => setTimeout(r, 1000));
    setNodeActive(nBrowser, false);
    
    // Calculate duration
    const endTime = performance.now();
    const durationMs = Math.round(endTime - startTime);
    
    addHistory(targetStatus, durationMs, startTimeStr);
    
    // Reset Buttons
    sendBtn.disabled = false;
    btnText.innerText = "Retry Request";
    btnSpinner.style.display = "none";
    log("Flow complete.");
}

sendBtn.addEventListener('click', runSimulation);
