$(document).ready(function () {

    let tasks_array = loadTasks();

    let container = $(".row.g-4").eq(1);
    let isEditing = false;
    let currentEditId = null;

    renderTasks(); 

    $("#AddTask").click(function (e) {

        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        let name = $("#taskName").val();
        let description = $("#taskDesc").val();
        let category = $("#taskCategory").val();
        let deadline = $("#taskDeadline").val();
        let status = $("#taskStatus").val();

        if (isEditing) {
            updateTask(currentEditId, name, description, category, deadline, status);
        } else {
            let task = {
                id: Date.now(),
                name,
                description,
                category,
                deadline,
                status
            };
            tasks_array.push(task);
            saveTasks(); 
        }
        renderTasks();
        clearForm();
    });

    $("#ResetFilter").click(function () {
        resetFilter();
    });

    $("#searchInput").on("keyup", function () {
        filterAndRenderTasks();
    });

    $("#SelectTaskCategory, #SelectTaskStatus, #SelectTaskDeadline").change(function () {
        filterAndRenderTasks();
    });

    $(document).on('click', '.delete-task', function () {
        let taskId = $(this).data("id");
        deleteTask(taskId);
    });

    $(document).on('click', '.edit-task', function () {
        let taskId = $(this).data("id");
        editTask(taskId);
    });

    function loadTasks() {
        let data = localStorage.getItem("tasks");
        return data ? JSON.parse(data) : [];
    }

    function saveTasks() {
        localStorage.setItem("tasks", JSON.stringify(tasks_array));
    }

    function renderFilteredTasks(filteredTasks) {
        container.html("");

        if (filteredTasks.length == 0) {
            container.html(`<p class="text-center text-muted">No Tasks Found</p>`);
            return;
        }

        filteredTasks.forEach(task => {
            let dueText = getDueText(task.deadline);
            let statusBadge = getStatusBadge(task.status);

            let card = `
                <div class="col-lg-6">
                    <div class="card p-3 shadow-sm position-relative">
                        <div class="position-absolute top-0 end-0 p-3">
                            <i class="bi bi-pencil-square me-2 edit-task" data-id="${task.id}" style="cursor: pointer;"></i>
                            <i class="bi bi-trash3 delete-task" data-id="${task.id}" style="cursor: pointer;"></i>
                        </div>
                        <h5>Task Name : ${task.name}</h5>
                        <p class="mb-1">Task Description : ${task.description}</p>

                        <div class="mb-2">
                            Task Category : <span class="badge bg-success">${task.category}</span>
                            Task Status : ${statusBadge}</span>
                        </div>

                        <div class="small mb2">
                            <i class="bi bi-calendar-date me-2"></i> ${task.deadline}<br>
                            <i class="bi bi-alarm me-2"></i> ${dueText}
                        </div>
                    </div>
                </div>
            `;
            container.append(card);
        });
    }

    function filterAndRenderTasks() {
        let searchValue = $("#searchInput").val().toLowerCase();
        let categoryFilter = $("#SelectTaskCategory").val();
        let statusFilter = $("#SelectTaskStatus").val();
        let deadlineFilter = $("#SelectTaskDeadline").val();

        let filteredTasks = tasks_array.filter(task => {
            let Search = task.name.toLowerCase().includes(searchValue);
            let Category = categoryFilter == "All Categories" || task.category == categoryFilter;
            let Status = statusFilter == "All Status" || task.status == statusFilter;
            let Deadline = matchDeadlineFilter(task.deadline, deadlineFilter);

            return Search && Category && Status && Deadline;
        });

        renderFilteredTasks(filteredTasks);
    }

    function renderTasks() {
        filterAndRenderTasks();
    }

    function getStatusBadge(status) {
        switch (status) {
            case 'Completed':
                return '<span class="badge bg-success">Completed</span>';
            case 'In Progress':
                return '<span class="badge bg-primary">In Progress</span>';
            case 'Pending':
                return '<span class="badge bg-warning text-dark">Pending</span>';
            default:
                return '<span class="badge bg-secondary">' + status + '</span>';
        }
    }

    function deleteTask(taskId) {
        if (confirm("Are you sure you want to delete this task?")) {
            tasks_array = tasks_array.filter(task => task.id != taskId);
            saveTasks(); 
            renderTasks();
        } else {
            alert("Something Wrong");   
        }
    }

    function editTask(taskId) {
        let taskToEdit = tasks_array.find(task => task.id == taskId);

        if (taskToEdit) {
            $("#taskName").val(taskToEdit.name);
            $("#taskDesc").val(taskToEdit.description);
            $("#taskCategory").val(taskToEdit.category);
            $("#taskDeadline").val(taskToEdit.deadline);
            $("#taskStatus").val(taskToEdit.status);

            $("#AddTask").text("Update Task").removeClass("btn-primary").addClass("btn-warning");

            isEditing = true;
            currentEditId = taskId;
        }
    }

    function updateTask(taskId, name, description, category, deadline, status) {
        let taskIndex = tasks_array.findIndex(task => task.id == taskId);

        if (taskIndex != -1) {  
            tasks_array[taskIndex] = {
                id: taskId,
                name,
                description,
                category,
                deadline,
                status
            };
            saveTasks(); 
            resetEditMode();
            alert("Task updated successfully!");
        }
    }

    function getDueText(deadline) {
        let today = new Date();
        let dueDate = new Date(deadline);

        let diff = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

        if (diff == 0) return `Due Today`;
        if (diff > 0) return `Due in ${diff} days`;
        return `Past Due`;
    }

    function matchDeadlineFilter(deadline, filter) {
        if (filter == "All Deadlines") return true;

        let today = new Date();
        let dueDate = new Date(deadline);

        let diff = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

        if (filter == "Today") return diff == 0;
        if (filter == "Tomorrow") return diff == 1;
        if (filter == "Past Due") return diff < 0;
        if (filter == "Next 7 Days") return diff >= 0 && diff <= 7;
        
        return true;
    }   


    function resetEditMode() {
        isEditing = false;
        currentEditId = null;
        $("#AddTask").text("Add Task").removeClass("btn-warning").addClass("btn-primary");
    }

    function clearForm() {
        $("#taskName").val("");
        $("#taskDesc").val("");
        $("#taskCategory").val("Personal");
        $("#taskDeadline").val("");
        $("#taskStatus").val("In Progress");

        resetEditMode();
    }

    function validateForm() {
        let valid = true;

        $("#TNameError, #TDescriptionError, #TCategoryError, #TDeadlineError, #TStatusError")
            .text("").css("color", "red");

        let name = $("#taskName").val().trim();
        let description = $("#taskDesc").val().trim();
        let category = $("#taskCategory").val();
        let deadline = $("#taskDeadline").val();
        let status = $("#taskStatus").val();

        if (name == "") {
            $("#TNameError").text("Task name is required");
            valid = false;
        }

        if (description == "") {
            $("#TDescriptionError").text("Description is required");
            valid = false;
        }

        if (category == "") {
            $("#TCategoryError").text("Select a category");
            valid = false;
        }

        if (deadline == "") {
            $("#TDeadlineError").text("Deadline is required");
            valid = false;
        }

        if (status == "") {
            $("#TStatusError").text("Select a status");
            valid = false;
        }
        return valid;
    }


    function resetFilter() {
        $("#SelectTaskCategory").val("All Categories");
        $("#SelectTaskStatus").val("All Status");
        $("#SelectTaskDeadline").val("All Deadlines");
        $("#searchInput").val("");
        renderTasks();
    }

});
