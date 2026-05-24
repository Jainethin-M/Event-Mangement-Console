const schemas = {
  ErrorResponse: {
    type: "object",
    description: "Standard error payload returned by the API.",
    properties: {
      error: { type: "string", example: "internal server error" },
    },
    required: ["error"],
  },
  AdminSignupRequest: {
    type: "object",
    properties: {
      username: { type: "string", minLength: 3, maxLength: 30, example: "adminuser" },
      email: { type: "string", format: "email", example: "admin@example.com" },
      password: { type: "string", minLength: 8, example: "StrongPass1" },
    },
    required: ["username", "email", "password"],
  },
  AdminLoginRequest: {
    type: "object",
    properties: {
      email: { type: "string", format: "email", example: "admin@example.com" },
      password: { type: "string", minLength: 8, example: "StrongPass1" },
    },
    required: ["email", "password"],
  },
  EventCoordinator: {
    type: "object",
    properties: {
      name: { type: "string", example: "Coordinator Name" },
      email: { type: "string", format: "email", example: "coord@example.com" },
      phone: { type: "string", example: "9876543210" },
    },
  },
  SubEvent: {
    type: "object",
    properties: {
      evName: { type: "string", example: "Hackathon" },
      evDesc: { type: "string", example: "24 hour coding round" },
    },
  },
  EventCreateRequest: {
    type: "object",
    properties: {
      eventName: { type: "string", example: "TechFest 2026" },
      eventDetails: { type: "string", example: "Annual technology event" },
      eventDate: { type: "string", format: "date-time", example: "2026-04-15T09:00:00.000Z" },
      expectedParticipantCount: { type: "number", example: 250 },
      eventCoordinators: { type: "array", items: { $ref: "#/components/schemas/EventCoordinator" } },
      eventFor: { type: "string", example: "College Students" },
      subEvents: { type: "array", items: { $ref: "#/components/schemas/SubEvent" } },
      managerPassword: { type: "string", minLength: 8, example: "ManagerPass1" },
    },
    required: ["eventName", "eventDetails", "eventDate", "managerPassword"],
  },
  EventAccessRequest: {
    type: "object",
    properties: {
      password: { type: "string", minLength: 1, example: "ManagerPass1" },
    },
    required: ["password"],
  },
  Event: {
    type: "object",
    properties: {
      _id: { type: "string", example: "67cfd7dd1c5d8dfb7d1d2f11" },
      eventName: { type: "string", example: "TechFest 2026" },
      eventDetails: { type: "string", example: "Annual technology event" },
      eventDate: { type: "string", format: "date-time" },
      expectedParticipantCount: { type: "number", example: 250 },
      eventCoordinators: { type: "array", items: { $ref: "#/components/schemas/EventCoordinator" } },
      eventFor: { type: "string", example: "College Students" },
      subEvents: { type: "array", items: { $ref: "#/components/schemas/SubEvent" } },
      createdBy: {
        oneOf: [
          { type: "string", example: "67cfd7dd1c5d8dfb7d1d2001" },
          {
            type: "object",
            properties: {
              _id: { type: "string" },
              username: { type: "string", example: "adminuser" },
            },
          },
        ],
      },
      createdAt: { type: "string", format: "date-time" },
      updatedAt: { type: "string", format: "date-time" },
    },
  },
  ParticipantRegisterRequest: {
    type: "object",
    properties: {
      name: { type: "string", example: "Student Name" },
      email: { type: "string", format: "email", example: "student@example.com" },
      college: { type: "string", example: "ABC College" },
      gender: { type: "string", enum: ["M", "F", "O"], example: "M" },
      regno: { type: "string", example: "23CS001" },
      phone: { type: "string", example: "9876543210" },
      department: { type: "string", example: "CSE" },
      eventName: { type: "string", example: "TechFest 2026" },
    },
    required: ["name", "email", "college", "gender", "phone", "department"],
  },
  Participant: {
    type: "object",
    properties: {
      _id: { type: "string", example: "67cfd7dd1c5d8dfb7d1d2f99" },
      name: { type: "string", example: "Student Name" },
      email: { type: "string", format: "email", example: "student@example.com" },
      college: { type: "string", example: "ABC College" },
      phone: { type: "string", example: "9876543210" },
      gender: { type: "string", example: "M" },
      regno: { type: "string", example: "23CS001" },
      department: { type: "string", example: "CSE" },
      participated: { type: "array", items: { type: "string" } },
      food: { type: "number", example: 1 },
      idcard: { type: "number", example: 0 },
      certificate: { type: "array", items: { type: "string" } },
      kit: { type: "number", example: 0 },
      eventID: { type: "string", example: "67cfd7dd1c5d8dfb7d1d2f11" },
      createdAt: { type: "string", format: "date-time" },
      updatedAt: { type: "string", format: "date-time" },
    },
  },
};

const endpoints = [
  {
    method: "GET",
    path: "/",
    category: "Docs",
    summary: "Landing page for backend documentation.",
    auth: "Public",
  },
  {
    method: "GET",
    path: "/docs",
    category: "Docs",
    summary: "Human-readable API reference page.",
    auth: "Public",
  },
  {
    method: "GET",
    path: "/docs/routes",
    category: "Docs",
    summary: "Route-focused documentation view.",
    auth: "Public",
  },
  {
    method: "GET",
    path: "/docs/schemas",
    category: "Docs",
    summary: "Schema reference page for request and response payloads.",
    auth: "Public",
  },
  {
    method: "GET",
    path: "/docs/openapi.json",
    category: "Docs",
    summary: "Machine-readable OpenAPI-style JSON.",
    auth: "Public",
  },
  {
    method: "GET",
    path: "/api/testing",
    category: "System",
    summary: "Simple backend connectivity check.",
    auth: "Public",
    responses: {
      "200": { description: "Connectivity confirmed." },
    },
  },
  {
    method: "POST",
    path: "/api/admin/signup",
    category: "Admin Auth",
    summary: "Create a new admin user and set an auth cookie.",
    auth: "Public",
    requestBody: { $ref: "#/components/schemas/AdminSignupRequest" },
    responses: {
      "200": { description: "User created.", schema: { type: "object", properties: { user: { type: "string" } } } },
      "400": { description: "Validation error.", schema: { $ref: "#/components/schemas/ErrorResponse" } },
      "429": { description: "Rate limited.", schema: { $ref: "#/components/schemas/ErrorResponse" } },
    },
  },
  {
    method: "POST",
    path: "/api/admin/login",
    category: "Admin Auth",
    summary: "Authenticate an admin and set the JWT cookie.",
    auth: "Public",
    requestBody: { $ref: "#/components/schemas/AdminLoginRequest" },
    responses: {
      "200": {
        description: "Login success.",
        schema: {
          type: "object",
          properties: {
            message: { type: "string" },
            user: {
              type: "object",
              properties: {
                _id: { type: "string" },
                username: { type: "string" },
                email: { type: "string" },
              },
            },
          },
        },
      },
      "401": { description: "Invalid credentials.", schema: { $ref: "#/components/schemas/ErrorResponse" } },
    },
  },
  {
    method: "POST",
    path: "/api/admin/logout",
    category: "Admin Auth",
    summary: "Clear the auth cookie.",
    auth: "Cookie",
    responses: {
      "200": { description: "Logout success." },
    },
  },
  {
    method: "GET",
    path: "/api/admin/me",
    category: "Admin Auth",
    summary: "Fetch the current admin user from the auth cookie.",
    auth: "Cookie",
    responses: {
      "200": {
        description: "Current user profile.",
        schema: {
          type: "object",
          properties: {
            _id: { type: "string" },
            username: { type: "string" },
            email: { type: "string" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
      },
      "401": { description: "Authentication required.", schema: { $ref: "#/components/schemas/ErrorResponse" } },
    },
  },
  {
    method: "POST",
    path: "/api/event/create",
    category: "Events",
    summary: "Create a new event.",
    auth: "Cookie",
    requestBody: { $ref: "#/components/schemas/EventCreateRequest" },
    responses: {
      "200": { description: "Event created." },
      "400": { description: "Validation error.", schema: { $ref: "#/components/schemas/ErrorResponse" } },
    },
  },
  {
    method: "POST",
    path: "/api/event/:evid/access",
    category: "Events",
    summary: "Verify the manager password for an event.",
    auth: "Public",
    pathParams: [
      { name: "evid", type: "string", description: "Event Mongo ObjectId." },
    ],
    requestBody: { $ref: "#/components/schemas/EventAccessRequest" },
    responses: {
      "200": { description: "Access granted." },
      "401": { description: "Invalid password.", schema: { $ref: "#/components/schemas/ErrorResponse" } },
    },
  },
  {
    method: "DELETE",
    path: "/api/event/delete/:evid",
    category: "Events",
    summary: "Delete an event owned by the authenticated admin.",
    auth: "Cookie",
    pathParams: [
      { name: "evid", type: "string", description: "Event Mongo ObjectId." },
    ],
    responses: {
      "200": { description: "Event deleted." },
      "404": { description: "Event not found.", schema: { $ref: "#/components/schemas/ErrorResponse" } },
    },
  },
  {
    method: "GET",
    path: "/api/event/allevents",
    category: "Events",
    summary: "List all events.",
    auth: "Public",
    responses: {
      "200": {
        description: "Event list.",
        schema: { type: "array", items: { $ref: "#/components/schemas/Event" } },
      },
    },
  },
  {
    method: "GET",
    path: "/api/event/:evid",
    category: "Events",
    summary: "Fetch a single event.",
    auth: "Public",
    pathParams: [
      { name: "evid", type: "string", description: "Event Mongo ObjectId." },
    ],
    responses: {
      "200": {
        description: "Event wrapper.",
        schema: {
          type: "object",
          properties: {
            event: { $ref: "#/components/schemas/Event" },
          },
        },
      },
      "404": { description: "Event not found.", schema: { $ref: "#/components/schemas/ErrorResponse" } },
    },
  },
  {
    method: "POST",
    path: "/api/participant/:evid/register",
    category: "Participants",
    summary: "Register a participant for an event.",
    auth: "Event exists",
    pathParams: [
      { name: "evid", type: "string", description: "Event Mongo ObjectId." },
    ],
    requestBody: { $ref: "#/components/schemas/ParticipantRegisterRequest" },
    responses: {
      "200": {
        description: "Participant registered.",
        schema: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            gender: { type: "string" },
            email: { type: "string" },
            regno: { type: "string" },
          },
        },
      },
      "409": { description: "Duplicate participant.", schema: { $ref: "#/components/schemas/ErrorResponse" } },
    },
  },
  {
    method: "GET",
    path: "/api/participant/:evid/show/:regno",
    category: "Participants",
    summary: "Fetch participant details by regno or participant id.",
    auth: "Event exists",
    pathParams: [
      { name: "evid", type: "string", description: "Event Mongo ObjectId." },
      { name: "regno", type: "string", description: "Participant register number or Mongo ObjectId." },
    ],
    responses: {
      "200": {
        description: "Participant summary.",
        schema: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            college: { type: "string" },
            email: { type: "string" },
            regno: { type: "string" },
            phone: { type: "string" },
          },
        },
      },
      "404": { description: "Participant not found.", schema: { $ref: "#/components/schemas/ErrorResponse" } },
    },
  },
  {
    method: "POST",
    path: "/api/event/:evid/:event/:id",
    category: "Attendance",
    summary: "Mark participation or increment counters for `kit` and `food`.",
    auth: "Event exists",
    pathParams: [
      { name: "evid", type: "string", description: "Event Mongo ObjectId." },
      { name: "event", type: "string", description: "Sub-event name, `kit`, or `food`." },
      { name: "id", type: "string", description: "Participant register number or Mongo ObjectId." },
    ],
    responses: {
      "200": {
        description: "Attendance updated.",
        schema: {
          oneOf: [
            { type: "object", properties: { added: { type: "string" } } },
            { type: "object", properties: { msg: { type: "string" } } },
            { type: "object", properties: { food: { type: "number" } } },
            { type: "object", properties: { kit: { type: "number" } } },
          ],
        },
      },
    },
  },
  {
    method: "GET",
    path: "/api/event/:evid",
    category: "Attendance",
    summary: "Validate an event for attendance flows. Shares the same path as event detail lookup.",
    auth: "Event exists",
    pathParams: [
      { name: "evid", type: "string", description: "Event Mongo ObjectId." },
    ],
    responses: {
      "200": {
        description: "Event wrapper.",
        schema: {
          type: "object",
          properties: {
            event: { $ref: "#/components/schemas/Event" },
          },
        },
      },
    },
  },
  {
    method: "GET",
    path: "/api/provider/:evid/printid/:regno",
    category: "Provider",
    summary: "Fetch full participant details for ID printing.",
    auth: "Event exists",
    pathParams: [
      { name: "evid", type: "string", description: "Event Mongo ObjectId." },
      { name: "regno", type: "string", description: "Participant register number or Mongo ObjectId." },
    ],
    responses: {
      "200": {
        description: "Participant record.",
        schema: { $ref: "#/components/schemas/Participant" },
      },
    },
  },
  {
    method: "GET",
    path: "/api/provider/:evid/event",
    category: "Provider",
    summary: "Fetch the event resolved by the event middleware.",
    auth: "Event exists",
    pathParams: [
      { name: "evid", type: "string", description: "Event Mongo ObjectId." },
    ],
    responses: {
      "200": {
        description: "Event wrapper.",
        schema: {
          type: "object",
          properties: {
            event: {
              oneOf: [
                { $ref: "#/components/schemas/Event" },
                { type: "string", example: "not found" },
              ],
            },
          },
        },
      },
    },
  },
  {
    method: "GET",
    path: "/api/provider/printcertificate/:regno",
    category: "Provider",
    summary: "Fetch participated sub-events for certificate eligibility.",
    auth: "Public",
    pathParams: [
      { name: "regno", type: "string", description: "Participant register number or Mongo ObjectId." },
    ],
    responses: {
      "200": {
        description: "Participation list.",
        schema: {
          type: "object",
          properties: {
            participated: { type: "array", items: { type: "string" } },
          },
        },
      },
    },
  },
];

const htmlEscape = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const pageShell = ({ title, description, content, extraHead = "", script = "" }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${htmlEscape(title)}</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f5efe4;
      --panel: rgba(255, 252, 245, 0.94);
      --text: #1f1b16;
      --muted: #6b6258;
      --accent: #c65d28;
      --border: #d7c7b5;
      --code: #fff7ea;
      --ok: #1f6b4f;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Georgia, "Times New Roman", serif;
      color: var(--text);
      background:
        radial-gradient(circle at top left, rgba(198, 93, 40, 0.14), transparent 28%),
        radial-gradient(circle at bottom right, rgba(31, 107, 79, 0.1), transparent 24%),
        linear-gradient(180deg, #fbf6ee 0%, var(--bg) 100%);
    }
    main {
      max-width: 1100px;
      margin: 0 auto;
      padding: 40px 20px 72px;
    }
    .hero, .panel {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 18px;
      box-shadow: 0 18px 50px rgba(31, 27, 22, 0.08);
    }
    .hero {
      padding: 32px;
      margin-bottom: 24px;
    }
    .eyebrow {
      color: var(--accent);
      font-size: 0.8rem;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      margin-bottom: 14px;
    }
    h1, h2, h3 {
      margin: 0 0 12px;
      line-height: 1.1;
    }
    p {
      margin: 0 0 14px;
      color: var(--muted);
      line-height: 1.6;
    }
    nav {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 22px;
    }
    nav a, .button {
      text-decoration: none;
      color: var(--text);
      border: 1px solid var(--border);
      background: #fffaf2;
      border-radius: 999px;
      padding: 10px 14px;
      font-size: 0.95rem;
    }
    .button.primary {
      background: var(--accent);
      border-color: var(--accent);
      color: #fff8f1;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 18px;
    }
    .panel {
      padding: 22px;
      margin-top: 18px;
    }
    .stat {
      font-size: 2rem;
      color: var(--ok);
      margin-bottom: 8px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
      font-size: 0.95rem;
    }
    th, td {
      text-align: left;
      border-bottom: 1px solid var(--border);
      padding: 12px 10px;
      vertical-align: top;
    }
    th { color: var(--muted); font-weight: 600; }
    code, pre {
      font-family: "Courier New", monospace;
      background: var(--code);
      border-radius: 10px;
    }
    code {
      padding: 2px 6px;
      border: 1px solid #f0dfc6;
    }
    pre {
      padding: 16px;
      border: 1px solid #f0dfc6;
      overflow: auto;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .chip {
      display: inline-block;
      padding: 4px 9px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: #fffaf2;
      font-size: 0.82rem;
      margin-right: 6px;
      margin-bottom: 6px;
    }
    .method {
      font-weight: 700;
      color: var(--accent);
    }
    .path {
      font-size: 1rem;
      color: var(--text);
    }
    .section-title {
      margin-top: 10px;
      margin-bottom: 8px;
    }
    .docs-toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 18px;
      align-items: end;
      margin-bottom: 20px;
    }
    .server-picker {
      min-width: 280px;
      max-width: 560px;
      flex: 1 1 420px;
    }
    .server-picker label {
      display: block;
      color: var(--text);
      font-size: 0.92rem;
      margin-bottom: 6px;
    }
    .server-picker select {
      width: 100%;
      border: 2px solid #6b7280;
      border-radius: 6px;
      background: #ffffff;
      color: #1f2937;
      padding: 11px 14px;
      font-size: 1rem;
    }
    .docs-group {
      margin-top: 30px;
      padding-top: 22px;
      border-top: 1px solid #d8d8d8;
    }
    .docs-group h2 {
      font-size: 1.9rem;
      font-weight: 500;
      margin-bottom: 16px;
    }
    .operation {
      border: 1px solid var(--op-border, #93c5fd);
      border-radius: 4px;
      background: var(--op-surface, #eff6ff);
      overflow: hidden;
      margin-bottom: 14px;
    }
    .operation + .operation {
      margin-top: 0;
    }
    .operation-summary {
      width: 100%;
      display: grid;
      grid-template-columns: 82px minmax(0, 1fr) auto auto;
      gap: 14px;
      align-items: center;
      padding: 0;
      border: 0;
      background: transparent;
      color: inherit;
      cursor: pointer;
      text-align: left;
    }
    .operation-method {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      font-family: Arial, sans-serif;
      font-weight: 700;
      letter-spacing: 0.03em;
      color: #fff;
      background: var(--op-solid, #60a5fa);
    }
    .operation-main {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      padding: 12px 0;
      min-width: 0;
    }
    .operation-path {
      font-family: "Courier New", monospace;
      font-size: 1.02rem;
      font-weight: 700;
      background: transparent;
      border: 0;
      padding: 0;
    }
    .operation-text {
      color: #243247;
      font-size: 0.98rem;
    }
    .operation-meta {
      color: #667085;
      font-size: 0.88rem;
      white-space: nowrap;
      padding-right: 8px;
    }
    .operation-caret {
      padding-right: 14px;
      font-size: 1rem;
      color: #4b5563;
      transition: transform 160ms ease;
    }
    .operation[data-open="true"] .operation-caret {
      transform: rotate(180deg);
    }
    .operation-body {
      display: none;
      background: rgba(255, 255, 255, 0.78);
      border-top: 1px solid rgba(107, 114, 128, 0.2);
      padding: 18px;
    }
    .operation[data-open="true"] .operation-body {
      display: block;
    }
    .operation-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
    }
    .detail-card {
      background: #fff;
      border: 1px solid #d7dbe2;
      border-radius: 10px;
      padding: 14px;
    }
    .detail-card h3 {
      font-size: 0.95rem;
      margin-bottom: 10px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #5b6472;
    }
    .mini-list {
      margin: 0;
      padding-left: 16px;
      color: var(--muted);
    }
    .mini-list li + li {
      margin-top: 8px;
    }
    .response-row {
      display: flex;
      gap: 10px;
      align-items: start;
      margin-bottom: 8px;
    }
    .status-pill {
      min-width: 52px;
      text-align: center;
      border-radius: 999px;
      background: #eef2ff;
      border: 1px solid #c7d2fe;
      color: #3730a3;
      padding: 4px 8px;
      font-family: "Courier New", monospace;
      font-size: 0.85rem;
    }
    .schema-browser {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 18px;
    }
    .schema-card {
      background: #fffdfa;
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px;
    }
    @media (max-width: 680px) {
      .hero, .panel { padding: 18px; }
      table, thead, tbody, tr, th, td { display: block; }
      thead { display: none; }
      td { padding: 8px 0; }
      .operation-summary {
        grid-template-columns: 1fr;
        gap: 0;
      }
      .operation-method {
        min-height: 40px;
      }
      .operation-main {
        padding: 12px 14px 8px;
      }
      .operation-meta {
        padding: 0 14px 10px;
      }
      .operation-caret {
        padding: 0 14px 12px;
      }
    }
  </style>
  ${extraHead}
</head>
<body>
  <main>
    <section class="hero">
      <div class="eyebrow">Event Backend</div>
      <h1>${htmlEscape(title)}</h1>
      <p>${htmlEscape(description)}</p>
      <nav>
        <a class="button primary" href="/docs">API Reference</a>
        <a href="/docs/routes">Routes</a>
        <a href="/docs/schemas">Schemas</a>
        <a href="/docs/openapi.json">OpenAPI JSON</a>
        <a href="/api/testing">Health Check</a>
      </nav>
    </section>
    ${content}
  </main>
  ${script}
</body>
</html>`;

const METHOD_STYLES = {
  GET: { solid: "#61affe", surface: "#ebf3fb", border: "#61affe" },
  POST: { solid: "#49cc90", surface: "#e8f6f0", border: "#49cc90" },
  PUT: { solid: "#fca130", surface: "#fbf1e6", border: "#fca130" },
  DELETE: { solid: "#f93e3e", surface: "#fae7e7", border: "#f93e3e" },
  PATCH: { solid: "#50e3c2", surface: "#e9faf6", border: "#50e3c2" },
};

const servers = [
  { label: "Current backend server", value: "__origin__" },
  { label: "Local development", value: "http://localhost:5000" },
];

const groupEndpoints = () =>
  endpoints.reduce((groups, endpoint) => {
    if (!groups[endpoint.category]) {
      groups[endpoint.category] = [];
    }
    groups[endpoint.category].push(endpoint);
    return groups;
  }, {});

const renderPathParams = (pathParams = []) => {
  if (!pathParams.length) {
    return "<p>No path parameters.</p>";
  }

  return `<ul class="mini-list">
    ${pathParams
      .map(
        (param) =>
          `<li><strong>${htmlEscape(param.name)}</strong> <code>${htmlEscape(param.type || "string")}</code> ${htmlEscape(
            param.description || ""
          )}</li>`
      )
      .join("")}
  </ul>`;
};

const renderResponses = (responses = {}) => {
  const responseEntries = Object.entries(responses);
  if (!responseEntries.length) {
    return "<p>No explicit responses documented.</p>";
  }

  return responseEntries
    .map(([status, details]) => {
      const schemaText = details.schema ? JSON.stringify(details.schema, null, 2) : "";
      return `<div class="response-row">
        <div class="status-pill">${htmlEscape(status)}</div>
        <div>
          <div>${htmlEscape(details.description || "")}</div>
          ${schemaText ? `<pre>${htmlEscape(schemaText)}</pre>` : ""}
        </div>
      </div>`;
    })
    .join("");
};

const renderOperation = (endpoint, index) => {
  const methodStyle = METHOD_STYLES[endpoint.method] || METHOD_STYLES.GET;
  const requestBody = endpoint.requestBody
    ? `<pre>${htmlEscape(JSON.stringify(endpoint.requestBody, null, 2))}</pre>`
    : "<p>No request body.</p>";

  return `<article class="operation" data-open="${index === 0 ? "true" : "false"}" style="--op-solid:${methodStyle.solid}; --op-surface:${methodStyle.surface}; --op-border:${methodStyle.border};">
    <button class="operation-summary" type="button" aria-expanded="${index === 0 ? "true" : "false"}">
      <span class="operation-method">${htmlEscape(endpoint.method)}</span>
      <span class="operation-main">
        <code class="operation-path">${htmlEscape(endpoint.path)}</code>
        <span class="operation-text">${htmlEscape(endpoint.summary)}</span>
      </span>
      <span class="operation-meta">${htmlEscape(endpoint.auth || "Public")}</span>
      <span class="operation-caret">v</span>
    </button>
    <div class="operation-body">
      <div class="operation-grid">
        <section class="detail-card">
          <h3>Path Parameters</h3>
          ${renderPathParams(endpoint.pathParams)}
        </section>
        <section class="detail-card">
          <h3>Request Body</h3>
          ${requestBody}
        </section>
        <section class="detail-card">
          <h3>Responses</h3>
          ${renderResponses(endpoint.responses)}
        </section>
      </div>
    </div>
  </article>`;
};

const renderSwaggerStyleDocs = () => {
  const grouped = groupEndpoints();

  return `<section class="panel">
    <div class="docs-toolbar">
      <div class="server-picker">
        <label for="server-select">Servers</label>
        <select id="server-select">
          ${servers
            .map(
              (server) =>
                `<option value="${htmlEscape(server.value)}">${htmlEscape(server.label)}${server.value === "__origin__" ? "" : ` - ${htmlEscape(server.value)}`}</option>`
            )
            .join("")}
        </select>
      </div>
      <div>
        <div class="chip">Swagger-style layout</div>
        <div class="chip">${endpoints.filter((item) => item.path.startsWith("/api/")).length} API operations</div>
      </div>
    </div>
    <div id="server-current" class="chip">Active server: current origin</div>
    ${Object.entries(grouped)
      .map(
        ([category, items]) => `<section class="docs-group">
          <h2>${htmlEscape(category.toLowerCase())}</h2>
          ${items.map((endpoint, index) => renderOperation(endpoint, index)).join("")}
        </section>`
      )
      .join("")}
  </section>`;
};

const renderSchemaCards = () =>
  `<section class="schema-browser">
    ${Object.entries(schemas)
      .map(
        ([name, schema]) => `<article class="schema-card">
          <h2>${htmlEscape(name)}</h2>
          <pre>${htmlEscape(JSON.stringify(schema, null, 2))}</pre>
        </article>`
      )
      .join("")}
  </section>`;

export const renderLandingPage = () =>
  pageShell({
    title: "Event API Docs",
    description: "Backend-served reference pages for the admin app, manager app, and event operations.",
    content: `<section class="grid">
      <article class="panel">
        <div class="stat">${endpoints.length}</div>
        <h2>Documented Routes</h2>
        <p>All current backend endpoints used by the frontend apps, plus documentation endpoints.</p>
      </article>
      <article class="panel">
        <div class="stat">${Object.keys(schemas).length}</div>
        <h2>Schema Entries</h2>
        <p>Shared request and response structures derived from the current controllers and Mongoose models.</p>
      </article>
      <article class="panel">
        <div class="stat">2</div>
        <h2>Frontend Clients</h2>
        <p>The docs cover the admin frontend in <code>EV-adm</code> and the event manager frontend in <code>EV-mng</code>.</p>
      </article>
    </section>
    <section class="panel">
      <h2>What this backend now serves</h2>
      <p>Use the links above to browse route docs, schema docs, or fetch the JSON spec. These pages are served directly by Express and do not depend on a separate frontend build.</p>
    </section>`,
  });

export const renderRoutesPage = () =>
  pageShell({
    title: "Route Reference",
    description: "Current Express routes grouped into a readable backend reference.",
    content: renderSwaggerStyleDocs(),
    script: `<script>
      (function () {
        const operations = document.querySelectorAll('.operation');
        operations.forEach((operation) => {
          const button = operation.querySelector('.operation-summary');
          button.addEventListener('click', function () {
            const isOpen = operation.getAttribute('data-open') === 'true';
            operation.setAttribute('data-open', String(!isOpen));
            button.setAttribute('aria-expanded', String(!isOpen));
          });
        });

        const serverSelect = document.getElementById('server-select');
        const currentLabel = document.getElementById('server-current');
        const updateServer = function () {
          const rawValue = serverSelect.value;
          const value = rawValue === '__origin__' ? window.location.origin : rawValue;
          currentLabel.textContent = 'Active server: ' + value;
        };

        serverSelect.addEventListener('change', updateServer);
        updateServer();
      }());
    </script>`,
  });

export const renderSchemasPage = () =>
  pageShell({
    title: "Schema Reference",
    description: "Request and response shapes documented from the current code paths and models.",
    content: renderSchemaCards(),
  });

export const renderDocsPage = renderRoutesPage;

export const getApiDocs = () => ({
  info: {
    title: "Event Backend API",
    version: "1.0.0",
    description: "Express API used by the admin and event manager frontends.",
  },
  components: {
    schemas,
  },
  endpoints,
});

export const getOpenApiSpec = (origin = "http://localhost") => {
  const paths = {};

  for (const endpoint of endpoints.filter((item) => item.path.startsWith("/api/"))) {
    const openApiPath = endpoint.path.replace(/:([A-Za-z0-9_]+)/g, "{$1}");
    const method = endpoint.method.toLowerCase();

    if (!paths[openApiPath]) {
      paths[openApiPath] = {};
    }

    paths[openApiPath][method] = {
      summary: endpoint.summary,
      tags: [endpoint.category],
      parameters: (endpoint.pathParams || []).map((param) => ({
        in: "path",
        name: param.name,
        required: true,
        schema: { type: param.type || "string" },
        description: param.description,
      })),
      requestBody: endpoint.requestBody
        ? {
            required: true,
            content: {
              "application/json": {
                schema: endpoint.requestBody,
              },
            },
          }
        : undefined,
      responses: Object.fromEntries(
        Object.entries(endpoint.responses || {}).map(([status, details]) => [
          status,
          {
            description: details.description || "",
            content: details.schema
              ? {
                  "application/json": {
                    schema: details.schema,
                  },
                }
              : undefined,
          },
        ])
      ),
    };
  }

  return {
    openapi: "3.0.0",
    info: {
      title: "Event Backend API",
      version: "1.0.0",
      description: "OpenAPI-style export generated from the backend docs registry.",
    },
    servers: [{ url: origin }],
    paths,
    components: {
      schemas,
    },
  };
};
