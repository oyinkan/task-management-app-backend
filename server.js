const http = require("http");


const tasks = [
    { title: "Do homework", description: "", status: "To do", priority: "medium", dueDate: "23/3/2026" },
    { title: "Feed the dog", description: "", status: "In progree", priority: "medium", dueDate: "30/3/2026" },
    { title: "Play games", description: "", status: "To do", priority: "medium", dueDate: "28/3/2026" }
];

const server = http.createServer((req, res) => {
    // Set CORS headers to allow requests from any origin
    res.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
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
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: "Endpoint not found" }));
    }
});

server.listen(8080, () => {
    console.log("Server is running on port 8080");
})
