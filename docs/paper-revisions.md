# Paper revisions for Step 1

Apply these replacements to the editable manuscript. This package does not alter the uploaded PDF. The text describes the selected plan, not a completed application.

## Chapter 3 – Technologies Used

SorSU Eventify is planned as a web-based application with a separate frontend and backend. Next.js, React, and TypeScript will be used to develop the user interface. Tailwind CSS will support responsive page layouts and styling. Laravel, a PHP framework, will handle authentication, authorization, input validation, event management, registration processing, and attendance recording. MySQL will store the related application records. The frontend will communicate with Laravel through HTTP endpoints returning JSON responses. Laravel Sanctum's SPA authentication will be used to connect the first-party frontend to Laravel's session authentication and CSRF protection.

| Technology | Planned purpose |
| --- | --- |
| Next.js / React | Application pages, navigation, forms, and dashboards |
| TypeScript | Typed frontend application code |
| Tailwind CSS | Responsive interface styling |
| PHP / Laravel | Server-side logic, authorization, validation, and endpoints |
| MySQL | Relational storage for users, categories, events, registrations, and attendance |
| Laravel Sanctum | First-party session authentication between frontend and backend |
| Git | Version control and collaboration |
| Web browser | Access to the deployed application |

Dependency files identify Laravel 13 and Next.js 16 in the current source snapshot. The final documentation should record the versions actually installed and deployed.

## Chapter 4 – Frontend Development

The frontend will be developed using Next.js, React, TypeScript, and Tailwind CSS. It will provide student event discovery, account forms, My Events, organizer management pages, and administrator pages. The interface will display information returned by Laravel and show validation errors and workflow status messages. Layouts will be designed for desktop and mobile browser use.

## Chapter 4 – Backend Development

Laravel will provide the server-side functionality through application endpoints. These endpoints will process authentication, enforce role and event-ownership permissions, validate inputs, manage event records, enforce registration rules, and record attendance. Laravel will remain the authority for business rules even when the frontend performs preliminary form validation.

## Chapter 4 – Database Development

MySQL will store user accounts, categories, events, registrations, and attendance records. Laravel migrations will define the schema and constraints, while Eloquent models will represent relationships. Registration and attendance records will be linked through foreign keys and unique constraints to prevent duplicate records.

## Chapter 4 – Integration and Deployment

The Next.js frontend will communicate with the Laravel backend through HTTP requests. Authentication configuration will include session cookies, CSRF protection, and permitted frontend origins. Deployment will provide compatible frontend and PHP runtimes, a persistent MySQL database, and persistent banner storage. The complete workflow will be verified on the deployed application before completed functionality is reported in the paper.

## Consistency edits elsewhere

- Replace Bootstrap references with Tailwind CSS where they describe the selected implementation.
- Replace Blade-interface assumptions with Next.js interface descriptions.
- Keep MySQL as the target database; do not claim it is connected until verified.
- Describe registration, authentication, reporting, and attendance as planned until implemented.
- Update Chapter 5 only after actual implementation and demonstration.
- Do not invent existing-campus observations, deployment results, user feedback, or measured benefits.
- Preserve the Final-only status of the approved emerging-technology requirement.
