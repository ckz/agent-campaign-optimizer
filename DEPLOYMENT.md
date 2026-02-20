# Deployment Guide

## 🚀 Quick Deploy to Vercel

### Prerequisites
- GitHub account
- Vercel account (free tier works)
- Anthropic API key ([get one here](https://console.anthropic.com/))

---

## Step 1: Create GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Fill in:
   - **Repository name:** `agent-campaign-optimizer`
   - **Description:** `Autonomous AI agents competing to optimize advertising campaigns in real-time. Built with Next.js, Claude AI, and TypeScript.`
   - **Visibility:** Public
   - **Do NOT initialize** with README, .gitignore, or license (we already have these)

3. Click "Create repository"

---

## Step 2: Push Code to GitHub

Run these commands in your terminal:

```bash
cd /home/ken/.openclaw/workspace/agent-campaign-optimizer

# Add your GitHub repo as remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/agent-campaign-optimizer.git

# Push to GitHub
git push -u origin main
```

---

## Step 3: Deploy to Vercel

### Option A: Vercel Dashboard (Recommended)

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click "Import Git Repository"
3. Select `agent-campaign-optimizer` from your GitHub repos
4. Configure:
   - **Framework Preset:** Next.js
   - **Root Directory:** `./` (leave as default)
   - **Build Command:** `npm run build` (default)
   - **Output Directory:** `.next` (default)

5. **Add Environment Variable:**
   - Key: `ANTHROPIC_API_KEY`
   - Value: Your API key from https://console.anthropic.com/

6. Click "Deploy"

### Option B: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Follow prompts:
# - Link to existing project? No
# - Project name: agent-campaign-optimizer
# - Directory: ./ (press Enter)
# - Want to modify settings? No

# Add environment variable
vercel env add ANTHROPIC_API_KEY

# Paste your API key when prompted

# Deploy to production
vercel --prod
```

---

## Step 4: Verify Deployment

1. Visit your Vercel deployment URL (e.g., `agent-campaign-optimizer.vercel.app`)
2. Click "Start Optimization"
3. Watch agents compete in real-time!

---

## 🔧 Troubleshooting

### "ANTHROPIC_API_KEY not found"
- Go to Vercel project settings → Environment Variables
- Add `ANTHROPIC_API_KEY` with your key
- Redeploy

### Build fails
- Check Vercel build logs
- Ensure all dependencies are in `package.json`
- Try `npm install && npm run build` locally first

### Agents not running
- Check browser console for errors
- Verify API key is valid
- Check Vercel function logs

---

## 📊 What to Expect

Once deployed:
- Dashboard loads at your Vercel URL
- Click "Start Optimization"
- Every 5 seconds, agents propose strategies
- Claude evaluates and picks winner
- Metrics update in real-time
- Charts show performance improvement
- Leaderboard tracks which agents win most

---

## 🎯 Next Steps

1. **Share the demo:** Send your Vercel URL to stakeholders
2. **Customize agents:** Add new strategy agents in `src/engine/agents.ts`
3. **Adjust cycle speed:** Change interval in `src/app/api/start/route.ts`
4. **Connect real data:** Replace simulator with actual campaign API
5. **Add persistence:** Store results in database (Vercel Postgres, etc.)

---

Built with ❤️ using OpenClaw + Claude
