// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from "vscode";
import { ETC_MESSAGES } from "./default-messages";

let reminderTimer: NodeJS.Timeout | undefined;
let lastActivityTime: number = Date.now();
let activityTracker: vscode.Disposable | undefined;

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
  console.log("ETC Reminder extension is now active");

  const manualReminderCommand = vscode.commands.registerCommand(
    "etc-reminder.showReminder",
    () => {
      showETCReminder();
    }
  );

  const resetTimerCommand = vscode.commands.registerCommand(
    "etc-reminder.resetTimer",
    () => {
      resetReminderTimer();
      vscode.window.showInformationMessage("ETC Reminder timer has been reset");
    }
  );

  // Track user activity to determine if he's actively coding
  activityTracker = vscode.workspace.onDidSaveTextDocument(() => {
    console.log("test");
    lastActivityTime = Date.now();
  });

  startReminderTimer();

  const configChangeListener = vscode.workspace.onDidChangeConfiguration(
    (e) => {
      if (e.affectsConfiguration("etcReminder")) {
        console.log("ETC reminder configuration changed, restarting timer");
        resetReminderTimer();
      }
    }
  );

  // Add all disposables to context subscriptions
  context.subscriptions.push(
    manualReminderCommand,
    resetTimerCommand,
    configChangeListener
  );

  // Clean up activity tracker
  if (activityTracker) {
    context.subscriptions.push(activityTracker);
  }
}

/**
 * Starts or restarts the reminder timer based on user configuration
 */
function startReminderTimer(): void {
  const config = vscode.workspace.getConfiguration("etcReminder");
  const enabled = config.get<boolean>("enabled", true);

  if (!enabled) {
    console.log("ETC reminder are disabled");
    return;
  }

  const intervalMinutes = config.get<number>("intervalMinutes", 45);
  const requireActivity = config.get<boolean>("requireActivity", true);
  const intervalMs = intervalMinutes * 60 * 1000;

  console.log(`Starting ETC reminder timer: ${intervalMinutes} minutes`);

  reminderTimer = setInterval(() => {
    // Check if user has been active if required
    if (requireActivity) {
      const inactiveMinutes = (Date.now() - lastActivityTime) / 1000 / 60;
      const activityThreshold = config.get<number>(
        "activityThresholdMinutes",
        5
      );

      if (inactiveMinutes > activityThreshold) {
        console.log(
          `User inactive for ${inactiveMinutes.toFixed(
            1
          )} minutes, skipping reminder`
        );
        return;
      }
    }

    showETCReminder();
  }, intervalMs);
}

/**
 * Displays on the screen an ETC principle reminder message
 */
function showETCReminder(): void {
  const config = vscode.workspace.getConfiguration("etcReminder");

  // Select the messages to being shown based on configuration
  const useCustomMessages = config.get<boolean>("useCustomMessages", false);
  const customMessages = config.get<string[]>("customMessages", []);
  const showOnlyCustomMessages = config.get<boolean>(
    "showOnlyCustomMessages",
    true
  );

  let messages = ETC_MESSAGES;

  if (useCustomMessages && customMessages.length > 0) {
    messages = showOnlyCustomMessages
      ? customMessages
      : messages.concat(customMessages);
  }

  // Select (and craft) the message and get other reminder display related config options
  const etcReminderMessage = `ETC Reminder: ${
    messages[Math.floor(Math.random() * messages.length)]
  }`;

  const notificationType = config.get<string>(
    "notificationType",
    "information"
  );

  // Display the reminder on the screen
  switch (notificationType) {
    case "warning":
      vscode.window
        .showWarningMessage(etcReminderMessage, "Dismiss", "Learn More")
        .then(handleReminderAction);
      break;
    case "error":
      vscode.window
        .showErrorMessage(etcReminderMessage, "Dismiss", "Learn More")
        .then(handleReminderAction);
      break;
    default:
      vscode.window
        .showInformationMessage(etcReminderMessage, "Dismiss", "Learn More")
        .then(handleReminderAction);
  }
}

function handleReminderAction(selection: string | undefined): void {
  if (selection === "Learn More") {
    // Open the `The Pragmatic Programmer` book link
    vscode.env.openExternal(
      vscode.Uri.parse(
        "https://pragprog.com/titles/tpp20/the-pragmatic-programmer-20th-anniversary-edition/"
      )
    );
  }
}

function resetReminderTimer(): void {
  if (reminderTimer) {
    clearInterval(reminderTimer);
    reminderTimer = undefined;
  }
  lastActivityTime = Date.now();
  startReminderTimer();
}

// This method is called when your extension is deactivated
export function deactivate() {
  if (reminderTimer) {
    clearInterval(reminderTimer);
    reminderTimer = undefined;
  }

  console.log("ETC Reminder extension has been deactivated");
}
