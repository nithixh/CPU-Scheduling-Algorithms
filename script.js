let processes = [];
let pid = 1;

function sjf() {
    let time = 0;
    let completed = 0;
    let n = processes.length;

    let visited = Array(n).fill(false);
    let result = [];
    let gantt = [];

    while (completed < n) {
        let idx = -1;
        let minBT = Infinity;

        for (let i = 0; i < n; i++) {
            if (!visited[i] && processes[i].at <= time) {

                if (processes[i].bt < minBT) {
                    minBT = processes[i].bt;
                    idx = i;
                }

                // Tie-breaker: earlier arrival time
                else if (processes[i].bt === minBT) {
                    if (processes[i].at < processes[idx].at) {
                        idx = i;
                    }
                }
            }
        }

        // If no process is available, jump to next arrival (IMPORTANT FIX)
        if (idx === -1) {
            let nextAT = Infinity;

            for (let i = 0; i < n; i++) {
                if (!visited[i]) {
                    nextAT = Math.min(nextAT, processes[i].at);
                }
            }

            time = nextAT;
            continue;
        }

        let p = processes[idx];

        let start = time;
        let ct = start + p.bt;
        let tat = ct - p.at;
        let wt = tat - p.bt;

        visited[idx] = true;

        result.push({
            pid: p.pid,
            ct: ct,
            tat: tat,
            wt: wt
        });

        gantt.push(`P${p.pid}`);

        time = ct;
        completed++;
    }

    display(result, gantt);
}

function priorityScheduling() {
    let time = 0;
    let completed = 0;
    let n = processes.length;

    let visited = Array(n).fill(false);
    let result = [];
    let gantt = [];

    while (completed < n) {
        let idx = -1;
        let best = Infinity;

        for (let i = 0; i < n; i++) {
            if (!visited[i] && processes[i].at <= time) {

                if (processes[i].pr < best) {
                    best = processes[i].pr;
                    idx = i;
                }

                // Tie-breaker 1: same priority → earlier arrival
                else if (processes[i].pr === best) {
                    if (processes[i].at < processes[idx].at) {
                        idx = i;
                    }
                }
            }
        }

        // If no process available → jump to next arrival
        if (idx === -1) {
            let nextAT = Infinity;

            for (let i = 0; i < n; i++) {
                if (!visited[i]) {
                    nextAT = Math.min(nextAT, processes[i].at);
                }
            }

            time = nextAT;
            continue;
        }

        let p = processes[idx];

        let start = time;
        let ct = start + p.bt;
        let tat = ct - p.at;
        let wt = tat - p.bt;

        visited[idx] = true;

        result.push({
            pid: p.pid,
            ct: ct,
            tat: tat,
            wt: wt
        });

        gantt.push(`P${p.pid}`);

        time = ct;
        completed++;
    }

    display(result, gantt);
}

function roundRobin() {
    let tq = parseInt(document.getElementById("tq").value);

    if (!tq || tq <= 0) {
        alert("Enter valid Time Quantum");
        return;
    }

    let queue = [];
    let time = 0;
    let result = [];
    let gantt = [];

    let remaining = processes.map(p => ({
        pid: p.pid,
        at: p.at,
        bt: p.bt,
        originalBT: p.bt,
        originalAT: p.at   // ✅ FIX
    }));

    // Sort by arrival time
    remaining.sort((a, b) => a.at - b.at);

    while (remaining.length > 0 || queue.length > 0) {

        // Add arrived processes
        while (remaining.length > 0 && remaining[0].at <= time) {
            queue.push(remaining.shift());
        }

        // If CPU idle → jump to next arrival
        if (queue.length === 0) {
            time = remaining[0].at;
            continue;
        }

        let p = queue.shift();

        let execTime = Math.min(tq, p.bt);
        gantt.push(`P${p.pid}`);

        time += execTime;
        p.bt -= execTime;

        // Add processes that arrived during execution
        while (remaining.length > 0 && remaining[0].at <= time) {
            queue.push(remaining.shift());
        }

        if (p.bt > 0) {
            queue.push(p);
        } else {
            let ct = time;
            let tat = ct - p.originalAT;   // ✅ FIX
            let wt = tat - p.originalBT;

            result.push({ pid: p.pid, ct, tat, wt });
        }
    }

    display(result, gantt);
}

function fcfs() {
    let time = 0;
    let result = [];
    let gantt = [];

    // Sort by arrival time (FCFS rule)
    let sorted = [...processes].sort((a, b) => a.at - b.at);

    sorted.forEach(p => {

        // Handle CPU idle time
        if (time < p.at) {
            time = p.at;
        }

        let start = time;
        let ct = start + p.bt;
        let tat = ct - p.at;
        let wt = tat - p.bt;

        result.push({
            pid: p.pid,
            ct: ct,
            tat: tat,
            wt: wt
        });

        gantt.push(`P${p.pid}`);
        time = ct;
    });

    display(result, gantt);
}

function addProcess() {
    let at = parseInt(document.getElementById("arrival").value);
    let bt = parseInt(document.getElementById("burst").value);

    let pr = document.getElementById("priority") 
        ? parseInt(document.getElementById("priority").value) 
        : null;

    processes.push({ pid: pid++, at, bt, pr });

    let table = document.getElementById("table");
    let row = table.insertRow();
    row.innerHTML = `<td>P${pid-1}</td><td>${at}</td><td>${bt}</td>${pr !== null ? `<td>${pr}</td>` : ""}`;
}

function display(result, gantt) {
    let html = "<h3>Results</h3>";
    html += "<table border='1'><tr><th>PID</th><th>CT</th><th>TAT</th><th>WT</th></tr>";

    let totalWT = 0, totalTAT = 0;

    result.forEach(p => {
        html += `<tr>
            <td>P${p.pid}</td>
            <td>${p.ct}</td>
            <td>${p.tat}</td>
            <td>${p.wt}</td>
        </tr>`;

        totalWT += p.wt;
        totalTAT += p.tat;
    });

    html += "</table>";

    html += "<h3>Gantt Chart</h3>" + gantt.join(" | ");

    // 👉 Add averages BEFORE rendering
    html += `<p><b>Average WT:</b> ${(totalWT/result.length).toFixed(2)}</p>`;
    html += `<p><b>Average TAT:</b> ${(totalTAT/result.length).toFixed(2)}</p>`;

    document.getElementById("output").innerHTML = html;
}