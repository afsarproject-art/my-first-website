const jobForm = document.getElementById("jobForm");
const companyInput = document.getElementById("company");
const positionInput = document.getElementById("position");
const dateInput = document.getElementById("date");
const statusInput = document.getElementById("status");

const jobList = document.getElementById("jobList");
const searchInput = document.getElementById("search");
const filterInput = document.getElementById("filter");
const emptyMessage = document.getElementById("emptyMessage");

let jobs = JSON.parse(localStorage.getItem("jobs")) || [];
let editId = null;

// Save data
function saveJobs() {
    localStorage.setItem("jobs", JSON.stringify(jobs));
}

// Display applications
function renderJobs() {
    jobList.innerHTML = "";

    const search = searchInput.value.toLowerCase();
    const filter = filterInput.value;

    const filteredJobs = jobs.filter(job => {
        const matchesSearch = job.company.toLowerCase().includes(search);
        const matchesFilter = filter === "All" || job.status === filter;

        return matchesSearch && matchesFilter;
    });

    filteredJobs.forEach(job => {
        const row = document.createElement("tr");

        [job.company, job.position, job.date].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className = `status ${job.status}`;
        badge.textContent = job.status;

        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.addEventListener("click", () => editJob(job.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteJob(job.id));

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);

        jobList.appendChild(row);
    });

    emptyMessage.style.display =
        filteredJobs.length === 0 ? "block" : "none";

    updateDashboard();
}

// Add or update application
jobForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const jobData = {
        company: companyInput.value.trim(),
        position: positionInput.value.trim(),
        date: dateInput.value,
        status: statusInput.value
    };

    if (editId !== null) {
        const job = jobs.find(item => item.id === editId);
        Object.assign(job, jobData);
        editId = null;
        document.getElementById("submitBtn").textContent =
            "Add Application";
    } else {
        jobs.push({
            id: Date.now(),
            ...jobData
        });
    }

    saveJobs();
    jobForm.reset();
    renderJobs();
});

// Edit application
function editJob(id) {
    const job = jobs.find(item => item.id === id);

    companyInput.value = job.company;
    positionInput.value = job.position;
    dateInput.value = job.date;
    statusInput.value = job.status;

    editId = id;

    document.getElementById("submitBtn").textContent = "Update Job";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Delete application
function deleteJob(id) {
    const confirmed = confirm("Delete this application?");

    if (!confirmed) return;

    jobs = jobs.filter(job => job.id !== id);

    if (editId === id) {
        editId = null;
        jobForm.reset();
        document.getElementById("submitBtn").textContent =
            "Add Application";
    }

    saveJobs();
    renderJobs();
}

// Update dashboard
function updateDashboard() {
    document.getElementById("total").textContent = jobs.length;

    document.getElementById("applied").textContent =
        jobs.filter(job => job.status === "Applied").length;

    document.getElementById("interview").textContent =
        jobs.filter(job => job.status === "Interview").length;

    document.getElementById("rejected").textContent =
        jobs.filter(job => job.status === "Rejected").length;
}

// Search and filter
searchInput.addEventListener("input", renderJobs);
filterInput.addEventListener("change", renderJobs);

// Initial display
renderJobs();
