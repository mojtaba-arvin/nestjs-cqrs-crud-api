# Customer Service Project

This project is related to **Customer Service**, which includes API endpoints using Nestjs in CQRS pattern and PostgreSQL database to manage customer and event data.

## Getting Started

### Prerequisites

- Docker
- Docker Compose

### Setup Instructions

1. **Setup ‍‍‍.env**

```bash
 cp .env.example .env
```

2. **Run**

```bash
 docker-compose up --build
```

3. **Access Swagger UI**

```bash
http://localhost:3000/api
```

### Notes:

- Terminus healthcheck is available via the `/health` endpoint.
- `Jest` tests are run using `docker-compose -f docker-compose.test.yml up --build`.
- The database schema is located at `customer-service/prisma/schema.prisma`.
- Custom `IAppLogger` was injected via NestJS dependency injection.
- Sensitive customer data was masked in logs.
- Global `ResponseInterceptor` was used to format API responses consistently.
- Global `HttpExceptionFilter` handled and formatted exceptions across the app.
- Ensured at least one field is present in update requests using `PipeTransform`.
- A paginated response `DTO` was defined to include metadata.

## The project structure:

```markdown
.
├── customer-service
│ ├── dist
│ ├── package.json
│ ├── prisma
│ │ ├── migrations
│ │ └── schema.prisma
│ ├── test
│ │ ├── mocks
│ │ └── setup
│ └── src
│ ├── main.ts
│ ├── app.module.ts
│ ├── common
│ │ ├── exceptions
│ │ ├── filters
│ │ ├── interceptors
│ │ ├── logger
│ │ ├── utils
│ │ └── validations
│ ├── domain
│ │ └── customer
│ │ └── events
│ ├── application
│ │ ├── command
│ │ ├── handlers
│ │ ├── queries
│ │ └── services
│ ├── interface
│ │ ├── controllers
│ │ ├── docs
│ │ ├── dtos
│ │ └── pipes
│ └── infrastructure
│ ├── health
│ ├── prisma
│ └── repositories
├── docker-compose.yml
├── Dockerfile
└── README.md
```

# CRUD Code Test

Please read each note very carefully!
Feel free to add/change the project structure to a clean architecture to your view.
and if you are not able to work on the FrontEnd project, you can add a Swagger UI
in a new Front project.

Create a simple CRUD application with [NestJS](https://nestjs.com/) that implements the below model:

```
Customer {
	FirstName
	LastName
	DateOfBirth
	PhoneNumber
	Email
	BankAccountNumber
}
```

Create a NestJS template project

## Practices and patterns:

- [TDD](https://en.wikipedia.org/wiki/Test-driven_development)
- [BDD](https://en.wikipedia.org/wiki/Behavior-driven_development)
- [DDD](https://en.wikipedia.org/wiki/Domain-driven_design)
- [Clean architecture](https://dev.to/dipakahirav/modern-api-development-with-nodejs-express-and-typescript-using-clean-architecture-1m77)
- [CQRS](https://en.wikipedia.org/wiki/Command%E2%80%93query_separation#Command_query_responsibility_separation) pattern ([Event sourcing](https://en.wikipedia.org/wiki/Domain-driven_design#Event_sourcing)).
- Clean git commits that show your work progress, each commit must provide your decision-making process for each change or selection.

### Validations

- During Create; validate the phone number to be a valid _mobile_ number only (Please use [Google LibPhoneNumber](https://github.com/google/libphonenumber) to validate number at the backend).

- A Valid email and a valid bank account number must be checked before submitting the form.

- Customers must be unique in the database: By `Firstname`, `Lastname`, and `DateOfBirth`.

- Email must be unique in the database.

### Storage

- Store the phone number in a database with minimized space storage (choose `varchar`/`string`, or `ulong` whichever store less space).

### Delivery

- Please clone this repository in a new GitHub repository in private mode and share with ID: `mason-chase` in private mode on github.com, make sure you do not erase my commits and then create a [pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests) (code review).

## Nice to do:

- Front-end Web (React)
- Docker-compose project that loads the database service automatically, which `docker-compose up`
