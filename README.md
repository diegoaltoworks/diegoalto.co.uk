# diegoalto.works

My personal website, and the playground where I try out new toys. Live at **[diegoalto.works](https://diegoalto.works)**.

![The home page](screenshots/home.jpg)

## What's on it

- **Home**: a short hello, with photos from my travels.
- **About**: my GitHub profile, always up to date.
- **Projects**: my open source work, straight from the GitHub API.
- **Chat**: talk to my AI bot from any page, or [full screen](https://diegoalto.works/chat).
- **Command menu**: press `Ctrl K` or `⌘ K` to get anywhere.
- **Contact**: [send me a message](https://diegoalto.works/contact).

## Screenshots

<table>
  <tr>
    <td align="center"><img src="screenshots/projects.jpg" width="380" alt="The projects page"><br>Projects</td>
    <td align="center"><img src="screenshots/command.jpg" width="380" alt="The command menu"><br>Command menu</td>
    <td align="center"><img src="screenshots/mobile.jpg" width="150" alt="The home page on a phone"><br>On a phone</td>
  </tr>
</table>

## How it's built

- **Next.js**, **React** and **TypeScript**, with **MUI**, hosted on **Vercel**
- **tRPC**, **Prisma** and **MongoDB** in the playground, with sign-in by **Clerk**
- Chat by [chatter](https://github.com/diegoaltoworks/chatter), my own chat server and client, with calls and texts by its plugin [talker](https://github.com/diegoaltoworks/talker)
- Tested with **Vitest** and **Playwright**
- Developed with [forger](https://github.com/diegoaltoworks/forger), my agentic software factory

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit and integration tests
npm run test:e2e   # browser tests
```

Settings go in `.env`. The required names are in [`next.config.env.js`](next.config.env.js).

## Contact

Say hello at [diegoalto.works/contact](https://diegoalto.works/contact).
