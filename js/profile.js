document.addEventListener("DOMContentLoaded", async () => {
  // Guard — if no JWT, send back to login
  const jwt = localStorage.getItem("jwt");
  if (!jwt) {
    window.location.href = "index.html";
    return;
  }

  // Logout button
  document.getElementById("logout-btn").addEventListener("click", () => {
    localStorage.removeItem("jwt");
    window.location.href = "index.html";
  });

  try {
    // Fetch all data in parallel — faster than one by one
    const [user, transactions, auditData, results] = await Promise.all([
      getUser(),
      getXP(),
      getAuditRatio(),
      getResults(),
    ]);
    // Draw graphs
    drawXPOverTime(transactions);
    drawPassFail(results);
    drawXPPerProject(transactions);
    drawAuditGauge(auditData);

    // Fill in user info
    document.getElementById("user-login").textContent = user.login;
    document.getElementById("user-id").textContent = `ID: ${user.id}`;

    // Calculate total XP
    const totalXP = transactions.reduce((sum, t) => sum + t.amount, 0);
    document.getElementById("total-xp").textContent = formatXP(totalXP);

    // Fill audit ratio
    const ratio = auditData.auditRatio.toFixed(2);
    document.getElementById("audit-ratio").textContent = ratio;

    // Count projects done
    const projects = results.filter((r) => r.object.type === "project");
    document.getElementById("projects-done").textContent = projects.length;
  } catch (err) {
    console.error("Error loading profile:", err.message);
  }
});

// Helper — formats big XP numbers nicely
// 1500000 → "1.50 MB"  /  150000 → "150 kB"
function formatXP(amount) {
  if (amount >= 1000000) {
    return (amount / 1000000).toFixed(2) + " MB";
  } else if (amount >= 1000) {
    return (amount / 1000).toFixed(0) + " kB";
  }
  return amount + " B";
}
