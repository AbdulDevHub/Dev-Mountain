---
id: processes-and-pipes
title: "Processes and Pipes: Systems Programming in C"
sidebar_label: Processes and Pipes
description: "What happens when Linux runs a program: fork, exec, wait, files, pipes, signals and sockets, with short C examples."
tags: [c, linux, systems-programming, processes, sockets]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

When you type `ls | grep notes`, your shell starts two programs, joins them with a pipe and waits for them to finish. This page shows how, in C, on Linux or macOS.

A **program** is a recipe, and a **process** is someone cooking it. Two people can cook from the same recipe, each with their own bowls.

## If You Only Remember Five Things

1. **`fork` makes a copy of the running process,** and both carry on from the same line.
2. **`exec` replaces the process with another program,** so it doesn't come back.
3. **`wait` for your children,** or they become zombies.
4. **Everything is a file:** real files, pipes, the keyboard and network connections all have a number you read from and write to.
5. **Close the pipe ends you don't use,** or the reader waits forever.

New to C? Start with [C Pointers](../programming-languages/c-pointers.md).

## 1. Starting Another Program

<div className="lead">

To run a program, a process copies itself with `fork`, and the copy turns into the new program with `exec`.

</div>

<Flow
  play
  caption="How a shell runs every command."
  steps={[
    { title: "fork", note: "Now there are two of us" },
    { title: "Child: exec", note: "Become the new program" },
    { title: "Parent: wait", note: "Until the child finishes" },
    { title: "Read its exit code", note: "0 means fine" },
  ]}
/>

```c
#include <stdio.h>
#include <stdlib.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    pid_t pid = fork();
    if (pid < 0) {
        perror("fork");        // says what went wrong
        exit(1);
    }
    if (pid == 0) {            // 0 means: I'm the child
        execlp("ls", "ls", "-l", NULL);
        perror("exec");        // only gets here if exec failed
        exit(127);
    }
    int status;
    waitpid(pid, &status, 0);  // I'm the parent
    if (WIFEXITED(status)) {
        printf("child finished with %d\n", WEXITSTATUS(status));
    }
    return 0;
}
```

- **After `fork`, memory is separate.** If the child changes a variable, the parent doesn't see it.
- **You can't know who runs first.**
- **A zombie** is a finished child that nobody waited for. **An orphan** is a child whose parent finished first, and the system adopts it.

## 2. Files Are Numbers

<div className="lead">

Opening a file gives you a small number, called a **file descriptor**. You read from and write to that number.

</div>

Three are open from the start:

| Number | Name | Usually |
|---|---|---|
| 0 | `stdin` | The keyboard |
| 1 | `stdout` | The screen |
| 2 | `stderr` | The screen, for errors |

`dup2(fd, 1)` says "from now on, 1 means this file instead". That's how `ls > out.txt` works. The shell does it between `fork` and `exec`, and `ls` never notices.

<Choose
  caption="There are two sets of functions. Which one do I use?"
  rows={[
    { when: "Ordinary files and text", pick: "fopen, fgets, fprintf", why: "Easier, and they collect small writes" },
    { when: "Pipes, sockets, redirecting", pick: "open, read, write", why: "Direct to the system" },
  ]}
/>

**`read` and `write` can do less than you asked,** so always check what they return. 0 from `read` means the end, and -1 means an error.

## 3. Pipes

<div className="lead">

A pipe is a tube with two ends. You write into `fd[1]` and read from `fd[0]`.

</div>

This is `ls | wc -l`:

```c
#include <stdio.h>
#include <stdlib.h>
#include <sys/wait.h>
#include <unistd.h>

int main(void) {
    int fd[2];
    if (pipe(fd) == -1) { perror("pipe"); exit(1); }

    if (fork() == 0) {               // first child: ls
        dup2(fd[1], STDOUT_FILENO);  // output goes into the pipe
        close(fd[0]); close(fd[1]);
        execlp("ls", "ls", NULL);
        exit(127);
    }
    if (fork() == 0) {               // second child: wc
        dup2(fd[0], STDIN_FILENO);   // input comes from the pipe
        close(fd[0]); close(fd[1]);
        execlp("wc", "wc", "-l", NULL);
        exit(127);
    }
    // the parent uses neither end
    close(fd[0]); close(fd[1]);
    while (wait(NULL) > 0) { }
    return 0;
}
```

**The classic bug:** a reader only sees "the end" when **every** copy of the write end is closed. `fork` copies them, so one forgotten `close` makes it wait forever.

## 4. Signals

<div className="lead">

A signal is a tap on the shoulder from the system or another program, such as Ctrl+C.

</div>

<div className="stack">

| Signal | Sent by | Default |
|---|---|---|
| `SIGINT` | Ctrl+C | Stop |
| `SIGTERM` | `kill 1234` | Stop, politely |
| `SIGKILL` | `kill -9 1234` | Stop now. Can't be caught, so nothing gets cleaned up. |
| `SIGSEGV` | Touching memory that isn't yours | Crash |
| `SIGCHLD` | A child finished | Ignored |

</div>

```c
#include <signal.h>
#include <stdio.h>
#include <unistd.h>

static volatile sig_atomic_t stop = 0;

// do as little as possible in here
static void on_signal(int sig) { (void)sig; stop = 1; }

int main(void) {
    struct sigaction action = {0};
    action.sa_handler = on_signal;
    sigaction(SIGINT, &action, NULL);
    while (!stop) pause();  // sleep until a signal arrives
    printf("cleaning up\n");
    return 0;
}
```

**Keep the handler tiny:** set a flag and leave. Many functions, `printf` included, aren't safe inside one.

This short version has a tiny gap, because a signal that lands just before `pause()` is only noticed at the next one. Real programs close it with `sigsuspend`.

## 5. Sockets: Talking Over a Network

<div className="lead">

A socket is like a phone line. The server waits for calls, and each caller gets a file descriptor of their own.

</div>

<Flow
  play
  caption="The server side, like a shop that takes orders by phone."
  loop="Next customer"
  steps={[
    { title: "socket", note: "Get a phone" },
    { title: "bind", note: "Choose the number (port)" },
    { title: "listen", note: "Plug it in" },
    { title: "accept", note: "Answer: a new descriptor for each caller" },
    { title: "read and write", note: "Talk, then close" },
  ]}
/>

The client only needs `socket`, `connect`, then `read` and `write`.

- **TCP is a stream, not a list of messages.** One `write` may arrive as two `read`s, so decide how a message ends, such as with a new line.
- **Byte order:** use `htons()` on port numbers, because networks and most CPUs store numbers in opposite directions.
- **Many clients at once:** `fork` for each, use threads, or watch them all with `select` or `poll`, which tell you who has something to say.

## 6. Finding Mistakes

<div className="lead">

Let a tool find your memory bugs, because C often keeps running after a mistake.

</div>

```bash
# finds most memory bugs
gcc -Wall -Wextra -g -fsanitize=address,undefined prog.c -o prog
./prog

# another way (build without -fsanitize)
valgrind ./prog

# shows every request to the system (Linux)
strace -f ./prog
```


**Read next:** [Parallel Programming](./parallel-programming.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What does fork return?", answer: "0 in the child, the child's id in the parent, and -1 if it failed." },
    { ask: "What happens after a successful exec?", answer: "The process is now the other program. The lines after exec never run." },
    { ask: "What is a zombie process?", answer: "A finished child whose parent hasn't called wait yet." },
    { ask: "Your pipe reader never finishes. What's the likely cause?", answer: "Some process still has the write end open. Close every copy." },
    { ask: "How does ls > out.txt work?", answer: "The shell forks, points number 1 at the file with dup2, then runs ls." },
  ]}
/>
