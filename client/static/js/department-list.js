/* Department list: search, status filter, view, edit and delete. */
const rowsBody = document.getElementById("department-rows");
const searchInput = document.getElementById("search");
const activeSelect = document.getElementById("is-active");

async function loadDepartments() {
  App.showStatus("loading", "Loading departments...");
  rowsBody.replaceChildren();
  try {
    const query = App.buildQuery({ search: searchInput.value.trim(), is_active: activeSelect.value });
    const departments = await App.apiRequest("/departments/" + query);
    App.showStatus(null);

    if (departments.length === 0) {
      App.showStatus("empty", "No departments found.");
      return;
    }
    departments.forEach((department) => rowsBody.append(buildRow(department)));
  } catch (error) {
    App.showStatus("error", error.message);
  }
}

function buildRow(department) {
  const actions = App.el("td", { className: "actions" },
    App.el("a", { className: "btn btn-small btn-secondary", href: "/departments/" + department.id + "/", text: "View" }),
    App.el("a", { className: "btn btn-small btn-secondary", href: "/departments/" + department.id + "/edit/", text: "Edit" })
  );
  const deleteButton = App.el("button", { type: "button", className: "btn btn-small btn-danger", text: "Delete" });
  deleteButton.addEventListener("click", () => deleteDepartment(department));
  actions.append(deleteButton);

  return App.el("tr", {},
    App.el("td", { text: department.department_name }),
    App.el("td", { text: department.department_code }),
    App.el("td", { text: department.hod_name }),
    App.el("td", { text: department.email }),
    App.el("td", { text: department.contact_number }),
    App.el("td", { className: "num", text: department.student_count }),
    App.el("td", {}, App.activeBadge(department.is_active)),
    actions
  );
}

async function deleteDepartment(department) {
  if (!confirm('Delete department "' + department.department_name + '"? This cannot be undone.')) return;
  try {
    await App.apiRequest("/departments/" + department.id + "/", "DELETE");
    App.showToast("Department deleted successfully.");
    loadDepartments();
  } catch (error) {
    App.showToast(error.message, "error"); // e.g. department still has students
    if (error.status === 404) loadDepartments();
  }
}

document.getElementById("filter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  loadDepartments();
});
document.getElementById("reset-filters").addEventListener("click", () => {
  searchInput.value = "";
  activeSelect.value = "";
  loadDepartments();
});

loadDepartments();
