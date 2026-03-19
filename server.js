const http = require("http");


const tasks = [
    "Do homework",
    "Feed the dog",
    "Play games"
];

const server = http.createServer((req, res) => {
    // Set CORS headers to allow requests from any origin
    res.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
    res.setHeader("Access-Control-Allow-Methods", "GET");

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
                const newTask = data.taskTitle;
                
                // check if task is not empty
                if (!newTask || newTask.trim() === "") {
                    res.writeHead(400);
                    res.end(JSON.stringify({ error: "Task title cannot be empty" }));
                    return;
                }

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
