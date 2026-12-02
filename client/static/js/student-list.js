/* Student list: search, department/status filters, view, edit and delete. */
const studentRows = document.getElementById("student-rows");
const studentSearch = document.getElementById("search");
const departmentFilter = document.getElementById("department-filter");
const statusFilter = document.getElementById("status-filter");

async function loadDepartmentFilter() {
  try {
    const departments = await App.apiRequest("/departments/");
    departments.forEach((department) => {
      const label = department.department_name + (department.is_active ? "" : " (inactive)");
      departmentFilter.append(App.el("option", { value: department.id, text: label }));
    });
  } catch (error) {
    App.showToast("Could not load departments for the filter: " + error.message, "error");
  }
}

async function loadStudents() {
  App.showStatus("loading", "Loading students...");
  studentRows.replaceChildren();
  try {
    const query = App.buildQuery({
      search: studentSearch.value.trim(),
      department: departmentFilter.value,
      status: statusFilter.value,
    });
    const students = await App.apiRequest("/students/" + query);
    App.showStatus(null);

    if (students.length === 0) {
      App.showStatus("empty", "No students found.");
      return;
    }
    students.forEach((student) => studentRows.append(buildStudentRow(student)));
  } catch (error) {
    App.showStatus("error", error.message);
  }
}

function buildStudentRow(student) {
  const actions = App.el("td", { className: "actions" },
    App.el("a", { className: "btn btn-small btn-secondary", href: "/students/" + student.id + "/", text: "View" }),
    App.el("a", { className: "btn btn-small btn-secondary", href: "/students/" + student.id + "/edit/", text: "Edit" })
  );
  const deleteButton = App.el("button", { type: "button", className: "btn btn-small btn-danger", text: "Delete" });
  deleteButton.addEventListener("click", () => deleteStudent(student));
  actions.append(deleteButton);

  return App.el("tr", {},
    App.el("td", { text: student.roll_number }),
    App.el("td", { text: student.first_name + " " + student.last_name }),
    App.el("td", { text: student.email }),
    App.el("td", { text: student.phone_number }),
    App.el("td", { text: student.department_info.department_name }),
    App.el("td", { text: student.course_name }),
    App.el("td", { className: "num", text: student.percentage + "%" }),
    App.el("td", { text: App.formatDate(student.admission_date) }),
    App.el("td", {}, App.statusBadge(student.student_status)),
    actions
  );
}

async function deleteStudent(student) {
  const name = student.first_name + " " + student.last_name;
  if (!confirm('Delete student "' + name + '" (' + student.roll_number + ')? This cannot be undone.')) return;
  try {
    await App.apiRequest("/students/" + student.id + "/", "DELETE");
    App.showToast("Student deleted successfully.");
    loadStudents();
  } catch (error) {
    App.showToast(error.message, "error");
    if (error.status === 404) loadStudents();
  }
}

document.getElementById("filter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  loadStudents();
});
document.getElementById("reset-filters").addEventListener("click", () => {
  studentSearch.value = "";
  departmentFilter.value = "";
  statusFilter.value = "";
  loadStudents();
});
departmentFilter.addEventListener("change", loadStudents);
statusFilter.addEventListener("change", loadStudents);

loadDepartmentFilter();
loadStudents();
