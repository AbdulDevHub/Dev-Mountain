---
id: nestjs
title: NestJS
sidebar_label: NestJS
description: "A NestJS refresher in plain words: modules, controllers and services, what happens to a request, checking data, guards and testing."
tags: [nodejs, backend, typescript, framework]
---

import { Choose, Flow, Nest } from "@site/src/components/Diagrams"
import { RequestFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

NestJS is a way to build a server with TypeScript where **everything has a set place**. Express gives you an empty room, while NestJS gives you a restaurant with the jobs already named.

Stuck on an error? Go to [When It Breaks](#5-when-it-breaks).

<Flow
  play
  caption="Each part has one job, so you always know where to look."
  steps={[
    { title: "Request", note: "GET /users/42" },
    { value: "Controller", title: "The waiter", note: "Takes the order, brings the answer" },
    { value: "Service", title: "The kitchen", note: "Does the real work" },
    { value: "Database", title: "The pantry", note: "Where things are kept" },
  ]}
/>

## If You Only Remember Five Things

1. **A controller** says which address does what, and stays thin.
2. **A service** does the real work, and is marked with `@Injectable()`.
3. **A module** is a box that lists which controllers and services belong together.
4. **You never write `new UsersService()`.** Ask for it in the constructor, and Nest hands it to you.
5. **"Nest can't resolve dependencies"** usually means a service is missing from `providers` or `exports`.

## 1. The Three Building Blocks

<div className="lead">

Every feature has a controller for the addresses, a service for the work, and a module that ties them together.

</div>

<Nest
  caption="A module is a department. Other departments can only use what it exports."
  boxes={[
    { label: "AppModule", note: "the whole app", row: true, inside: [
      { label: "UsersModule", on: true, inside: [
        { label: "UsersController" },
        { label: "UsersService", note: "exported" },
      ] },
      { label: "OrdersModule", note: "imports UsersModule", inside: [
        { label: "OrdersController" },
        { label: "OrdersService", note: "can use UsersService" },
      ] },
    ] },
  ]}
/>

**The controller** connects addresses to the service:

```ts
// src/users/users.controller.ts
import {
  Body, Controller, Get, Param, Post,
} from "@nestjs/common";
import { CreateUserDto } from "./create-user.dto.js";
import { UsersService } from "./users.service.js";

@Controller("users")  // everything here starts with /users
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()              // GET /users
  findAll() {
    return this.users.findAll();
  }

  @Get(":id")         // GET /users/42
  findOne(@Param("id") id: string) {
    return this.users.findOne(id);
  }

  @Post()             // POST /users
  create(@Body() data: CreateUserDto) {
    return this.users.create(data);
  }
}
```

**The service** does the work, and knows nothing about addresses:

```ts
// src/users/users.service.ts
import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateUserDto } from "./create-user.dto.js";

type User = CreateUserDto & { id: string };

@Injectable()
export class UsersService {
  private users: User[] = [];

  findAll() {
    return this.users;
  }

  findOne(id: string) {
    const user = this.users.find((u) => u.id === id);
    // becomes a 404
    if (!user) throw new NotFoundException(`No user ${id}`);
    return user;
  }

  create(data: CreateUserDto) {
    const user = { ...data, id: crypto.randomUUID() };
    this.users.push(user);
    return user;
  }
}
```

**The module** lists what belongs together:

```ts
// src/users/users.module.ts
import { Module } from "@nestjs/common";
import { UsersController } from "./users.controller.js";
import { UsersService } from "./users.service.js";

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],  // lets other modules use it
})
export class UsersModule {}
```

**Why `.js` at the end of imports?** New projects use modern JavaScript modules, which want the name of the finished file, while older projects leave it off.

### Dependency Injection, in One Picture

<Flow
  caption="You say what you need, and it arrives ready. In a test, you can hand over a fake one instead."
  steps={[
    { title: "Controller asks", note: "constructor(users: UsersService)" },
    { title: "Nest looks", note: "Is it in providers?" },
    { title: "Nest makes one", note: "And shares that same one" },
    { title: "Controller uses it", note: "this.users.findAll()" },
  ]}
/>

## 2. What Happens to a Request?

<div className="lead">

Every request goes through the same checks in the same order. If one says no, your code never runs.

</div>

<RequestFilm />

**Guards run before pipes,** so a guard can't trust the data yet. When a request is stopped, an **exception filter** turns the error into a tidy answer.

| Part | Question it answers |
|---|---|
| **Middleware** | Anything to do with every request? |
| **Guard** | Are you allowed in? |
| **Pipe** | Is the data right, and in the right form? |
| **Interceptor** | Anything to do both before and after? |
| **Exception filter** | What do we say when it goes wrong? |

## 3. Checking the Data

<div className="lead">

List what you expect to receive in a **DTO** (data transfer object), and Nest turns away anything that doesn't fit.

</div>

```bash
npm install class-validator class-transformer
```

```ts
// src/users/create-user.dto.ts
import { IsEmail, IsString, MinLength } from "class-validator";

export class CreateUserDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsEmail()
  email: string;
}
```

Then switch the checks on once, for the whole app. **Without this, the DTO's rules do nothing:**

```ts
// src/main.ts
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

const app = await NestFactory.create(AppModule);
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,        // drop anything not on the list
    transform: true,        // turn plain data into the class
  })
);
await app.listen(process.env.PORT ?? 3000);
```

- **For one value,** use a ready-made pipe. `@Param("id", ParseIntPipe) id: number` turns `"42"` into `42`, or answers 400.
- **Prefer Zod?** Version 12 takes it directly with `@Body({ schema: createUserSchema })`, and `StandardSchemaValidationPipe` switched on instead.

## 4. Guards: Who Gets In

<div className="lead">

A guard answers one question: is this person allowed in? It gives back `true` or `false`.

</div>

```ts
// src/auth.guard.ts
import {
  CanActivate, ExecutionContext, Injectable,
} from "@nestjs/common";
import type { Request } from "express";

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    return Boolean(request.headers.authorization);
  }
}
```

- **Put it on** one route or a whole controller with `@UseGuards(AuthGuard)`.
- **`false` becomes a 403.** To answer 401 instead, throw `UnauthorizedException`.
- **This only shows the shape.** A real guard has to check that the token is genuine, usually with `@nestjs/jwt`.

## 5. When It Breaks

<div className="lead">

Most problems come from a missing line in a module, or from a check that was never switched on.

</div>

<Choose
  caption="Match the symptom."
  rows={[
    { when: "\"Nest can't resolve dependencies\"", pick: "Check providers, exports and imports", why: "The service's module must export it, and yours must import that module" },
    { when: "404 on a route you wrote", pick: "Is its module in AppModule's imports?" },
    { when: "Bad data gets through", pick: "Switch on ValidationPipe", why: "Without it, the DTO's rules do nothing" },
    { when: "Two services need each other", pick: "Move the shared part to a third", why: "forwardRef() works, but hides the problem" },
    { when: "Passwords show up in answers", pick: "@Exclude() and ClassSerializerInterceptor", why: "Only works if you return class instances" },
    { when: "A global guard can't use a service", pick: "Register it with APP_GUARD in a module" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Where does the real work go: controller or service?", answer: "The service. The controller only connects addresses to it." },
    { ask: "OrdersService wants UsersService. What two things are needed?", answer: "UsersModule must export UsersService, and OrdersModule must import UsersModule." },
    { ask: "Which runs first, a guard or a pipe?", answer: "The guard, so it can't rely on the data being checked yet." },
    { ask: "You throw NotFoundException in a service. What does the visitor get?", answer: "A 404. Nest turns the exception into the right answer for you." },
    { ask: "Why not write new UsersService() yourself?", answer: "Nest shares one copy, fills in what it needs, and lets tests swap in a fake." },
  ]}
/>

## Extra Details

<details>
<summary>Starting a Project, and Commands</summary>

```bash
npm install -g @nestjs/cli
nest new my-api
nest generate resource users   # module, controller, service, DTOs
nest generate guard auth       # one piece
```

The pieces you can generate are `module`, `controller`, `service`, `guard`, `pipe`, `interceptor` and `filter`.

NestJS runs on **Express** underneath. You can swap in **Fastify** (`@nestjs/platform-fastify`) for more speed.

</details>

<details>
<summary>Interceptor: Time Every Request</summary>

```ts
// src/timing.interceptor.ts
import {
  CallHandler, ExecutionContext, Injectable, NestInterceptor,
} from "@nestjs/common";
import { tap } from "rxjs";

@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const start = Date.now();     // before
    return next.handle().pipe(    // after
      tap(() => console.log(`Took ${Date.now() - start}ms`))
    );
  }
}
```

</details>

<details>
<summary>Exception Filter: Your Own Error Format</summary>

```ts
// src/http-error.filter.ts
import {
  ArgumentsHost, Catch, ExceptionFilter, HttpException,
} from "@nestjs/common";
import type { Response } from "express";

@Catch(HttpException)
export class HttpErrorFilter implements ExceptionFilter {
  catch(error: HttpException, host: ArgumentsHost) {
    const status = error.getStatus();
    const response = host.switchToHttp().getResponse<Response>();
    response.status(status).json({
      status,
      error: error.getResponse(),  // includes which fields were wrong
      time: new Date().toISOString(),
    });
  }
}
```

</details>

<details>
<summary>Middleware, and Getting the Current User</summary>

```ts
// src/app.module.ts
import {
  MiddlewareConsumer, Module, NestModule,
} from "@nestjs/common";
import type { NextFunction, Request, Response } from "express";
import { UsersModule } from "./users/users.module.js";

function logger(req: Request, res: Response, next: NextFunction) {
  console.log(req.method, req.originalUrl);
  next();  // carry on
}

@Module({ imports: [UsersModule] })
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(logger).forRoutes("*path");
  }
}
```

```ts
// src/current-user.decorator.ts
import {
  createParamDecorator, ExecutionContext,
} from "@nestjs/common";

// Use it as: getMe(@CurrentUser() user)
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    // your guard put it there
    context.switchToHttp().getRequest().user,
);
```

</details>

<details>
<summary>Settings and Databases</summary>

```bash
npm install @nestjs/config zod
```

```ts
// src/settings.ts
import { ConfigModule } from "@nestjs/config";
import { z } from "zod";

// Add this to AppModule's imports.
// The app won't start if one is missing.
export const Settings = ConfigModule.forRoot({
  isGlobal: true,
  validationSchema: z.object({
    DATABASE_URL: z.string(),
    PORT: z.coerce.number().default(3000),
  }),
});
```

| Database tool | Good to know |
|---|---|
| **TypeORM** | Tables written as classes. Has its own Nest package |
| **Prisma** | Very good types. You wrap it in a small service |
| **Mongoose** | For MongoDB |

With TypeORM, put `TypeOrmModule.forFeature([User])` in the module's imports, then ask for it with `@InjectRepository(User) private users: Repository<User>`.

**Three things to get right:**

- **Turn `synchronize` off for the real site.** It changes your tables by itself, and can delete data. Use **migrations** instead: small files that say what changed, in order. Never edit or delete one that already ran.
- **Two changes that belong together go in a transaction,** such as taking money from one account and adding it to another. Either both happen or neither does.
- **Never save a password as text.** Save a hash made with **argon2** or **bcrypt**, and leave it out of every answer you send.

</details>

<details>
<summary>Testing</summary>

New projects use **Vitest**. Older ones use Jest. The test looks the same.

```ts
// src/users/users.service.spec.ts
import { Test } from "@nestjs/testing";
import { beforeEach, describe, expect, it } from "vitest";
import { UsersService } from "./users.service.js";

describe("UsersService", () => {
  let users: UsersService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [UsersService],
    }).compile();
    users = module.get(UsersService);
  });

  it("adds a user", () => {
    const user = users.create({
      name: "Sam",
      email: "sam@example.com",
    });
    expect(users.findOne(user.id)).toEqual(user);
  });
});
```

To use a fake: `providers: [UsersService, { provide: Database, useValue: fakeDatabase }]`. To test the whole server, send real requests with `supertest`.

</details>

<details>
<summary>One Copy, or One for Each Request?</summary>

| Scope | How many copies |
|---|---|
| Default | One, shared by everyone |
| `Scope.REQUEST` | A new one for each request |
| `Scope.TRANSIENT` | A new one for each class that asks |

Stay with the default. Anything that uses a request-scoped service becomes request-scoped too, which slows things down.

</details>

<details>
<summary>More Than Web Requests</summary>

- **Scheduled jobs:** `@nestjs/schedule`, with `@Cron()`.
- **Live connections:** `@nestjs/websockets`.
- **GraphQL:** `@nestjs/graphql`.
- **Many small services:** `@nestjs/microservices`, over Redis, Kafka, RabbitMQ and others.

</details>

**Go deeper:** [NestJS docs](https://docs.nestjs.com), the [version 12 migration guide](https://docs.nestjs.com/migration-guide) and [Awesome Nest](https://github.com/nestjs/awesome-nestjs). To compare it with others, see [Backend Frameworks](./backend-frameworks-comparison.md).

**Watch it explained:** [Learn NestJS](https://www.youtube.com/watch?v=sFnAHC9lLaw) (freeCodeCamp.org, 14 hours, 2024). Logins start at 2:43:00, and migrations at 4:44:00.
