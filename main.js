$(document).ready(function () {

    let tasks_array = [];

    let container = $(".row.g-4").eq(1);

    renderTasks(); 

    $("#AddTask").click(function () {

        let name = $("#taskName").val();
        let description = $("#taskDesc").val();
        let category = $("#taskCategory").val();
        let deadline = $("#taskDeadline").val();
        let status = $("#taskStatus").val();

        if (name == "" || description=="" || category=="" || status=="" || deadline == "") {
            alert("Fill All Fields!");
            return;
        }

        let task = {
            id: Date.now(),
            name,
            description,    
            category,
            deadline,
            status
        };

        tasks_array.push(task);
        renderTasks();
        clearForm();
    });

    function renderTasks() {

        container.html(""); 

        if (tasks_array.length === 0) {
            container.html(`<p class="text-center text-muted">No Tasks to Display</p>`);
            return; 
        }

        tasks_array.forEach(task => {

            let dueText = getDueText(task.deadline);

            let card = `
                <div class="col-lg-6">
                    <div class="card p-3 shadow-sm">
                        <h5>Task Name : ${task.name}</h5>
                        <p class="text-muted mb-1">Task Description : ${task.description}</p>

                        <div class="mb-2">
                            Task Category : <span class="badge bg-success">${task.category}</span>
                            Task Status : <span class="badge bg-warning text-dark">${task.status}</span>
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

    function getDueText(deadline) {
        let today = new Date();
        let dueDate = new Date(deadline);

        let diff = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

        if (diff === 0) return `Due Today`;
        if (diff > 0) return `Due in ${diff} days`;

        return `Past Due`;
    }

    function clearForm() {
        $("#taskName").val("");
        $("#taskDesc").val("");
        $("#taskCategory").val("");
        $("#taskDeadline").val("");
        $("#taskStatus").val("");
    }
});
