# Night Line — a vintage railroad skin for Claude Code

Night Line restyles the Claude desktop app's Code sessions (and the Claude mobile app when it shows one) as a prairie railroad whose sky follows the real sun.

## What it does

- **Real-time day and night.** The sky, light and land follow the actual sun where you are: stars and a moon at night, warm dawn and dusk, a blue sky with drifting clouds by day. The app itself stays coal-and-brass dark around the clock.
- **Five trains take turns** crossing the scene, one every 80 seconds: a steam passenger train, a steam freight with a caboose, a rounded-nose diesel streamliner, a diesel freight with hoppers, and a track crew's handcar. Headlamps, cab lights and lit coach windows come on after dark.
- **Message styling.** Your messages are railroad tickets; Claude's replies are timetable plates with brass rivets; tool calls, grouped tool lines, the working line and command output are small brass-ruled boxes. Nothing hazes the scenery behind them.
- **Soft sound cues** (no background noise): a puff of steam when you send, a rail click for tools, a distant whistle when Claude finishes, a crossing bell for questions. Turn them on with the speaker button in the session's title bar.

People who asked for reduced motion get a still scene.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install night-line --marketplace protonico1101/claudetrainskin
```

Answer `y` to add the marketplace, then choose the user scope with Enter.

From a shell:

```
claude plugin install night-line --marketplace protonico1101/claudetrainskin
```

In the desktop app, where `/plugin` does not run: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `protonico1101/claudetrainskin`, then **Add plugin**.

## Settings

| Setting | What it does |
| --- | --- |
| `latitude` | Your latitude in decimal degrees (e.g. `39.96`). |
| `longitude` | Your longitude in decimal degrees, negative west of Greenwich (e.g. `-83.00`). |

Leave both blank and Night Line picks a city for your computer's time zone, which is close enough for most people. Set both for exact sunrise and sunset.

## Notes

- Skins apply to Claude Code sessions in the desktop and mobile apps. The terminal and editors don't draw themes, and the regular claude.ai chat isn't affected.
- The trains and liveries are generic and don't depict any real railroad.

## License

MIT
