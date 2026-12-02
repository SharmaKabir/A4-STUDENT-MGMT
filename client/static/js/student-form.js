/* Register student (POST) and edit student (GET + PUT). */
const studentForm = document.getElementById("student-form");
const studentId = document.body.dataset.studentId;
const studentSaveButton = document.getElementById("save-button");
const departmentSelect = document.getElementById("department");

document.getElementById("date_of_birth").max = App.todayString();
document.getElementById("admission_date").max = App.todayString();

const studentRules = {
  roll_number: [App.check.required],
  first_name: [App.check.required],
  last_name: [App.check.required],
  email: [App.check.required, App.check.email],
  phone_number: [App.check.required, App.check.tenDigits],
  date_of_birth: [App.check.required, App.check.notFuture, (value) => App.check.minAge(value, 16)],
  gender: [App.check.required],
  address: [App.check.required],
  department: [App.check.required],
  course_name: [App.check.required],
  admission_date: [App.check.required, App.check.notFuture],
  percentage: [App.check.required, App.check.percentage],
  student_status: [App.check.required],
};

// Fill the department dropdown from the API (active departments only).
// When editing a student whose department is now inactive, that department is
// shown as the current one, but no other inactive department is offered.
async function loadDepartmentOptions(currentDepartment) {
  const departments = await App.apiRequest("/departments/?is_active=true");
  departmentSelect.replaceChildren(App.el("option", { value: "", text: "Select department" }));

  if (currentDepartment && !currentDepartment.is_active) {
    departmentSelect.append(
      App.el("option", { value: currentDepartment.id, text: currentDepartment.department_name + " (inactive - current department)" })
    );
    document.getElementById("department-hint").textContent =
      "The current department is inactive. You can keep it or transfer the student to an active department.";
  }
  departments.forEach((department) => {
    departmentSelect.append(App.el("option", { value: department.id, text: department.department_name + " (" + department.department_code + ")" }));
  });
  if (departments.length === 0 && !currentDepartment) {
    App.showToast("There are no active departments. Please add a department first.", "error");
  }
}

async function initForm() {
  App.showStatus("loading", "Loading form...");
  studentForm.hidden = true;
  try {
    let student = null;
    if (studentId) student = await App.apiRequest("/students/" + studentId + "/");
    await loadDepartmentOptions(student ? student.department_info : null);
    if (student) App.fillForm(studentForm, student);
    App.showStatus(null);
    studentForm.hidden = false;
  } catch (error) {
    App.showStatus("error", error.message);
  }
}

studentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!App.validateForm(studentForm, studentRules)) return;

  const data = App.readForm(studentForm);
  const isEdit = Boolean(studentId);
  App.setBusy(studentSaveButton, true, "Saving...");
  try {
    if (isEdit) await App.apiRequest("/students/" + studentId + "/", "PUT", data);
    else await App.apiRequest("/students/", "POST", data);
    App.showToast(isEdit ? "Student updated successfully." : "Student registered successfully.");
    setTimeout(() => (window.location.href = isEdit ? "/students/" + studentId + "/" : "/students/"), 800);
  } catch (error) {
    App.showBackendErrors(studentForm, error);
    App.showToast(error.message, "error");
    App.setBusy(studentSaveButton, false);
  }
});

initForm();
