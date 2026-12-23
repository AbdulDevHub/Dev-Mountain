---
id: nestjs
title: NestJS
sidebar_label: NestJS
description: "A NestJS refresher in plain words: modules, controllers and services, what happens to a request, checking data, guards and testing."
tags: [nodejs, backend, typescript, framework]
---

import { Choose, Flow, Nest } from "@site/src/components/Diagrams"
import { RequestTrip } from "@site/src/components/Playground"
import QuickCheck from "@site/src/components/QuickCheck"

NestJS is a way to build a server with TypeScript where **everything has a set place**. Express gives you an empty room. NestJS gives you a restaurant with the jobs already named.

<Flow
  caption="Each part has one job, so you always know where to look."
  steps={[
    { title: "Request", note: "GET /users/42" },
    { value: "Controller", title: "The waiter", note: "Takes the order, brings the answer" },
    { value: "Service", title: "The kitchen", note: "Does the real work" },
    { value: "Database", title: "The pantry", note: "Where things are kept" },
  ]}
/>

## If You Only Remember Five Things

1. **Controller:** which address does what. Keep it thin.
2. **Service:** the real work. Marked with `@Injectable()`.
3. **Module:** a box that lists which controllers and services belong together.
4. **You never write `new UsersService()`.** Ask for it in the constructor, and Nest hands it to you.
5. **"Nest can't resolve dependencies"** usually means a service is missing from `providers` or `exports`.

## 1. The Three Building Blocks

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

```ts
// src/users/users.controller.ts
import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CreateUserDto } from "./create-user.dto.js";
import { UsersService } from "./users.service.js";

@Controller("users")                 // everything here starts with /users
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()                             // GET /users
  findAll() {
    return this.users.findAll();
  }

  @Get(":id")                        // GET /users/42
  findOne(@Param("id") id: string) {
    return this.users.findOne(id);
  }

  @Post()                            // POST /users
  create(@Body() data: CreateUserDto) {
    return this.users.create(data);
  }
}
```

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
    if (!user) throw new NotFoundException(`User ${id} not found`);   // becomes a 404
    return user;
  }

  create(data: CreateUserDto) {
    const user = { ...data, id: crypto.randomUUID() };
    this.users.push(user);
    return user;
  }
}
```

```ts
// src/users/users.module.ts
import { Module } from "@nestjs/common";
import { UsersController } from "./users.controller.js";
import { UsersService } from "./users.service.js";

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],           // lets other modules use it
})
export class UsersModule {}
```

**Why `.js` at the end of imports?** New projects use modern JavaScript modules, which want the name of the finished file. Older projects leave it off.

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

Pick a request and see how far it gets. **Guards run before pipes,** so a guard can't trust the data yet.

<RequestTrip />

| Part | Question it answers |
|---|---|
| **Middleware** | Anything to do with every request? |
| **Guard** | Are you allowed in? |
| **Pipe** | Is the data right, and in the right form? |
| **Interceptor** | Anything to do both before and after? |
| **Exception filter** | What do we say when it goes wrong? |

## 3. Checking the Data

A **DTO** (data transfer object) is a list of what you expect to receive.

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

Switch the checks on once, for the whole app:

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

For one value, use a ready-made pipe: `@Param("id", ParseIntPipe) id: number` turns `"42"` into `42`, or answers 400.

**Prefer Zod?** Version 12 takes it directly: `@Body({ schema: createUserSchema })`, with `StandardSchemaValidationPipe` switched on instead.

## 4. Guards: Who Gets In

```ts
// src/auth.guard.ts
import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import type { Request } from "express";

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    return Boolean(request.headers.authorization);   // false becomes a 403
  }
}
```

This only shows the shape. A real guard has to **check that the token is genuine**, usually with `@nestjs/jwt`. Throw `UnauthorizedException` to answer 401.

Put it on one route or a whole controller with `@UseGuards(AuthGuard)`.

## 5. When It Breaks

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

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "Where does the real work go: controller or service?", answer: "The service. The controller only connects addresses to it." },
    { ask: "OrdersService wants UsersService. What two things are needed?", answer: "UsersModule must export UsersService, and OrdersModule must import UsersModule." },
    { ask: "Which runs first, a guard or a pipe?", answer: "The guard. So it can't rely on checked data." },
    { ask: "You throw NotFoundException in a service. What does the visitor get?", answer: "A 404." },
    { ask: "Why not write new UsersService() yourself?", answer: "Nest shares one copy, fills in what it needs, and lets tests swap in a fake." },
  ]}
/>

## Extra Details

<details>
<summary>Starting a project, and commands</summary>

```bash
npm install -g @nestjs/cli
nest new my-api
nest generate resource users      # module, controller, service and DTOs in one go
nest generate guard auth          # or: module, controller, service, pipe, interceptor, filter
```

NestJS runs on **Express** underneath. You can swap in **Fastify** (`@nestjs/platform-fastify`) for more speed.

</details>

<details>
<summary>Interceptor: time every request</summary>

```ts
// src/timing.interceptor.ts
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { tap } from "rxjs";

@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const start = Date.now();                                        // before
    return next.handle().pipe(
      tap(() => console.log(`Took ${Date.now() - start}ms`))         // after
    );
  }
}
```

</details>

<details>
<summary>Exception filter: your own error format</summary>

```ts
// src/http-error.filter.ts
import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from "@nestjs/common";
import type { Response } from "express";

@Catch(HttpException)
export class HttpErrorFilter implements ExceptionFilter {
  catch(error: HttpException, host: ArgumentsHost) {
    const status = error.getStatus();
    host.switchToHttp().getResponse<Response>().status(status).json({
      status,
      error: error.getResponse(),        // includes which fields were wrong
      time: new Date().toISOString(),
    });
  }
}
```

</details>

<details>
<summary>Middleware, and getting the current user</summary>

```ts
// src/app.module.ts
import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import type { NextFunction, Request, Response } from "express";
import { UsersModule } from "./users/users.module.js";

function logger(req: Request, res: Response, next: NextFunction) {
  console.log(req.method, req.originalUrl);
  next();                               // carry on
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
import { createParamDecorator, ExecutionContext } from "@nestjs/common";

// Use it as: getMe(@CurrentUser() user)
export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  return context.switchToHttp().getRequest().user;    // your guard put it there
});
```

</details>

<details>
<summary>Settings and databases</summary>

```bash
npm install @nestjs/config zod
```

```ts
// src/settings.ts
import { ConfigModule } from "@nestjs/config";
import { z } from "zod";

// Add this to AppModule's imports. The app won't start if one is missing.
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
    const module = await Test.createTestingModule({ providers: [UsersService] }).compile();
    users = module.get(UsersService);
  });

  it("adds a user", () => {
    const user = users.create({ name: "Sam", email: "sam@example.com" });
    expect(users.findOne(user.id)).toEqual(user);
  });
});
```

To use a fake: `providers: [UsersService, { provide: Database, useValue: fakeDatabase }]`. To test the whole server, send real requests with `supertest`.

</details>

<details>
<summary>One copy, or one for each request?</summary>

| Scope | How many copies |
|---|---|
| Default | One, shared by everyone |
| `Scope.REQUEST` | A new one for each request |
| `Scope.TRANSIENT` | A new one for each class that asks |

Stay with the default. Anything that uses a request-scoped service becomes request-scoped too, which slows things down.

</details>

<details>
<summary>More than web requests</summary>

- **Scheduled jobs:** `@nestjs/schedule`, with `@Cron()`.
- **Live connections:** `@nestjs/websockets`.
- **GraphQL:** `@nestjs/graphql`.
- **Many small services:** `@nestjs/microservices`, over Redis, Kafka, RabbitMQ and others.

</details>

**Go deeper:** [NestJS docs](https://docs.nestjs.com), the [version 12 migration guide](https://docs.nestjs.com/migration-guide) and [Awesome Nest](https://github.com/nestjs/awesome-nestjs). To compare it with others, see [Backend Frameworks](./backend-frameworks-comparison.md).
