function drawXPOverTime(transactions) {
  const container = document.getElementById("xp-over-time");

  // Step 1 — Sort transactions by date oldest to newest
  const sorted = [...transactions].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
  );

  // Step 2 — Build cumulative XP over time
  let cumulative = 0;
  const points = sorted.map((t) => {
    cumulative += t.amount;
    return {
      date: new Date(t.createdAt),
      xp: cumulative,
    };
  });

  // Step 3 — SVG dimensions
  const width = 500;
  const height = 300;
  const padLeft = 60;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 40;

  // Step 4 — Find min/max to scale the data to fit the SVG
  const minDate = points[0].date.getTime();
  const maxDate = points[points.length - 1].date.getTime();
  const maxXP = points[points.length - 1].xp;

  // Step 5 — Scale functions convert data values to SVG coordinates
  const scaleX = (date) =>
    padLeft +
    ((date.getTime() - minDate) / (maxDate - minDate)) *
      (width - padLeft - padRight);

  const scaleY = (xp) =>
    height - padBottom - (xp / maxXP) * (height - padTop - padBottom);

  // Step 6 — Build the SVG path string
  const pathData = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${scaleX(p.date)} ${scaleY(p.xp)}`)
    .join(" ");

  // Step 7 — Y axis labels
  const yLabels = [0, 0.25, 0.5, 0.75, 1]
    .map((fraction) => {
      const xp = Math.round(maxXP * fraction);
      const y = scaleY(xp);
      return `
      <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}"
            stroke="#2a2a2a" stroke-width="1" />
      <text x="${padLeft - 8}" y="${y + 4}" 
            text-anchor="end" fill="#666" font-size="10">
        ${xp >= 1000 ? Math.round(xp / 1000) + "k" : xp}
      </text>
    `;
    })
    .join("");

  // Step 8 — X axis labels (start and end dates)
  const startLabel = points[0].date.toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
  });
  const endLabel = points[points.length - 1].date.toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
  });

  // Step 9 — Build the full SVG
  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" 
         xmlns="http://www.w3.org/2000/svg"
         style="width:100%; height:auto;">

      <!-- Grid lines and Y labels -->
      ${yLabels}

      <!-- The line -->
      <path d="${pathData}" 
            fill="none" 
            stroke="#4f8ef7" 
            stroke-width="2" />

      <!-- Start dot -->
      <circle cx="${scaleX(points[0].date)}" 
              cy="${scaleY(points[0].xp)}" 
              r="4" fill="#4f8ef7" />

      <!-- End dot -->
      <circle cx="${scaleX(points[points.length - 1].date)}" 
              cy="${scaleY(points[points.length - 1].xp)}" 
              r="4" fill="#4f8ef7" />

      <!-- X axis -->
      <line x1="${padLeft}" y1="${height - padBottom}" 
            x2="${width - padRight}" y2="${height - padBottom}"
            stroke="#444" stroke-width="1" />

      <!-- Y axis -->
      <line x1="${padLeft}" y1="${padTop}" 
            x2="${padLeft}" y2="${height - padBottom}"
            stroke="#444" stroke-width="1" />

      <!-- X axis labels -->
      <text x="${padLeft}" y="${height - 10}" 
            fill="#666" font-size="10">${startLabel}</text>
      <text x="${width - padRight}" y="${height - 10}" 
            text-anchor="end" fill="#666" font-size="10">${endLabel}</text>

    </svg>
  `;
}

function drawPassFail(results) {
  const container = document.getElementById("pass-fail-chart");

  // Step 1 — Filter only projects
  const projects = results.filter((r) => r.object.type === "project");

  // Step 2 — Count pass and fail
  const pass = projects.filter((r) => r.grade >= 1).length;
  const fail = projects.filter((r) => r.grade === 0).length;
  const total = pass + fail;

  if (total === 0) {
    container.innerHTML = "<p>No project data found.</p>";
    return;
  }

  // Step 3 — Calculate angles for the pie slices
  const passAngle = (pass / total) * 360;
  const failAngle = (fail / total) * 360;

  // Step 4 — Convert angle to SVG arc coordinates
  function polarToCartesian(cx, cy, r, angleDeg) {
    const angleRad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(angleRad),
      y: cy + r * Math.sin(angleRad),
    };
  }

  // Step 5 — Build an SVG arc path for a slice
  function buildSlice(cx, cy, r, startAngle, endAngle, color) {
    const start = polarToCartesian(cx, cy, r, startAngle);
    const end = polarToCartesian(cx, cy, r, endAngle);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;

    return `
      <path d="M ${cx} ${cy} 
               L ${start.x} ${start.y} 
               A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y} 
               Z"
            fill="${color}" />
    `;
  }

  // Step 6 — Build the two slices
  const cx = 150,
    cy = 150,
    r = 100;
  const passSlice = buildSlice(cx, cy, r, 0, passAngle, "#4f8ef7");
  const failSlice = buildSlice(
    cx,
    cy,
    r,
    passAngle,
    passAngle + failAngle,
    "#e05a5a",
  );

  // Step 7 — Build the SVG
  container.innerHTML = `
    <svg viewBox="0 0 300 300"
         xmlns="http://www.w3.org/2000/svg"
         style="width:100%; height:auto;">

      <!-- Pie slices -->
      ${passSlice}
      ${failSlice}

      <!-- Center hole — makes it a donut -->
      <circle cx="${cx}" cy="${cy}" r="55" fill="#1a1a1a" />

      <!-- Center text -->
      <text x="${cx}" y="${cy - 8}" 
            text-anchor="middle" fill="#f0f0f0" 
            font-size="22" font-weight="bold">${pass}</text>
      <text x="${cx}" y="${cy + 14}" 
            text-anchor="middle" fill="#888" 
            font-size="11">passed</text>

      <!-- Legend -->
      <rect x="20" y="270" width="12" height="12" fill="#4f8ef7" rx="2"/>
      <text x="38" y="281" fill="#aaa" font-size="11">
        Pass (${pass} — ${Math.round((pass / total) * 100)}%)
      </text>

      <rect x="160" y="270" width="12" height="12" fill="#e05a5a" rx="2"/>
      <text x="178" y="281" fill="#aaa" font-size="11">
        Fail (${fail} — ${Math.round((fail / total) * 100)}%)
      </text>

    </svg>
  `;
}

function drawPassFail(results) {
  const container = document.getElementById("pass-fail-chart");

  // Step 1 — Filter only projects
  const projects = results.filter((r) => r.object.type === "project");

  // Step 2 — Count pass and fail
  const pass = projects.filter((r) => r.grade >= 1).length;
  const fail = projects.filter((r) => r.grade === 0).length;
  const total = pass + fail;

  if (total === 0) {
    container.innerHTML = "<p>No project data found.</p>";
    return;
  }

  // Step 3 — Calculate angles for the pie slices
  const passAngle = (pass / total) * 360;
  const failAngle = (fail / total) * 360;

  // Step 4 — Convert angle to SVG arc coordinates
  function polarToCartesian(cx, cy, r, angleDeg) {
    const angleRad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(angleRad),
      y: cy + r * Math.sin(angleRad),
    };
  }

  // Step 5 — Build an SVG arc path for a slice
  function buildSlice(cx, cy, r, startAngle, endAngle, color) {
    const start = polarToCartesian(cx, cy, r, startAngle);
    const end = polarToCartesian(cx, cy, r, endAngle);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;

    return `
      <path d="M ${cx} ${cy} 
               L ${start.x} ${start.y} 
               A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y} 
               Z"
            fill="${color}" />
    `;
  }

  // Step 6 — Build the two slices
  const cx = 150,
    cy = 150,
    r = 100;
  const passSlice = buildSlice(cx, cy, r, 0, passAngle, "#4f8ef7");
  const failSlice = buildSlice(
    cx,
    cy,
    r,
    passAngle,
    passAngle + failAngle,
    "#e05a5a",
  );

  // Step 7 — Build the SVG
  container.innerHTML = `
    <svg viewBox="0 0 300 300"
         xmlns="http://www.w3.org/2000/svg"
         style="width:100%; height:auto;">

      <!-- Pie slices -->
      ${passSlice}
      ${failSlice}

      <!-- Center hole — makes it a donut -->
      <circle cx="${cx}" cy="${cy}" r="65" fill="#1a1a1a" />

      <!-- Center text -->
      <text x="${cx}" y="${cy - 8}" 
      text-anchor="middle" fill="#f0f0f0" 
      font-size="72" font-weight="bold">${pass}</text>
      <text x="${cx}" y="${cy + 18}" 
      text-anchor="middle" fill="#888" 
      font-size="20">passed</text>

      <!-- Legend -->
      <rect x="20" y="270" width="12" height="12" fill="#4f8ef7" rx="2"/>
      <text x="38" y="281" fill="#aaa" font-size="11">
        Pass (${pass} — ${Math.round((pass / total) * 100)}%)
      </text>

      <rect x="160" y="270" width="12" height="12" fill="#e05a5a" rx="2"/>
      <text x="178" y="281" fill="#aaa" font-size="11">
        Fail (${fail} — ${Math.round((fail / total) * 100)}%)
      </text>

    </svg>
  `;
}

function drawXPPerProject(transactions) {
  const container = document.getElementById("xp-per-project");

  // Step 1 — Filter only project XP and group by project name
  const projectXP = {};
  transactions.forEach((t) => {
    if (t.object && t.object.type === "project") {
      const name = t.object.name;
      projectXP[name] = (projectXP[name] || 0) + t.amount;
    }
  });

  // Step 2 — Convert to array and sort by XP descending
  const sorted = Object.entries(projectXP)
    .map(([name, xp]) => ({ name, xp }))
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 10); // top 10 only

  if (sorted.length === 0) {
    container.innerHTML = "<p>No project XP data found.</p>";
    return;
  }

  // Step 3 — SVG dimensions
  const width = 500;
  const barHeight = 28;
  const gap = 8;
  const padLeft = 140;
  const padRight = 60;
  const padTop = 10;
  const height = padTop + sorted.length * (barHeight + gap);

  // Step 4 — Find max XP for scaling
  const maxXP = sorted[0].xp;

  // Step 5 — Build bars
  const bars = sorted
    .map((p, i) => {
      const y = padTop + i * (barHeight + gap);
      const barWidth = (p.xp / maxXP) * (width - padLeft - padRight);
      const xpLabel = p.xp >= 1000 ? Math.round(p.xp / 1000) + "k" : p.xp;

      return `
      <!-- Bar -->
      <rect x="${padLeft}" y="${y}" 
            width="${barWidth}" height="${barHeight}"
            fill="#4f8ef7" rx="4" />

      <!-- Project name -->
      <text x="${padLeft - 1}" y="${y + barHeight / 2 + 4}"
            text-anchor="end" fill="#aaa" font-size="18">
        ${p.name.length > 18 ? p.name.slice(0, 15) + "…" : p.name}
      </text>

      <!-- XP value -->
      <text x="${padLeft + barWidth + 8}" y="${y + barHeight / 2 + 4}"
            fill="#666" font-size="18">${xpLabel}</text>
    `;
    })
    .join("");

  // Step 6 — Build SVG
  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}"
         xmlns="http://www.w3.org/2000/svg"
         style="width:100%; height:auto;">
      ${bars}
    </svg>
  `;
}

function drawAuditGauge(auditData) {
  const container = document.getElementById("audit-gauge");

  const ratio = auditData.auditRatio;
  const totalUp = auditData.totalUp;
  const totalDown = auditData.totalDown;

  // Step 1 — Clamp ratio between 0 and 2 for the gauge
  const maxRatio = 2;
  const clamped = Math.min(ratio, maxRatio);

  // Step 2 — Gauge is a semicircle, goes from -180deg to 0deg
  // Convert ratio to angle
  const angle = (clamped / maxRatio) * 180 - 180;

  // Step 3 — Convert angle to coordinates
  function polarToCartesian(cx, cy, r, angleDeg) {
    const angleRad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(angleRad),
      y: cy + r * Math.sin(angleRad),
    };
  }

  // Step 4 — Build arc path
  function buildArc(cx, cy, r, startAngle, endAngle, color) {
    const start = polarToCartesian(cx, cy, r, startAngle);
    const end = polarToCartesian(cx, cy, r, endAngle);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return `
      <path d="M ${start.x} ${start.y} 
               A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}"
            fill="none" stroke="${color}" stroke-width="18" 
            stroke-linecap="round" />
    `;
  }

  const cx = 150,
    cy = 150,
    r = 100;

  // Step 5 — Background arc (full semicircle, grey)
  const bgArc = buildArc(cx, cy, r, -180, 0, "#2a2a2a");

  // Step 6 — Foreground arc (progress, colored by ratio value)
  const color = ratio >= 1 ? "#4f8ef7" : "#e05a5a";
  const fgArc = buildArc(cx, cy, r, -180, angle, color);

  // Step 7 — Needle tip point
  const needle = polarToCartesian(cx, cy, r, angle);

  // Step 8 — Format bytes nicely
  function formatBytes(val) {
    if (val >= 1000000) return (val / 1000000).toFixed(2) + " MB";
    if (val >= 1000) return (val / 1000).toFixed(0) + " kB";
    return val + " B";
  }

  // Step 9 — Build SVG
  container.innerHTML = `
    <svg viewBox="0 0 300 180"
         xmlns="http://www.w3.org/2000/svg"
         style="width:100%; height:auto;">

      <!-- Background arc -->
      ${bgArc}

      <!-- Foreground arc -->
      ${fgArc}

      <!-- Needle dot -->
      <circle cx="${needle.x}" cy="${needle.y}" r="6" fill="${color}" />

      <!-- Ratio number -->
      <text x="${cx}" y="${cy - 10}"
            text-anchor="middle" fill="#f0f0f0"
            font-size="32" font-weight="bold">
        ${ratio.toFixed(2)}
      </text>

      <!-- Label -->
      <text x="${cx}" y="${cy + 15}"
            text-anchor="middle" fill="#888" font-size="12">
        audit ratio
      </text>

      <!-- Done / Received labels -->
      <text x="30" y="${cy + 50}"
            text-anchor="middle" fill="#aaa" font-size="10">
        Done
      </text>
      <text x="30" y="${cy + 63}"
            text-anchor="middle" fill="#4f8ef7" font-size="11">
        ${formatBytes(totalUp)}
      </text>

      <text x="270" y="${cy + 50}"
            text-anchor="middle" fill="#aaa" font-size="10">
        Received
      </text>
      <text x="270" y="${cy + 63}"
            text-anchor="middle" fill="#e05a5a" font-size="11">
        ${formatBytes(totalDown)}
      </text>

      <!-- Min / Max labels -->
      <text x="48" y="${cy + 8}"
            text-anchor="middle" fill="#555" font-size="10">0</text>
      <text x="252" y="${cy + 8}"
            text-anchor="middle" fill="#555" font-size="10">2</text>

    </svg>
  `;
}
