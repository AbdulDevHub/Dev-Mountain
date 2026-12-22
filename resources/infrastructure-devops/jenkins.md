---
title: Jenkins
sidebar_label: Jenkins
description: What Jenkins is, how it compares to GitHub Actions, and how to run it with Docker and write a declarative Jenkinsfile for a Node app.
tags: [jenkins, ci-cd, devops, docker, pipelines, infrastructure]
---

## What It Is

Jenkins is a free, open-source, **self-hosted CI/CD server**. You run it on your own machine or server, point it at a repository, and it builds, tests and deploys your code on every change. Pipelines are written as code in a `Jenkinsfile` (Groovy-based) that lives in your repo.

- Self-hosted: you own the server, updates, backups and security.
- Huge plugin ecosystem (Git, Docker, Slack, cloud providers and more).
- Works with any language and any Git host.

## Jenkins vs. GitHub Actions

| | Jenkins | GitHub Actions |
| --- | --- | --- |
| Hosting | You run it (VM, Docker, Kubernetes) | Managed by GitHub (or self-hosted runners) |
| Config file | `Jenkinsfile` (Groovy) | `.github/workflows/*.yml` (YAML) |
| Setup effort | High: install, secure, maintain | Low: commit a YAML file |
| Cost | Free software, you pay for servers | Free minutes, then per-minute billing |
| Extensibility | 1,800+ plugins, shared libraries | Marketplace actions |
| Git host | Any (GitHub, GitLab, Bitbucket) | GitHub only |
| Best for | Custom, on-prem or locked-down environments | Projects already on GitHub |

Rule of thumb: pick GitHub Actions for a new GitHub project, pick Jenkins when you need full control, on-prem builds or an existing Jenkins setup.

## Core Terms

| Term | Meaning |
| --- | --- |
| Controller | The main Jenkins server: UI, config, scheduling jobs |
| Agent | A machine (or container) that runs the actual build work |
| Job | A configured task Jenkins can run (also called a project) |
| Pipeline | A job defined as code: a series of stages |
| Stage | A named phase of the pipeline, such as Build or Test |
| Step | A single action inside a stage, such as `sh 'npm test'` |
| Build | One run of a job, numbered `#1`, `#2`, and so on |
| Plugin | An add-on that gives Jenkins new features |

Tip: keep builds off the controller. Run them on agents so a broken build cannot take down Jenkins itself.

## Run It Locally with Docker

```bash
docker run -d --name jenkins \
  -p 8080:8080 -p 50000:50000 \
  -v jenkins_home:/var/jenkins_home \
  jenkins/jenkins:lts
```

- `8080` is the web UI, `50000` is used by inbound agents.
- The named volume `jenkins_home` keeps jobs, plugins and settings when the container is removed.
- The quick form is `docker run -p 8080:8080 jenkins/jenkins:lts` (data is lost with the container).

Find the initial admin password:

```bash
docker logs jenkins
docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword
```

Then open `http://localhost:8080`, paste the password, choose **Install suggested plugins**, and create your admin user.

Note: this image has no Docker CLI or Node inside. Install the NodeJS plugin (below) or use a Docker agent so pipelines can run `npm`.

## A Declarative Jenkinsfile for a Node App

Save as `Jenkinsfile` in the repo root. This assumes the NodeJS plugin is installed with a tool named `node-20` (Manage Jenkins, Tools), and a credential with ID `deploy-ssh` and one with ID `npm-token`.

```groovy
pipeline {
    agent any

    tools {
        nodejs 'node-20'
    }

    environment {
        CI = 'true'
        APP_NAME = 'my-app'
        // Secret text credential, available as $NPM_TOKEN (masked in logs)
        NPM_TOKEN = credentials('npm-token')
    }

    options {
        timeout(time: 15, unit: 'MINUTES')
        disableConcurrentBuilds()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Test') {
            steps {
                sh 'npm test'
            }
        }

        stage('Build') {
            steps {
                sh 'npm run build'
            }
        }

        stage('Deploy') {
            when {
                branch 'main'
            }
            steps {
                withCredentials([sshUserPrivateKey(
                    credentialsId: 'deploy-ssh',
                    keyFileVariable: 'SSH_KEY',
                    usernameVariable: 'SSH_USER'
                )]) {
                    sh '''
                        scp -i "$SSH_KEY" -o StrictHostKeyChecking=accept-new -r build/. "$SSH_USER"@example.com:/var/www/$APP_NAME
                    '''
                }
            }
        }
    }

    post {
        always {
            echo "Build finished with status: ${currentBuild.currentResult}"
        }
        success {
            archiveArtifacts artifacts: 'build/**', fingerprint: true
        }
        failure {
            echo 'Build failed. Check the console output.'
        }
        cleanup {
            cleanWs()
        }
    }
}
```

What the pieces do:

- `agent any`: run on any available agent.
- `tools`: puts the configured Node version on the `PATH`.
- `environment`: sets variables for every stage. `credentials('id')` pulls a stored secret.
- `when { branch 'main' }`: only deploys from `main` (works in multibranch pipelines).
- `post`: runs after the stages. `always`, `success`, `failure` and `cleanup` are the common conditions.

### Credentials

Store secrets in Manage Jenkins, Credentials. Never hard-code them in the Jenkinsfile.

| Method | Use when |
| --- | --- |
| `credentials('id')` in `environment` | A secret needed across many stages |
| `withCredentials([...]) { ... }` | A secret needed only inside one block (narrower scope) |

A username and password credential used with `credentials('id')` creates three variables: `NAME` (`user:pass`), `NAME_USR` and `NAME_PSW`.

```groovy
withCredentials([usernamePassword(
    credentialsId: 'docker-hub',
    usernameVariable: 'DOCKER_USER',
    passwordVariable: 'DOCKER_PASS'
)]) {
    sh 'echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin'
}
```

Use single quotes around `sh` strings that contain secrets so Groovy does not interpolate them into the log.

## Triggers

| Trigger | How it works | Notes |
| --- | --- | --- |
| GitHub webhook | GitHub calls `http://<jenkins>/github-webhook/` on push | Fastest, needs the GitHub plugin and a URL GitHub can reach |
| `pollSCM` | Jenkins checks the repo on a schedule | Works behind a firewall, adds delay and load |
| `cron` | Runs on a schedule regardless of changes | Nightly builds, cleanups |

```groovy
triggers {
    pollSCM('H/5 * * * *')     // check for changes about every 5 minutes
    // cron('H 2 * * 1-5')     // about 2 AM on weekdays
}
```

- `H` spreads load by hashing the job name to pick the minute, so avoid `0` everywhere.
- For webhooks, add the Jenkins URL in GitHub under Settings, Webhooks (content type `application/json`), then enable "GitHub hook trigger for GITScm polling" on the job.
- Local Jenkins is not reachable by GitHub. Use `pollSCM` or a tunnel such as ngrok while testing.

## Multibranch Pipelines

A **multibranch pipeline** scans a repository and automatically creates a pipeline for every branch and pull request that contains a `Jenkinsfile`.

- Create it with New Item, Multibranch Pipeline, then add a Git or GitHub source.
- New branches appear on their own and deleted branches are cleaned up.
- Use `when { branch 'main' }` to deploy only from `main`, and `when { changeRequest() }` for PR-only steps.
- Set "Scan Multibranch Pipeline Triggers" to rescan periodically if you do not use webhooks.

## Useful Plugins

- **Pipeline**: the core of pipelines as code (installed by default).
- **Git** and **GitHub Branch Source**: checkout and multibranch support.
- **Credentials Binding**: provides `withCredentials`.
- **NodeJS**: manages Node versions as tools.
- **Docker Pipeline**: run stages in containers with `agent { docker { image 'node:20' } }`.
- **Pipeline Stage View**: visualize stages. (**Blue Ocean** is legacy, in maintenance mode only.)
- **Workspace Cleanup**: provides `cleanWs()`.
- **Slack Notification** or **Email Extension**: build alerts.
- **Role-based Authorization Strategy**: fine-grained permissions.

## Gotchas

- **Declarative vs scripted**: declarative (`pipeline { }`) is stricter and the better default. Scripted (`node { }`) is raw Groovy.
- **Secrets in logs**: Jenkins masks bound credentials, but any value you echo in another form can leak.
- **Quotes**: Groovy interpolates double-quoted strings. Use single quotes in `sh` for shell variables and secrets.
- **Containers lose state**: without a mounted volume, `docker rm` deletes all jobs and config.
- **Do not build on the controller**: set controller executors to 0 in real setups and use agents.
- **Plugin updates**: keep plugins and Jenkins LTS current, because outdated plugins are a common security hole.
- **Groovy sandbox**: scripts may need admin approval (Script Approval) for some methods.
- **Always pin versions**: use `npm ci` and a fixed Node tool so builds are repeatable.
- **Validate syntax**: use the "Pipeline Syntax" snippet generator and the declarative linter before pushing.

### Learn More

- [Jenkins Documentation](https://www.jenkins.io/doc/)
- [Pipeline Syntax Reference](https://www.jenkins.io/doc/book/pipeline/syntax/)
- [Using a Jenkinsfile](https://www.jenkins.io/doc/book/pipeline/jenkinsfile/)
- [Installing Jenkins with Docker](https://www.jenkins.io/doc/book/installing/docker/)
- [Plugin Index](https://plugins.jenkins.io/)

:::tip Related
Deploying to a server? See [AWS](./aws.md) for hosting options and [NGINX](./nginx.md) for serving the built app behind a reverse proxy.
:::
