/* Department details page + the students that belong to it. */
const detailDepartmentId = document.body.dataset.departmentId;

function addDetail(list, label, value) {
  list.append(App.el("div", { className: "detail-item" }, App.el("dt", { text: label }), App.el("dd", { text: value || "-" })));
}

async function loadDepartmentDetail() {
  App.showStatus("loading", "Loading department...");
  try {
    const department = await App.apiRequest("/departments/" + detailDepartmentId + "/");
    const students = await App.apiRequest("/departments/" + detailDepartmentId + "/students/");
    App.showStatus(null);

    document.getElementById("department-title").textContent = department.department_name + " (" + department.department_code + ")";
    document.getElementById("department-status").replaceChildren(App.activeBadge(department.is_active));

    const details = document.getElementById("department-details");
    details.replaceChildren();
    addDetail(details, "Head of department", department.hod_name);
    addDetail(details, "Email", department.email);
    addDetail(details, "Contact number", department.contact_number);
    addDetail(details, "Established", App.formatDate(department.established_date));
    addDetail(details, "Number of students", String(department.student_count));
    addDetail(details, "Description", department.description);
    document.getElementById("department-card").hidden = false;

    const tbody = document.getElementById("department-students");
    tbody.replaceChildren();
    if (students.length === 0) {
      tbody.append(App.el("tr", {}, App.el("td", { colspan: "5", className: "empty-cell", text: "No students in this department yet." })));
    }
    students.forEach((student) => {
      tbody.append(
        App.el("tr", {},
          App.el("td", {}, App.el("a", { href: "/students/" + student.id + "/", text: student.roll_number })),
          App.el("td", { text: student.first_name + " " + student.last_name }),
          App.el("td", { text: student.course_name }),
          App.el("td", { className: "num", text: student.percentage + "%" }),
          App.el("td", {}, App.statusBadge(student.student_status))
        )
      );
    });
    document.getElementById("students-card").hidden = false;
  } catch (error) {
    App.showStatus("error", error.message);
  }
}

loadDepartmentDetail();
