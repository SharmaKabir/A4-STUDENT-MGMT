/* Dashboard: every number comes from GET /api/dashboard/summary/ */
async function loadDashboard() {
  App.showStatus("loading", "Loading dashboard...");
  try {
    const summary = await App.apiRequest("/dashboard/summary/");
    App.showStatus(null);

    document.getElementById("stat-departments").textContent = summary.total_departments;
    document.getElementById("stat-students").textContent = summary.total_students;
    document.getElementById("stat-active").textContent = summary.active_students;
    document.getElementById("stat-inactive").textContent = summary.inactive_students;
    document.getElementById("stat-graduated").textContent = summary.graduated_students;

    const tbody = document.getElementById("department-counts");
    tbody.replaceChildren();
    if (summary.department_wise_counts.length === 0) {
      tbody.append(App.el("tr", {}, App.el("td", { colspan: "4", className: "empty-cell", text: "No departments yet. Add your first department." })));
      return;
    }
    summary.department_wise_counts.forEach((department) => {
      const nameLink = App.el("a", { href: "/departments/" + department.id + "/", text: department.department_name });
      tbody.append(
        App.el("tr", {},
          App.el("td", {}, nameLink),
          App.el("td", { text: department.department_code }),
          App.el("td", {}, App.activeBadge(department.is_active)),
          App.el("td", { className: "num", text: department.student_count })
        )
      );
    });
  } catch (error) {
    App.showStatus("error", error.message);
  }
}

loadDashboard();
