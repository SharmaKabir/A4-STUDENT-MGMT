/* Student profile: details, department transfer (PATCH) and status update (PATCH). */
const profileStudentId = document.body.dataset.studentId;
const transferSelect = document.getElementById("transfer-department");
const statusSelect = document.getElementById("status-select");

function addProfileDetail(list, label, value, link) {
  const valueNode = link ? App.el("a", { href: link, text: value }) : App.el("span", { text: value || "-" });
  list.append(App.el("div", { className: "detail-item" }, App.el("dt", { text: label }), App.el("dd", {}, valueNode)));
}

async function loadStudentProfile() {
  App.showStatus("loading", "Loading student...");
  try {
    const student = await App.apiRequest("/students/" + profileStudentId + "/");
    const department = student.department_info;
    App.showStatus(null);

    document.getElementById("student-title").textContent = student.first_name + " " + student.last_name + " (" + student.roll_number + ")";
    document.getElementById("student-status").replaceChildren(App.statusBadge(student.student_status));

    const warning = document.getElementById("inactive-warning");
    warning.hidden = department.is_active;
    if (!department.is_active) {
      warning.textContent = "This student's department (" + department.department_name + ") is inactive. The student can only be transferred to an active department.";
    }

    const details = document.getElementById("student-details");
    details.replaceChildren();
    addProfileDetail(details, "Department", department.department_name + (department.is_active ? "" : " (inactive)"), "/departments/" + department.id + "/");
    addProfileDetail(details, "Course", student.course_name);
    addProfileDetail(details, "Email", student.email);
    addProfileDetail(details, "Phone", student.phone_number);
    addProfileDetail(details, "Date of birth", App.formatDate(student.date_of_birth));
    addProfileDetail(details, "Gender", student.gender);
    addProfileDetail(details, "Admission date", App.formatDate(student.admission_date));
    addProfileDetail(details, "Percentage", student.percentage + "%");
    addProfileDetail(details, "Address", student.address);
    document.getElementById("student-card").hidden = false;

    await loadTransferOptions(department);
    statusSelect.value = student.student_status;
    document.getElementById("actions-card").hidden = false;
  } catch (error) {
    App.showStatus("error", error.message);
  }
}

async function loadTransferOptions(currentDepartment) {
  const departments = await App.apiRequest("/departments/?is_active=true");
  transferSelect.replaceChildren(App.el("option", { value: "", text: "Select an active department" }));
  departments
    .filter((department) => department.id !== currentDepartment.id)
    .forEach((department) => {
      transferSelect.append(App.el("option", { value: department.id, text: department.department_name + " (" + department.department_code + ")" }));
    });
}

async function patchStudent(changes, successMessage, button) {
  App.setBusy(button, true, "Saving...");
  try {
    await App.apiRequest("/students/" + profileStudentId + "/", "PATCH", changes);
    App.showToast(successMessage);
    await loadStudentProfile();
  } catch (error) {
    const fieldMessages = Object.values(error.fieldErrors).flat().join(" ");
    App.showToast(fieldMessages || error.message, "error");
  }
  App.setBusy(button, false);
}

document.getElementById("transfer-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!transferSelect.value) {
    App.showToast("Please choose a department to transfer to.", "error");
    return;
  }
  patchStudent({ department: Number(transferSelect.value) }, "Student transferred successfully.", event.submitter);
});

document.getElementById("status-form").addEventListener("submit", (event) => {
  event.preventDefault();
  patchStudent({ student_status: statusSelect.value }, "Status updated successfully.", event.submitter);
});

loadStudentProfile();
