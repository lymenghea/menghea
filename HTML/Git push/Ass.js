// 1. Data stored in an array of objects
const defaultStudents = [
  { id: 1, name: "sok",  age: 20, gender: "Male" },
  { id: 2, name: "maly", age: 25, gender: "Female" }
];

// Load saved data (kept after refresh); use default data the first time
let students;
try {
  students = JSON.parse(localStorage.getItem("students")) || defaultStudents;
} catch (e) {
  students = defaultStudents;
}

function saveToStorage() {
  localStorage.setItem("students", JSON.stringify(students));
}

let editingId = null; // null = add mode, otherwise the id being edited

const idInput     = document.getElementById("studentId");
const nameInput   = document.getElementById("studentName");
const ageInput    = document.getElementById("studentAge");
const genderInput = document.getElementById("studentGender");
const saveBtn     = document.getElementById("saveBtn");
const cancelBtn   = document.getElementById("cancelBtn");
const tableBody   = document.getElementById("studentTable");
const errorBox    = document.getElementById("error");
const messageBox  = document.getElementById("message");

const editIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="#fff"><path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>';
const delIcon  = '<svg width="16" height="16" viewBox="0 0 24 24" fill="#fff"><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>';

// Prevent HTML injection when printing names into the table
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// 1. Load data from array to table
function renderTable() {
  if (students.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="5" class="empty">No students</td></tr>';
    return;
  }
  tableBody.innerHTML = students.map(s => `
    <tr>
      <td>${s.id}</td>
      <td>${escapeHtml(s.name)}</td>
      <td>${s.age}</td>
      <td>${s.gender}</td>
      <td>
        <button class="btn btn-icon" onclick="editStudent(${s.id})" title="Edit">${editIcon}</button>
        <button class="btn btn-icon" onclick="deleteStudent(${s.id})" title="Delete">${delIcon}</button>
      </td>
    </tr>`).join("");
}

function clearForm() {
  idInput.value = nameInput.value = ageInput.value = genderInput.value = "";
  idInput.disabled = false;
  editingId = null;
  saveBtn.textContent = "Add Student";
  cancelBtn.style.display = "none";
  errorBox.textContent = "";
}

function validate() {
  const id = Number(idInput.value);
  const name = nameInput.value.trim();
  const age = Number(ageInput.value);
  const gender = genderInput.value;

  if (!idInput.value || !name || !ageInput.value || !gender) return "Please fill in all fields.";
  if (id <= 0 || age <= 0) return "ID and Age must be greater than 0.";
  if (editingId === null && students.some(s => s.id === id)) return "Student ID already exists.";
  return "";
}

// 2. Add  /  4. Update  (same button, depends on mode)
function saveStudent() {
  const message = validate();
  errorBox.textContent = message;
  if (message) return;

  const data = {
    id: Number(idInput.value),
    name: nameInput.value.trim(),
    age: Number(ageInput.value),
    gender: genderInput.value
  };

  let action;
  if (editingId === null) {
    students.push(data);                                   // Add
    action = "Added";
  } else {
    const index = students.findIndex(s => s.id === editingId);
    students[index] = data;                                // Update
    action = "Updated";
  }
  saveToStorage();
  clearForm();
  renderTable();
  showMessage(`${action}: ID ${data.id}, ${data.name}, ${data.age}, ${data.gender}`);
}

// Show the data that was just entered
function showMessage(text) {
  messageBox.textContent = text;
}

// 3. Edit: copy the row into the form
function editStudent(id) {
  const s = students.find(st => st.id === id);
  if (!s) return;
  editingId = id;
  idInput.value = s.id;
  idInput.disabled = true;           // ID is the key, so it cannot change
  nameInput.value = s.name;
  ageInput.value = s.age;
  genderInput.value = s.gender;
  saveBtn.textContent = "Update Student";
  cancelBtn.style.display = "inline-block";
  errorBox.textContent = "";
}

// 5. Delete
function deleteStudent(id) {
  if (!confirm("Delete this student?")) return;
  students = students.filter(s => s.id !== id);
  saveToStorage();
  if (editingId === id) clearForm();
  renderTable();
  showMessage(`Deleted: ID ${id}`);
}

saveBtn.addEventListener("click", saveStudent);
cancelBtn.addEventListener("click", clearForm);

renderTable();