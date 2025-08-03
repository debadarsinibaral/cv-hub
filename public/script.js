document.addEventListener("DOMContentLoaded", () => {
  // ------------------- FORM SUBMISSION -------------------
  const form = document.getElementById("resumeForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const formData = new FormData(form);

      fetch("http://localhost:4000/upload", {
        method: "POST",
        body: formData,
      })
        .then((res) => res.text())
        .then((msg) => {
          alert(msg);
          form.reset();
          // Redirect to list page after successful upload
          window.location.href = "cv-list.html";
        })
        .catch((err) => {
          console.error("Upload failed:", err);
          alert("Upload failed!");
        });
    });
  }

  // ------------------- LOAD RESUMES TABLE -------------------
  const resumeTable = document.getElementById("resumeTable");
  if (resumeTable) {
    loadResumes();
  }
});

// ------------------- FUNCTIONS -------------------
function loadResumes() {
  const table = document.getElementById("resumeTable");
  if (!table) return; // Prevent error on form page

  fetch("/resumes")
    .then((res) => res.json())
    .then((data) => {
      const tbody = document.querySelector("#resumeTable tbody");
      tbody.innerHTML = ""; // Clear old rows

      data.forEach((resume, index) => {
        const row = document.createElement("tr");

        row.innerHTML = `
          <th scope="row">${index + 1}</th>
          <td>${resume.name}</td>
          <td>${resume.email}</td>
          <td>${resume.skills}</td>
          <td>
            <a href="${resume.resume_path}" target="_blank">View Resume</a>
          </td>
          <td>
            <button class="btn btn-sm btn-danger ms-2" onclick="deleteResume(${resume.id})">Delete</button>
          </td>
        `;

        tbody.appendChild(row);
      });
    })
    .catch((err) => {
      console.error("Error loading resumes:", err);
    });
}

function deleteResume(id) {
  if (!confirm("Are you sure you want to delete this resume?")) return;

  fetch(`http://localhost:4000/resumes/${id}`, { method: "DELETE" })
    .then((res) => res.text())
    .then((msg) => {
      alert(msg);
      loadResumes(); // Refresh table
    })
    .catch((err) => {
      console.error("Error deleting resume:", err);
    });
}