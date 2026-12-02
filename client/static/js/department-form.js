/* Add / edit department. Add uses POST, edit loads the record and uses PUT. */
const departmentForm = document.getElementById("department-form");
const departmentId = document.body.dataset.departmentId;
const saveButton = document.getElementById("save-button");

document.getElementById("established_date").max = App.todayString();

const rules = {
  department_name: [App.check.required],
  department_code: [App.check.required],
  hod_name: [App.check.required],
  email: [App.check.required, App.check.email],
  contact_number: [App.check.required, App.check.tenDigits],
  established_date: [App.check.required, App.check.notFuture],
};

async function loadDepartment() {
  App.showStatus("loading", "Loading department...");
  departmentForm.hidden = true;
  try {
    const department = await App.apiRequest("/departments/" + departmentId + "/");
    App.fillForm(departmentForm, department);
    App.showStatus(null);
    departmentForm.hidden = false;
  } catch (error) {
    App.showStatus("error", error.message);
  }
}

departmentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!App.validateForm(departmentForm, rules)) return;

  const data = App.readForm(departmentForm);
  const isEdit = Boolean(departmentId);
  App.setBusy(saveButton, true, "Saving...");
  try {
    if (isEdit) await App.apiRequest("/departments/" + departmentId + "/", "PUT", data);
    else await App.apiRequest("/departments/", "POST", data);
    App.showToast(isEdit ? "Department updated successfully." : "Department created successfully.");
    setTimeout(() => (window.location.href = "/departments/"), 800);
  } catch (error) {
    App.showBackendErrors(departmentForm, error);
    App.showToast(error.message, "error");
    App.setBusy(saveButton, false);
  }
});

if (departmentId) loadDepartment();
