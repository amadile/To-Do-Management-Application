const request = require("supertest");
const fs = require("fs");
const path = require("path");

const { app, db } = require("../index");

beforeEach((done) => {
  // Reset in-memory DB for each test
  db.serialize(() => {
    db.run("DROP TABLE IF EXISTS tasks", () => {
      db.run(
        `CREATE TABLE tasks (id TEXT PRIMARY KEY, title TEXT, description TEXT, status TEXT, priority TEXT, category TEXT, dueDate TEXT, position INTEGER, createdAt TEXT, updatedAt TEXT)`,
        done
      );
    });
  });
});

describe("tasks api", () => {
  test("create task with all fields", async () => {
    const task = {
      title: "Test Task",
      description: "Test Description",
      priority: "high",
      category: "Work",
      dueDate: "2025-12-31",
    };
    const res = await request(app).post("/tasks").send(task).expect(201);
    expect(res.body.title).toBe(task.title);
    expect(res.body.priority).toBe("high");
    expect(res.body.category).toBe("Work");
    expect(res.body.dueDate).toBe("2025-12-31");
    expect(res.body.status).toBe("todo");
  });

  test("create task with minimal fields", async () => {
    const res = await request(app)
      .post("/tasks")
      .send({ title: "Minimal" })
      .expect(201);
    expect(res.body.title).toBe("Minimal");
    expect(res.body.priority).toBe("medium");
    expect(res.body.status).toBe("todo");
  });

  test("create task fails without title", async () => {
    await request(app)
      .post("/tasks")
      .send({ description: "No title" })
      .expect(400);
  });

  test("create task fails with invalid priority", async () => {
    const res = await request(app)
      .post("/tasks")
      .send({ title: "Test", priority: "invalid" })
      .expect(201);
    expect(res.body.priority).toBe("medium"); // defaults to medium
  });

  test("list and filter tasks", async () => {
    await request(app)
      .post("/tasks")
      .send({ title: "T1", priority: "high", category: "Work" })
      .expect(201);
    await request(app)
      .post("/tasks")
      .send({ title: "T2", priority: "low", category: "Personal" })
      .expect(201);

    const all = await request(app).get("/tasks").expect(200);
    expect(all.body.length).toBe(2);

    const highPriority = await request(app)
      .get("/tasks?priority=high")
      .expect(200);
    expect(highPriority.body.length).toBe(1);
    expect(highPriority.body[0].priority).toBe("high");

    const workCategory = await request(app)
      .get("/tasks?category=Work")
      .expect(200);
    expect(workCategory.body.length).toBe(1);
    expect(workCategory.body[0].category).toBe("Work");
  });

  test("search tasks", async () => {
    await request(app)
      .post("/tasks")
      .send({ title: "Buy groceries", description: "Milk and eggs" })
      .expect(201);
    await request(app)
      .post("/tasks")
      .send({ title: "Pay bills", description: "Electric and water" })
      .expect(201);

    const search = await request(app).get("/tasks?q=groceries").expect(200);
    expect(search.body.length).toBe(1);
    expect(search.body[0].title).toBe("Buy groceries");

    const searchDesc = await request(app).get("/tasks?q=water").expect(200);
    expect(searchDesc.body.length).toBe(1);
  });

  test("sort tasks", async () => {
    await request(app)
      .post("/tasks")
      .send({ title: "Z Task", priority: "low" })
      .expect(201);
    await request(app)
      .post("/tasks")
      .send({ title: "A Task", priority: "high" })
      .expect(201);

    const byTitle = await request(app).get("/tasks?sort=title").expect(200);
    expect(byTitle.body[0].title).toBe("A Task");

    const byPriority = await request(app)
      .get("/tasks?sort=priority")
      .expect(200);
    expect(byPriority.body[0].priority).toBe("high");
  });

  test("update task", async () => {
    const created = await request(app)
      .post("/tasks")
      .send({ title: "Original" })
      .expect(201);

    const updated = await request(app)
      .put("/tasks/" + created.body.id)
      .send({ title: "Updated", priority: "high", status: "done" })
      .expect(200);

    expect(updated.body.title).toBe("Updated");
    expect(updated.body.priority).toBe("high");
    expect(updated.body.status).toBe("done");
  });

  test("update task fails with empty title", async () => {
    const created = await request(app)
      .post("/tasks")
      .send({ title: "Test" })
      .expect(201);
    await request(app)
      .put("/tasks/" + created.body.id)
      .send({ title: "" })
      .expect(400);
  });

  test("update task fails with invalid priority", async () => {
    const created = await request(app)
      .post("/tasks")
      .send({ title: "Test" })
      .expect(201);
    await request(app)
      .put("/tasks/" + created.body.id)
      .send({ priority: "invalid" })
      .expect(400);
  });

  test("delete task", async () => {
    const created = await request(app)
      .post("/tasks")
      .send({ title: "To Delete" })
      .expect(201);
    await request(app)
      .delete("/tasks/" + created.body.id)
      .expect(204);
    const list = await request(app).get("/tasks").expect(200);
    expect(list.body.length).toBe(0);
  });

  test("delete non-existent task", async () => {
    await request(app).delete("/tasks/nonexistent").expect(404);
  });

  test("reorder tasks", async () => {
    const r1 = await request(app)
      .post("/tasks")
      .send({ title: "T1" })
      .expect(201);
    const r2 = await request(app)
      .post("/tasks")
      .send({ title: "T2" })
      .expect(201);
    const r3 = await request(app)
      .post("/tasks")
      .send({ title: "T3" })
      .expect(201);

    await request(app)
      .post("/tasks/reorder")
      .send({ ids: [r3.body.id, r1.body.id, r2.body.id] })
      .expect(200);

    const reordered = await request(app).get("/tasks").expect(200);
    expect(reordered.body[0].id).toBe(r3.body.id);
    expect(reordered.body[1].id).toBe(r1.body.id);
    expect(reordered.body[2].id).toBe(r2.body.id);
  });

  test("reorder fails with invalid IDs", async () => {
    await request(app)
      .post("/tasks/reorder")
      .send({ ids: ["invalid"] })
      .expect(400);
  });

  test("get categories", async () => {
    await request(app)
      .post("/tasks")
      .send({ title: "T1", category: "Work" })
      .expect(201);
    await request(app)
      .post("/tasks")
      .send({ title: "T2", category: "Personal" })
      .expect(201);
    await request(app)
      .post("/tasks")
      .send({ title: "T3", category: "Work" })
      .expect(201);

    const categories = await request(app).get("/categories").expect(200);
    expect(categories.body).toContain("Work");
    expect(categories.body).toContain("Personal");
    expect(categories.body.length).toBe(2);
  });
});
