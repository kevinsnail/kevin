# GitHub Upload Guide

Run these commands from the project root:

```bash
git init
git add .
git commit -m "Initial project setup"
git branch -M main
git remote add origin <YOUR_GITHUB_REPOSITORY_URL>
git push -u origin main
```

For later updates:

```bash
git add .
git commit -m "Describe the changes"
git push
```

Before every push, make sure `.env`, `.env.local`, local SQLite databases, uploaded student papers, logs, and build output are not staged.
