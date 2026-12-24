---
title: Dev Resources & Tools
description: A curated list of learning platforms, tools, and resources for software development, AI, and career growth
tags: [learning, resources, education, tutorials, career]
---

import { Choose } from "@site/src/components/Diagrams"
import SiteLinks from "@site/src/components/SiteLinks"

<div className="lead">

These are good places to learn, practise and find tools. Not sure where to begin? Find your situation here, and click the name to go there.

</div>

<Choose
  caption="Where to go first."
  rows={[
    { when: "I'm new to coding, or to a language", pick: [{ name: "freeCodeCamp", to: "https://www.freecodecamp.org/" }, { name: "Scrimba", to: "https://scrimba.com/" }], why: "You write code as you learn" },
    { when: "I need to look up some HTML or CSS", pick: [{ name: "W3Schools", to: "https://www.w3schools.com/" }] },
    { when: "I have an interview coming up", pick: [{ name: "LeetCode", to: "https://leetcode.com/" }] },
    { when: "I want a full course on one topic", pick: [{ name: "Udemy", to: "https://www.udemy.com/" }, { name: "LinkedIn Learning", to: "https://www.linkedin.com/learning/" }] },
    { when: "I need to draw a quick diagram", pick: [{ name: "Excalidraw", to: "https://excalidraw.com/" }] },
  ]}
/>

## Learning

### General Programming & Web Development

<SiteLinks
  sites={[
    { name: "Scrimba", icon: "scrimba", to: "https://scrimba.com/", note: "Video lessons where you can edit the code on screen" },
    { name: "freeCodeCamp", icon: "freecodecamp", to: "https://www.freecodecamp.org/", note: "Free, hands-on courses" },
    { name: "W3Schools", icon: "w3schools", to: "https://www.w3schools.com/", note: "Short look-ups with examples" },
    { name: "Udemy", icon: "udemy", to: "https://www.udemy.com/", note: "Paid courses on almost anything, often on sale" },
    { name: "LinkedIn Learning", icon: "linkedin", to: "https://www.linkedin.com/learning/", note: "Formerly Lynda, and free with a library card at many public libraries" },
    { name: "start.dev", icon: "start-dev", to: "https://start.dev/", note: "Learn by building real software in your browser" },
    { name: "Harvard CS50 (2026)", icon: "cs50", to: "https://www.youtube.com/watch?v=gmuTjeQUbTM", note: "The famous first computer science course: C, Python, SQL and the web, in 24 hours of video" },
  ]}
/>

### Algorithms & Coding Practice

<SiteLinks
  sites={[
    { name: "LeetCode", icon: "leetcode", to: "https://leetcode.com/", note: "The standard for interview practice" },
    { name: "HackerRank", icon: "hackerrank", to: "https://www.hackerrank.com/dashboard", note: "Practice problems, also used by companies for tests" },
    { name: "AlgoExpert", icon: "algoexpert", to: "https://www.algoexpert.io/questions", note: "Paid, with a video explaining each answer" },
  ]}
/>

For the ideas behind the problems, see [Big-O and Coding Interviews](../cs-concepts/big-o-coding-interviews.md).

### AI & Machine Learning

<SiteLinks
  sites={[
    { name: "ChatGPT Prompt Engineering", icon: "deeplearning", to: "https://learn.deeplearning.ai/chatgpt-prompt-eng/lesson/1/introduction", note: "A course for developers from DeepLearning.AI" },
    { name: "Generative AI With LLMs", icon: "coursera", to: "https://www.coursera.org/learn/generative-ai-with-llms/home/week/1", note: "A Coursera course on how generative AI works" },
  ]}
/>

### Testing, Apple, Games & Extensions

<SiteLinks
  sites={[
    { name: "Test Automation University", icon: "test-automation", to: "https://testautomationu.applitools.com/learningpaths.html", note: "Courses on automated testing" },
    { name: "Apple Developer Documentation", icon: "apple", to: "https://developer.apple.com/", note: "Official guides for making iPhone, iPad and Mac apps" },
    { name: "Unreal Engine Learning", icon: "unreal", to: "https://dev.epicgames.com/community/unreal-engine/learning?sort_by=views_count", note: "Epic's tutorials, sorted by most viewed" },
    { name: "Build Extensions With AI", icon: "chrome", to: "https://developer.chrome.com/docs/extensions/ai/build-with-ai", note: "Chrome's guide to building and testing extensions with AI agents" },
  ]}
/>

### AI Reading

These articles are from Morph, a company that sells AI coding tools, so read them with that in mind.

<SiteLinks
  sites={[
    { name: "Claude vs ChatGPT", icon: "claude-vs-chatgpt", to: "https://www.morphllm.com/claude-vs-chatgpt" },
    { name: "AI Hallucination Examples", icon: "ai-errors", to: "https://www.morphllm.com/ai-hallucination-examples" },
    { name: "Best Ollama Models", icon: "ollama", to: "https://www.morphllm.com/best-ollama-models" },
    { name: "Context Rot", icon: "context-rot", to: "https://www.morphllm.com/context-rot" },
    { name: "AI Coding Agents", icon: "ai-agents", to: "https://www.morphllm.com/ai-coding-agent" },
    { name: "LLM Cost Optimization", icon: "cost", to: "https://www.morphllm.com/llm-cost-optimization" },
  ]}
/>

## Tools

### Everyday Dev Tools

<SiteLinks
  sites={[
    { name: "Doppler", icon: "doppler", to: "https://www.doppler.com/", note: "Keeps passwords and API keys safe and shared across a team" },
    { name: "Trendshift", icon: "trendshift", to: "https://trendshift.io/", note: "Shows which GitHub repos are trending right now" },
    { name: "REA: Reverse Engineer Anything", icon: "rea", to: "https://rea.tools/#what-is-re", note: "Free toolkit that lets AI agents inspect how apps, games and sites work" },
    { name: "Wispr Flow", icon: "wispr-flow", to: "https://wisprflow.ai/", note: "Lets you talk instead of typing, in any app" },
  ]}
/>

Wispr Flow is free with a weekly word limit, and Pro starts at $12 a month when billed yearly ([pricing](https://wisprflow.ai/pricing)).

### Diagrams & Design

<SiteLinks
  sites={[
    { name: "Excalidraw", icon: "excalidraw", to: "https://excalidraw.com/", note: "Quick, with a hand-drawn style" },
    { name: "draw.io", icon: "drawio", to: "https://draw.io/", note: "Free, for more formal diagrams" },
    { name: "Design.md", icon: "design-md", to: "https://getdesign.md/design-md", note: "Browse website designs and get a file that describes the style to an AI" },
  ]}
/>

### Video & Animation From Code

<SiteLinks
  sites={[
    { name: "Remotion", icon: "remotion", to: "https://www.remotion.dev/", note: "Make videos with React, free for individuals and teams of up to 3" },
    { name: "Manim (3b1b)", icon: "manim", to: "https://github.com/3b1b/manim", note: "Math animations made with Python" },
    { name: "HyperFrames", icon: "hyperframes", to: "https://hyperframes.heygen.com/", note: "HeyGen's open-source framework for AI agents to make videos" },
  ]}
/>

## Finding a Job

<SiteLinks
  sites={[
    { name: "Hidden Jobs", icon: "hidden-jobs", to: "https://hiddenjobs.dev/", note: "Remote tech jobs" },
    { name: "Jobright", icon: "jobright", to: "https://jobright.ai/", note: "Matches you to jobs, fills in applications and tailors your resume" },
  ]}
/>

If you're not sure which job title to search for, see [Software Engineering Roles & Salaries](./swe-roles-and-specializations.md).
