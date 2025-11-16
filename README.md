# ETC Reminder - Easier To Change Code

A Visual Studio Code extension that helps you write better, more maintainable code by reminding you to follow the **ETC (Easier to Change)** principle. Inspired by _The Pragmatic Programmer_ by David Thomas and Andrew Hunt.

## What is ETC?

**ETC** stands for **Easy to Change** or **Easier to Change**. It's a fundamental principle that states:

> Good design is easier to change than bad design.

This extension periodically reminds you to consider:

- Is this code easy to change?
- Would this design be simple to modify if requirements change?
- Am I introducing unnecessary coupling?

## Features

- **Periodic Reminders**: Get gentle nudges at configurable intervals
- **Customizable Messages**: Use default messages or create your own
- **Smart Activity Detection**: Only shows reminders when you're actively coding
- **Flexible Notification Types**: Choose between information, warning, or error notifications
- **Quick Learning**: Direct link to The Pragmatic Programmer book

## Installation

### From VS Code Marketplace

1. Open VS Code
2. Press `Ctrl+P` / `Cmd+P`
3. Type `ext install villalobos-05.etc-reminder`
4. Press Enter

### From VSIX File

1. Download the latest `.vsix` file from [Releases](https://github.com/villalobos-05/etc-reminder/releases)
2. Open VS Code
3. Go to Extensions (`Ctrl+Shift+X` / `Cmd+Shift+X`)
4. Click `...` menu → Install from VSIX
5. Select the downloaded file

## Usage

### Commands

The extension provides two commands accessible via Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`):

- **`ETC: Show Reminder Now`** - Manually trigger a reminder
- **`ETC: Reset Reminder Timer`** - Reset the reminder timer

### Default Behavior

Once installed, the extension:

1. Activates when VS Code starts
2. Shows reminders every 45 minutes (configurable)
3. Only displays reminders when you're actively coding

## Configuration

Access settings via `File > Preferences > Settings` or search for "ETC Reminder":

| Setting                                | Type    | Default         | Description                                             |
| -------------------------------------- | ------- | --------------- | ------------------------------------------------------- |
| `etcReminder.enabled`                  | boolean | `true`          | Enable/disable reminders                                |
| `etcReminder.intervalMinutes`          | number  | `45`            | Time between reminders (1-480 minutes)                  |
| `etcReminder.notificationType`         | string  | `"information"` | Notification type: `information`, `warning`, or `error` |
| `etcReminder.requireActivity`          | boolean | `true`          | Only show when actively coding                          |
| `etcReminder.activityThresholdMinutes` | number  | `5`             | Minutes of inactivity before skipping reminders         |
| `etcReminder.useCustomMessages`        | boolean | `false`         | Use custom reminder messages                            |
| `etcReminder.showOnlyCustomMessages`   | boolean | `true`          | Show only custom messages (not mixed with defaults)     |
| `etcReminder.customMessages`           | array   | `[]`            | Your custom reminder messages                           |

### Example Configuration

```json
{
  "etcReminder.enabled": true,
  "etcReminder.intervalMinutes": 30,
  "etcReminder.notificationType": "information",
  "etcReminder.requireActivity": true,
  "etcReminder.useCustomMessages": true,
  "etcReminder.customMessages": [
    "Is this abstraction pulling its weight?",
    "Could this be a pure function?",
    "What would make this code easier to test?"
  ]
}
```

## Default Reminder Messages

The extension includes 12 thoughtfully crafted messages:

- "Is this code Easy to Change? Consider future modifications."
- "Would this design be simple to modify if requirements change?"
- "Good design is easier to change than bad design."
- "Decouple components to make changes easier in the future."
- "If you had to change this tomorrow, how hard would it be?"
- ...and more!

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Development

```bash
# Clone the repository
git clone https://github.com/villalobos-05/etc-reminder.git
cd etc-reminder

# Install dependencies
pnpm install

# Compile and watch for changes
pnpm run watch

# Press `F5` while on vscode for debugging

# Run tests
pnpm test

# Package extension
pnpm run package
```

## Resources

- [VS Code Extension API](https://code.visualstudio.com/api)

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Inspired by [The Pragmatic Programmer](https://pragprog.com/titles/tpp20/) by David Thomas and Andrew Hunt
- Built with the [VS Code Extension API](https://code.visualstudio.com/api)

---

**This extension was created due to the "The Pragmatic Programmer", which encourages using/creating an extension to remind thinking if the code currently being written is easy to change. (Chapter 2, Page 30)**
