/*
 * Shared helpers used by every page.
 * All communication with the backend goes through apiRequest(), which uses
 * the JavaScript Fetch API.
 */
const App = (() => {
  const API_BASE = document.body.dataset.apiBase;

  class ApiError extends Error {
    constructor(status, message, fieldErrors) {
      super(message);
      this.status = status;
      this.fieldErrors = fieldErrors || {};
    }
  }

  // Turn a backend error response into one readable message.
  function buildErrorMessage(status, data) {
    if (data && typeof data.detail === "string") return data.detail;
    if (status === 400) return "Please fix the highlighted fields and try again.";
    if (status === 404) return "The requested record was not found. It may have been deleted.";
    if (status === 405) return "This action is not supported by the server.";
    if (status >= 500) return "The server had a problem. Please try again later.";
    return "Something unexpected happened (HTTP " + status + ").";
  }

  async function apiRequest(path, method = "GET", body = null) {
    const options = { method: method, headers: { Accept: "application/json" } };
    if (body !== null) {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }

    let response;
    try {
      response = await fetch(API_BASE + path, options);
    } catch (networkError) {
      throw new ApiError(
        0,
        "Cannot reach the backend API at " + API_BASE + ". Make sure the backend server is running."
      );
    }

    let data = null;
    if (response.status !== 204) {
      try {
        data = await response.json();
      } catch (parseError) {
        data = null; // the response was not JSON
      }
    }

    if (!response.ok) {
      const fieldErrors = response.status === 400 && data && !data.detail ? data : {};
      throw new ApiError(response.status, buildErrorMessage(response.status, data), fieldErrors);
    }
    if (response.status !== 204 && data === null) {
      throw new ApiError(response.status, "The server sent an unexpected response.");
    }
    return data;
  }

  function buildQuery(params) {
    const query = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== "" && params[key] !== null && params[key] !== undefined) {
        query.set(key, params[key]);
      }
    });
    const text = query.toString();
    return text ? "?" + text : "";
  }

  // Create an element. Text is always inserted with textContent (safe from HTML injection).
  function el(tag, props, ...children) {
    const element = document.createElement(tag);
    Object.entries(props || {}).forEach(([key, value]) => {
      if (key === "text") element.textContent = value;
      else if (key === "className") element.className = value;
      else element.setAttribute(key, value);
    });
    children.forEach((child) => {
      if (child) element.append(child);
    });
    return element;
  }

  function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    const toast = el("div", { className: "toast toast-" + type, text: message });
    container.append(toast);
    setTimeout(() => toast.remove(), 5000);
  }

  // Shows a loading / error / empty message inside #page-status.
  function showStatus(kind, message) {
    const box = document.getElementById("page-status");
    if (!box) return;
    box.replaceChildren();
    if (!kind) return;
    const className = kind === "error" ? "alert alert-error" : "status-message";
    box.append(el("p", { className: className, text: message, role: kind === "error" ? "alert" : "status" }));
  }

  function statusBadge(status) {
    return el("span", { className: "badge badge-" + String(status).toLowerCase(), text: status });
  }

  function activeBadge(isActive) {
    return statusBadge(isActive ? "Active" : "Inactive");
  }

  function formatDate(value) {
    if (!value) return "-";
    const parts = value.split("-");
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  function todayString() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return now.getFullYear() + "-" + month + "-" + day;
  }

  /* ---------- form helpers ---------- */

  function clearFormErrors(form) {
    form.querySelectorAll(".field-error").forEach((p) => (p.textContent = ""));
    form.querySelectorAll("[aria-invalid]").forEach((input) => input.removeAttribute("aria-invalid"));
    const banner = form.querySelector("#form-error");
    if (banner) {
      banner.hidden = true;
      banner.textContent = "";
    }
  }

  function showFieldError(form, name, message) {
    const holder = form.querySelector('[data-error-for="' + name + '"]');
    const input = form.elements[name];
    if (holder) holder.textContent = message;
    if (input) input.setAttribute("aria-invalid", "true");
  }

  function showFormError(form, message) {
    const banner = form.querySelector("#form-error");
    if (!banner) return;
    banner.textContent = message;
    banner.hidden = false;
  }

  // Display the backend's field-specific errors beside each field.
  function showBackendErrors(form, error) {
    let shownAny = false;
    Object.entries(error.fieldErrors).forEach(([name, messages]) => {
      const text = Array.isArray(messages) ? messages.join(" ") : String(messages);
      if (form.elements[name]) {
        showFieldError(form, name, text);
        shownAny = true;
      } else {
        showFormError(form, text);
        shownAny = true;
      }
    });
    if (!shownAny || error.status !== 400) showFormError(form, error.message);
  }

  function fillForm(form, data) {
    Object.entries(data).forEach(([name, value]) => {
      const input = form.elements[name];
      if (!input || value === null) return;
      if (input.type === "checkbox") input.checked = Boolean(value);
      else input.value = value;
    });
  }

  function readForm(form) {
    const data = {};
    Array.from(form.elements).forEach((input) => {
      if (!input.name) return;
      data[input.name] = input.type === "checkbox" ? input.checked : input.value.trim();
    });
    return data;
  }

  /* ---------- client-side checks (the backend repeats all of these) ---------- */

  const check = {
    required: (value) => (value === "" ? "This field is required." : ""),
    tenDigits: (value) => (/^\d{10}$/.test(value) ? "" : "Enter exactly 10 digits (numbers only)."),
    email: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Enter a valid email address."),
    notFuture: (value) => (value > todayString() ? "Date cannot be in the future." : ""),
    minAge: (value, years) => {
      const limit = new Date();
      limit.setFullYear(limit.getFullYear() - years);
      return new Date(value) > limit ? "Student must be at least " + years + " years old." : "";
    },
    percentage: (value) => {
      const number = Number(value);
      return number >= 0 && number <= 100 ? "" : "Percentage must be between 0 and 100.";
    },
  };

  // rules = { fieldName: [checkFunction, ...] }. Returns true when everything is valid.
  function validateForm(form, rules) {
    clearFormErrors(form);
    const values = readForm(form);
    let firstInvalid = null;
    Object.entries(rules).forEach(([name, checks]) => {
      for (const runCheck of checks) {
        const message = runCheck(values[name]);
        if (message) {
          showFieldError(form, name, message);
          if (!firstInvalid) firstInvalid = form.elements[name];
          break;
        }
      }
    });
    if (firstInvalid) firstInvalid.focus();
    return firstInvalid === null;
  }

  function setBusy(button, busy, busyText) {
    if (busy) {
      button.dataset.label = button.textContent;
      button.textContent = busyText;
    } else if (button.dataset.label) {
      button.textContent = button.dataset.label;
    }
    button.disabled = busy;
  }

  // Mobile sidebar toggle.
  const menuButton = document.getElementById("menu-toggle");
  if (menuButton) {
    menuButton.addEventListener("click", () => {
      const open = document.getElementById("sidebar").classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(open));
    });
  }

  return {
    apiRequest, buildQuery, el, showToast, showStatus, statusBadge, activeBadge,
    formatDate, todayString, clearFormErrors, showFieldError, showFormError,
    showBackendErrors, fillForm, readForm, validateForm, check, setBusy,
  };
})();
