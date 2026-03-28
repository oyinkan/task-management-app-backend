const http = require("http");
const { randomUUID } = require("crypto");

const tasks = [
    { id: randomUUID(), title: "Do homework", description: "", status: "To do", priority: "medium", dueDate: "2026-03-26" },
    { id: randomUUID(), title: "Feed the dog", description: "", status: "In progress", priority: "medium", dueDate: "2026-03-30" },
    { id: randomUUID(), title: "Play games", description: "", status: "To do", priority: "medium", dueDate: "2026-03-28" }
];

const server = http.createServer((req, res) => {
    // Set CORS headers to allow requests from any origin
    res.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, PUT, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        res.writeHead(200);
        res.end();
        return;
    }

    res.setHeader("Content-Type", "application/json");

    if (req.url === "/tasks") {
        res.end(JSON.stringify(tasks))
    } else if (req.url === "/add-task" && req.method === "POST") {
        let body = "";
        req.on("data", chunk => {
            body += chunk.toString();
        });
        req.on("end", () => {
            try {
                const data = JSON.parse(body);
                const { taskTitle, taskDescription, status, priority, dueDate } = data;
                
                // check if title is not empty
                if (!taskTitle || taskTitle.trim() === "") {
                    res.writeHead(400);
                    res.end(JSON.stringify({ error: "Task title cannot be empty" }));
                    return;
                }

                const newTask = {
                    id: randomUUID(),
                    title: taskTitle,
                    description: taskDescription,
                    status: status || "To do",
                    priority: priority || "medium",
                    dueDate: dueDate
                };
                
                tasks.push(newTask);
                res.writeHead(200);
                res.end(JSON.stringify({ message: "Task added successfully", task: newTask, allTasks: tasks }));
                
            } catch (error) {
                res.writeHead(400);
                res.end(JSON.stringify({ error: "Invalid JSON data" }));
            }
        });
    } else if (req.url.startsWith("/tasks/") && req.method === "DELETE") {
        try {
            const taskId = req.url.split("/")[2];
            
            if (!taskId || taskId.trim() === "") {
                res.writeHead(400);
                res.end(JSON.stringify({ error: "Task ID is required" }));
                return;
            }            
            const taskIndex = tasks.findIndex(task => task.id === taskId);

            if (taskIndex === -1) {
                res.writeHead(404);
                res.end(JSON.stringify({ error: "Task not found" }));
                return;
            }

            const deletedTask = tasks.splice(taskIndex, 1)[0];
            res.writeHead(200);
            res.end(JSON.stringify({ 
                message: "Task deleted successfully", 
                deletedTask: deletedTask, 
                allTasks: tasks 
            }));
        } catch (error) {
            res.writeHead(500);
            res.end(JSON.stringify({ error: "Internal server error" }));
        }
    } else if (req.url.startsWith("/tasks/") && req.method === "PUT") {
        try {
            const taskId = req.url.split("/")[2];
            const ALLOWED_STATUSES = ["To do", "In progress", "Done"];
            
            if (!taskId || taskId.trim() === "") {
                res.writeHead(400);
                res.end(JSON.stringify({ error: "Task ID is required" }));
                return;
            }

            let body = "";
            req.on("data", chunk => {
                body += chunk.toString();
            });

            req.on("end", () => {
                try {
                    const data = JSON.parse(body);
                    const taskIndex = tasks.findIndex(task => task.id === taskId);

                    if (taskIndex === -1) {
                        res.writeHead(404);
                        res.end(JSON.stringify({ error: "Task not found" }));
                        return;
                    }

                    // update only provided fields
                    const { title, description, status, priority, dueDate } = data;

                    if (title && title.trim() === "") {
                        res.writeHead(400);
                        res.end(JSON.stringify({ error: "Task title cannot be empty" }));
                        return;
                    }

                    if (status && !ALLOWED_STATUSES.includes(status)) {
                        res.writeHead(400);
                        res.end(JSON.stringify({ error: `Status must be one of: ${ALLOWED_STATUSES.join(", ")}` }));
                        return;
                    }

                    const updatedTask = {
                        ...tasks[taskIndex],
                        title: title || tasks[taskIndex].title,
                        description: description !== undefined ? description : tasks[taskIndex].description,
                        status: status || tasks[taskIndex].status,
                        priority: priority || tasks[taskIndex].priority,
                        dueDate: dueDate !== undefined ? dueDate : tasks[taskIndex].dueDate
                    };

                    tasks[taskIndex] = updatedTask;

                    res.writeHead(200);
                    res.end(JSON.stringify({ 
                        message: "Task updated successfully", 
                        task: updatedTask, 
                        allTasks: tasks 
                    }));
                } catch (error) {
                    res.writeHead(400);
                    res.end(JSON.stringify({ error: "Invalid JSON data" }));
                }
            });
        } catch (error) {
            res.writeHead(500);
            res.end(JSON.stringify({ error: "Internal server error" }));
        }
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: "Endpoint not found" }));
    }
});

server.listen(8080, () => {
    console.log("Server is running on port 8080");
})
