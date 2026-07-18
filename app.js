import http from "http";
import { parse } from "url";
import fs from "fs";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import os from "os";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const htmlFile = path.join(__dirname, "app.html");

const bugFile = path.join(__dirname, "data", "bugs.json");

const PORT = 3000;

if (!fs.existsSync(bugFile)) {
    fs.writeFileSync(bugFile, "[]");
}

const server = http.createServer((req, res) => {

    const parsedUrl = parse(req.url, true);

    if(parsedUrl.pathname === "/"){

    res.writeHead(200,{
        "Content-Type":"text/html"
    });

    const html = fs.readFileSync(htmlFile,"utf8");

    res.end(html);

    }

    else if (parsedUrl.pathname === "/bugs") {

        const bugs = JSON.parse(fs.readFileSync(bugFile, "utf8"));

        res.writeHead(200, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify(bugs, null, 2));
    }

    else if (parsedUrl.pathname === "/addBug") {

        const query = parsedUrl.query;

        if (!query.title || !query.priority || !query.reporter) {

            res.writeHead(400, {
                "Content-Type": "text/plain"
            });

            res.end("Please provide title, priority and reporter.");
            return;
        }

        const bugs = JSON.parse(fs.readFileSync(bugFile, "utf8"));

        const bug = {
            id: crypto.randomUUID(),
            title: query.title,
            priority: query.priority,
            reporter: query.reporter,
            status: "Open",
            createdAt: new Date().toLocaleString()
        };

        bugs.push(bug);

        fs.writeFileSync(
            bugFile,
            JSON.stringify(bugs, null, 2)
        );

        res.writeHead(201, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            message: "Bug Added Successfully",
            bug
        }, null, 2));
    }

    else if (parsedUrl.pathname === "/updateBug") {

        const { id, status } = parsedUrl.query;

        const bugs = JSON.parse(fs.readFileSync(bugFile, "utf8"));

        const bug = bugs.find(b => b.id === id);

        if (!bug) {

            res.writeHead(404, {
                "Content-Type": "text/plain"
            });

            res.end("Bug Not Found");
            return;
        }

        bug.status = status;

        fs.writeFileSync(
            bugFile,
            JSON.stringify(bugs, null, 2)
        );

        res.end("Bug Updated Successfully");
    }

    else if (parsedUrl.pathname === "/deleteBug") {

        const { id } = parsedUrl.query;

        const bugs = JSON.parse(fs.readFileSync(bugFile, "utf8"));

        const newBugs = bugs.filter(b => b.id !== id);

        fs.writeFileSync(
            bugFile,
            JSON.stringify(newBugs, null, 2)
        );

        res.end("Bug Deleted Successfully");
    }

    else if (parsedUrl.pathname === "/system") {

        const systemInfo = {
            platform: os.platform(),
            architecture: os.arch(),
            hostname: os.hostname(),
            cpu: os.cpus()[0].model,
            totalMemory: `${(os.totalmem() / 1024 / 1024 / 1024).toFixed(2)} GB`,
            freeMemory: `${(os.freemem() / 1024 / 1024 / 1024).toFixed(2)} GB`
        };

        res.writeHead(200, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify(systemInfo, null, 2));
    }

    else {

        res.writeHead(404, {
            "Content-Type": "text/plain"
        });

        res.end("Page Not Found");
    }

});

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});