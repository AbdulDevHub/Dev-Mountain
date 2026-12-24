---
title: Jenkins
sidebar_label: Jenkins
description: Jenkins in plain words - when to use it instead of GitHub Actions, how to try it on your computer, and a pipeline you can copy.
tags: [jenkins, ci-cd, devops, docker, pipelines, infrastructure]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Jenkins is a robot helper for your code. Each time you push, it tests your project, builds it and can put it online. You run Jenkins yourself, on your own computer or server.

<Flow
  steps={[
    { title: "You push code" },
    { title: "Jenkins notices", note: "And gets the new version" },
    { title: "Test and build", note: "It stops if something fails" },
    { title: "Deploy", note: "The new version goes live" },
  ]}
  caption="Doing this on every push is called CI/CD"
/>

## If You Only Remember Four Things

1. **For a new project on GitHub, use GitHub Actions.** It's much less work.
2. **The steps live in a file called `Jenkinsfile`**, next to your code.
3. **A pipeline has stages, and stages have steps.** If one fails, the rest are skipped.
4. **You look after Jenkins:** updates, backups and security are your job.

## 1. Jenkins or GitHub Actions?

<div className="lead">

For code on GitHub, use GitHub Actions. Choose Jenkins when your company already has it, or when your code can't leave your own network.

</div>

<Choose
  rows={[
    { when: "Your code is on GitHub", pick: "GitHub Actions", why: "Add one file and you're done" },
    { when: "Your company already uses Jenkins", pick: "Jenkins" },
    { when: "Code can't leave your own network", pick: "Jenkins" },
    { when: "You need special machines", pick: "Either", why: "Both can use computers you own" },
  ]}
  caption="What's your situation?"
/>

<div className="stack">

| | Jenkins | GitHub Actions |
| --- | --- | --- |
| Who runs it | You | GitHub |
| Cost | Free, but you pay for the server | Free minutes, then you pay. Public repos are free |
| The file | `Jenkinsfile` | `.github/workflows/*.yml` |
| Works with | Any Git host | GitHub |

</div>

## 2. See How a Pipeline Runs

<div className="lead">

The stages run in order. When one fails, the rest are skipped, so code that fails a test never goes live.

</div>

<div className="stack">

| What happens | Install | Test | Build | Deploy | Result |
| --- | --- | --- | --- | --- | --- |
| Tests pass on `main` | Installed ✅ | Tests pass ✅ | Built ✅ | Deployed ✅ | The new version is live |
| Tests pass on another branch | Installed ✅ | Tests pass ✅ | Built ✅ | Deploy skipped | Nothing goes live until you merge |
| Tests fail | Installed ✅ | Tests fail ❌ | Build skipped | Deploy skipped | You're told it broke |

</div>

Whatever happens, a last part called `cleanup` tidies up.

## 3. The Words

<div className="lead">

A **pipeline** is made of **stages**, a stage is made of **steps**, and an **agent** is the computer that does them.

</div>

| Word | In plain words |
| --- | --- |
| **Controller** | The main Jenkins: the website and the boss |
| **Agent** | A computer that does the work |
| **Job** | Something Jenkins knows how to do |
| **Build** | One run of a job, such as `#12` |
| **Pipeline** | All the stages, written in a file |
| **Stage** | One part, such as Test |
| **Step** | One command, such as `npm test` |
| **Plugin** | An add-on |

## 4. Try It on Your Computer

<div className="lead">

One Docker command starts Jenkins, and the rest is done in your browser.

</div>

You need Docker:

```bash
docker run -d --name jenkins -p 127.0.0.1:8080:8080 -v jenkins_home:/var/jenkins_home jenkins/jenkins:lts
```

- **`127.0.0.1`** means only your computer can open it.
- **`-v jenkins_home`** keeps your jobs when you delete the container.

Wait a minute, then get the first password:

```bash
docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword
```

1. Open `http://localhost:8080` and paste the password.
2. Choose **Install suggested plugins**, and make your account.
3. For Node.js projects, go to **Manage Jenkins → Plugins** and install **NodeJS**.
4. In **Manage Jenkins → Tools**, add a NodeJS version and name it `node-24`.

## 5. A Pipeline to Copy

<div className="lead">

Save this as `Jenkinsfile` at the top of your project, next to your code.

</div>

```groovy title="Jenkinsfile"
pipeline {
    agent any
    tools { nodejs 'node-24' }
    options {
        timeout(time: 15, unit: 'MINUTES')
        disableConcurrentBuilds()
    }

    stages {
        stage('Install') {
            steps { sh 'npm ci' }
        }
        stage('Test') {
            steps { sh 'npm test' }
        }
        stage('Build') {
            steps { sh 'npm run build' }
        }
        stage('Deploy') {
            when { branch 'main' }
            steps { sh 'sh deploy.sh' }
        }
    }

    post {
        success { archiveArtifacts artifacts: 'dist/**' }
        failure { echo 'Something broke. Read the log above.' }
        cleanup { cleanWs() }
    }
}
```

<div className="stack">

| Part | In plain words |
| --- | --- |
| `agent any` | Use any computer that's free |
| `tools` | Get Node.js ready. The name must match the one you added |
| `timeout` | Give up after 15 minutes |
| `disableConcurrentBuilds` | One build at a time, so two deploys can't overlap |
| `deploy.sh` | Your own script that puts the new version online |
| `sh` | Run a command. On a Windows agent, use `bat` |
| `when { branch 'main' }` | Only on the main branch |
| `post` | What to do at the end. `cleanup` always runs, and runs last |

</div>

**Then connect your repo:** choose **New Item → Multibranch Pipeline**. Under **Branch Sources**, pick **GitHub** if your code is there, or **Git** for anything else. Jenkins finds every branch that has a `Jenkinsfile`. `when { branch }` only works in this kind of job.

## 6. Keep Secrets Safe

<div className="lead">

Never write a password in the `Jenkinsfile`. Keep it in Jenkins, give it an ID, and ask for it by that ID.

</div>

Add it in **Manage Jenkins → Credentials**, then use the ID in your pipeline:

```groovy
withCredentials([string(credentialsId: 'npm-token', variable: 'NPM_TOKEN')]) {
    sh 'npm publish'
}
```

For `npm publish`, your project also needs an `.npmrc` file with this line. It holds the name, not the secret:

```ini title=".npmrc"
//registry.npmjs.org/:_authToken=${NPM_TOKEN}
```

- The secret only exists inside those brackets, and Jenkins hides it in the log.
- **Use single quotes around commands.** With double quotes, the secret gets written into the command, where others may see it.

<details>
<summary>A Username and Password, or an SSH Key</summary>

```groovy
withCredentials([usernamePassword(
    credentialsId: 'docker-hub',
    usernameVariable: 'NAME',
    passwordVariable: 'PASS'
)]) {
    sh 'echo "$PASS" | docker login -u "$NAME" --password-stdin'
}
```

```groovy
withCredentials([sshUserPrivateKey(
    credentialsId: 'deploy-key',
    keyFileVariable: 'KEY',
    usernameVariable: 'NAME'
)]) {
    sh 'scp -i "$KEY" -r dist/. "$NAME"@server.example.com:/var/www/my-app'
}
```

Connect to the server once by hand first, so the agent knows it.

</details>

## 7. When Does It Run?

<div className="lead">

The best way is a webhook, where GitHub tells Jenkins about each push.

</div>

<Choose
  rows={[
    { when: "Right after each push", pick: "A webhook", why: "GitHub tells Jenkins. It must be able to reach your server" },
    { when: "Jenkins is on your own computer", pick: "Check every few minutes", why: "GitHub can't reach it" },
    { when: "Every night", pick: "cron('H 2 * * *')", why: "Some time between 2 and 3 am" },
  ]}
  caption="Choose how it starts"
/>

- **Webhook:** in the repo's GitHub settings, add `https://your-jenkins/github-webhook/`. Keep the last slash. The job needs **GitHub** as its branch source.
- **Checking:** in a Multibranch Pipeline, turn on **Scan Multibranch Pipeline Triggers**.
- **`cron`** goes in the `Jenkinsfile`, as `triggers { cron('H 2 * * *') }`. `H` picks a minute for you, so jobs don't all start together.

## 8. When It Breaks

<div className="lead">

It's often a name that doesn't match, or a tool the agent doesn't have.

</div>

<Choose
  rows={[
    { when: "npm: not found", pick: "Check tools", why: "The NodeJS plugin is missing, or the name doesn't match" },
    { when: "Deploy is always skipped", pick: "Use a Multibranch Pipeline", why: "Otherwise Jenkins doesn't know the branch" },
    { when: "docker: not found", pick: "Use an agent with Docker", why: "The Jenkins image doesn't include it" },
    { when: "Everything was gone after an update", pick: "Add -v jenkins_home", why: "Without it, your jobs go with the container" },
    { when: "It works on my computer only", pick: "Use npm ci and the same Node.js version" },
  ]}
  caption="What went wrong?"
/>

**For a real server:**

- Run builds on agents, and set the controller's own **executors** to 0. Then a bad build can't take Jenkins down.
- Update Jenkins and its plugins often. Old plugins are a common way in for attackers.

## 9. Bigger Teams: Share and Check

<div className="lead">

With many projects, keep the common steps in one place, and let the pipeline check for security problems too.

</div>

### Write a Step Once (Shared Library)

Twenty projects with the same `Jenkinsfile` means twenty files to fix. A **shared library** is a separate repo with your own steps, which every project can call.

Each file in its `vars` folder becomes a step with the same name:

```groovy title="vars/testAndBuild.groovy"
def call(Map options = [:]) {
    sh 'npm ci'
    sh 'npm test'
    sh "npm run ${options.script ?: 'build'}"
}
```

Then every project's file gets short:

```groovy title="Jenkinsfile"
@Library('team-steps@v1') _

pipeline {
    agent any
    tools { nodejs 'node-24' }
    stages {
        stage('Test and Build') {
            steps { testAndBuild(script: 'build') }
        }
    }
}
```

- Add the repo in **Manage Jenkins → System → Global Trusted Pipeline Libraries**, and name it `team-steps`.
- **`@v1`** is a tag in that repo, and a branch or a commit works too. With a tag, a change to the library can't break every project at once.
- Don't forget the `_` at the end of the first line.

### Stages Worth Adding

<div className="stack">

| Stage | What it finds | A common tool |
| --- | --- | --- |
| **Check the code** | Bugs and risky code | SonarQube |
| **Check the packages** | Libraries with known holes | Trivy, or `npm audit` |
| **Check the Docker image** | Holes in the system inside it | Trivy |

</div>

SonarQube's **quality gate** is a pass or fail on rules you set. A fail doesn't stop Jenkins by itself: add the step `waitForQualityGate abortPipeline: true`, and a webhook from SonarQube to Jenkins.

**Build once.** Send the same built files to testing and then to live. If you build again for live, you put something online that nobody tested.

## Quick Check

<QuickCheck
  questions={[
    { ask: "The Test stage fails. Does Deploy run?", answer: "No. The stages after a failure are skipped, but post still runs." },
    { ask: "New project on GitHub, nothing special. Jenkins or Actions?", answer: "GitHub Actions. There's no server to look after." },
    { ask: "Where does a password go?", answer: "In Manage Jenkins, under Credentials. The Jenkinsfile only has its ID." },
    { ask: "What's the difference between a controller and an agent?", answer: "The controller is the boss and the website. Agents do the building." },
  ]}
/>

**Watch it explained:** [CI/CD in Production with Jenkins](https://www.youtube.com/watch?v=uHNOqKdqQas) (freeCodeCamp.org) is 17 and a half hours. Shared libraries start at about 16 hours.

**Go deeper:** [pipeline syntax](https://www.jenkins.io/doc/book/pipeline/syntax/), [Jenkins with Docker](https://www.jenkins.io/doc/book/installing/docker/) and the [plugin list](https://plugins.jenkins.io/). To serve what you built, see [NGINX](./nginx.md) and [AWS](./aws.md).
