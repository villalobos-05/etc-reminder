import * as assert from "assert";
import * as vscode from "vscode";
import * as sinon from "sinon";

/**
 * Unit tests for ETC Reminder Extension
 * These tests verify the core functionality without requiring a full VSCode instance
 */
suite("ETC Reminder Extension Test Suite", () => {
  let sandbox: sinon.SinonSandbox;

  // Setup before each test
  setup(() => {
    sandbox = sinon.createSandbox();
  });

  // Cleanup after each test
  teardown(() => {
    sandbox.restore();
  });

  suite("Extension Activation", () => {
    test("Should register showReminder command", async () => {
      const commands = await vscode.commands.getCommands(true);
      const hasShowReminder = commands.includes("etc-reminder.showReminder");
      assert.ok(hasShowReminder, "showReminder command should be registered");
    });

    test("Should register resetTimer command", async () => {
      const commands = await vscode.commands.getCommands(true);
      const hasResetTimer = commands.includes("etc-reminder.resetTimer");
      assert.ok(hasResetTimer, "resetTimer command should be registered");
    });
  });

  suite("Configuration Handling", () => {
    test("Should read default enabled configuration", () => {
      const config = vscode.workspace.getConfiguration("etcReminder");
      const enabled = config.get<boolean>("enabled");
      assert.strictEqual(
        typeof enabled,
        "boolean",
        "enabled should be a boolean"
      );
    });

    test("Should read default interval configuration", () => {
      const config = vscode.workspace.getConfiguration("etcReminder");
      const interval = config.get<number>("intervalMinutes");
      assert.ok(interval, "intervalMinutes should have a value");
      assert.ok(
        interval! >= 5 && interval! <= 240,
        "Interval should be within valid range"
      );
    });

    test("Should read notification type configuration", () => {
      const config = vscode.workspace.getConfiguration("etcReminder");
      const notificationType = config.get<string>("notificationType");
      assert.ok(
        ["information", "warning", "error"].includes(notificationType!),
        "Notification type should be valid"
      );
    });

    test("Should handle custom messages configuration", () => {
      const config = vscode.workspace.getConfiguration("etcReminder");
      const customMessages = config.get<string[]>("customMessages");
      assert.ok(
        Array.isArray(customMessages),
        "customMessages should be an array"
      );
    });
  });

  suite("Command Execution", () => {
    test("Show reminder command should execute without errors", async () => {
      // Mock the window.showInformationMessage to avoid actual UI interaction
      const stub = sandbox.stub(vscode.window, "showInformationMessage");
      stub.resolves(undefined);

      await vscode.commands.executeCommand("etc-reminder.showReminder");

      // Verify that a message was shown
      assert.ok(
        stub.calledOnce,
        "showInformationMessage should be called once"
      );

      // Verify message starts with "ETC Reminder:"
      const messageArg = stub.firstCall.args[0] as string;
      assert.ok(
        messageArg.startsWith("ETC Reminder:"),
        'Message should start with "ETC Reminder:"'
      );
    });

    test("Reset timer command should execute without errors", async () => {
      const stub = sandbox.stub(vscode.window, "showInformationMessage");
      stub.resolves(undefined);

      await vscode.commands.executeCommand("etc-reminder.resetTimer");

      assert.ok(stub.calledOnce, "Should show confirmation message");
      assert.ok(
        stub.firstCall.args[0].includes("reset"),
        "Message should mention timer reset"
      );
    });

    test("Show reminder should respect notification type setting", async () => {
      const config = vscode.workspace.getConfiguration("etcReminder");
      const notificationType = config.get<string>(
        "notificationType",
        "information"
      );

      let stub;
      switch (notificationType) {
        case "warning":
          stub = sandbox.stub(vscode.window, "showWarningMessage");
          break;
        case "error":
          stub = sandbox.stub(vscode.window, "showErrorMessage");
          break;
        default:
          stub = sandbox.stub(vscode.window, "showInformationMessage");
      }
      stub.resolves(undefined);

      await vscode.commands.executeCommand("etc-reminder.showReminder");

      assert.ok(
        stub.calledOnce,
        `Correct notification type (${notificationType}) should be used`
      );
    });
  });

  suite("Custom Messages", () => {
    test("Should use custom messages when enabled", async () => {
      // Update configuration
      const config = vscode.workspace.getConfiguration("etcReminder");
      await config.update(
        "useCustomMessages",
        true,
        vscode.ConfigurationTarget.Global
      );
      await config.update(
        "customMessages",
        ["Custom Test Message"],
        vscode.ConfigurationTarget.Global
      );
      await config.update(
        "showOnlyCustomMessages",
        true,
        vscode.ConfigurationTarget.Global
      );

      const stub = sandbox.stub(vscode.window, "showInformationMessage");
      stub.resolves(undefined);

      await vscode.commands.executeCommand("etc-reminder.showReminder");

      const messageArg = stub.firstCall.args[0] as string;
      assert.ok(
        messageArg.includes("Custom Test Message"),
        "Should display custom message"
      );

      // Cleanup
      await config.update(
        "useCustomMessages",
        undefined,
        vscode.ConfigurationTarget.Global
      );
      await config.update(
        "customMessages",
        undefined,
        vscode.ConfigurationTarget.Global
      );
      await config.update(
        "showOnlyCustomMessages",
        undefined,
        vscode.ConfigurationTarget.Global
      );
    });
  });

  suite("Learn More Action", () => {
    test("Learn More button should open external link", async () => {
      // Create stubs
      const messageStub = sandbox.stub(vscode.window, "showInformationMessage");
      const envStub = sandbox.stub(vscode.env, "openExternal");

      // When passing string buttons, VSCode returns string (not MessageItem)
      // Type signature is misleading but runtime behavior returns string
      messageStub.resolves("Learn More" as any); // Cast to bypass TS check
      envStub.resolves(true);

      // Execute command
      await vscode.commands.executeCommand("etc-reminder.showReminder");

      // Wait for the promise chain to complete
      await new Promise((resolve) => setTimeout(resolve, 150));

      // Verify openExternal was called
      assert.ok(
        envStub.calledOnce,
        "openExternal should be called when Learn More is clicked"
      );

      // Verify correct URL
      const uri = envStub.firstCall.args[0] as vscode.Uri;
      assert.ok(
        uri.toString().includes("pragprog.com"),
        "Should open Pragmatic Programmer link"
      );
    });

    test("Dismiss button should not open external link", async () => {
      const messageStub = sandbox.stub(vscode.window, "showInformationMessage");
      const envStub = sandbox.stub(vscode.env, "openExternal");

      // User clicks "Dismiss"
      messageStub.resolves("Dismiss" as any);

      await vscode.commands.executeCommand("etc-reminder.showReminder");

      await new Promise((resolve) => setTimeout(resolve, 150));

      assert.ok(
        !envStub.called,
        "openExternal should not be called when Dismiss is clicked"
      );
    });

    test("No button clicked should not open external link", async () => {
      const messageStub = sandbox.stub(vscode.window, "showInformationMessage");
      const envStub = sandbox.stub(vscode.env, "openExternal");

      // User dismisses without clicking any button (returns undefined)
      messageStub.resolves(undefined);

      await vscode.commands.executeCommand("etc-reminder.showReminder");

      await new Promise((resolve) => setTimeout(resolve, 150));

      assert.ok(
        !envStub.called,
        "openExternal should not be called when notification is dismissed"
      );
    });
  });

  suite("Message Selection Logic", () => {
    test("Should select random messages from default set", async () => {
      const messages = new Set<string>();
      const stub = sandbox.stub(vscode.window, "showInformationMessage");
      stub.resolves(undefined);

      // Execute command multiple times to get different messages
      for (let i = 0; i < 20; i++) {
        await vscode.commands.executeCommand("etc-reminder.showReminder");
        const messageArg = stub.lastCall.args[0] as string;
        messages.add(messageArg);
      }

      // Should have gotten at least 2 different messages (statistically very likely)
      assert.ok(messages.size > 1, "Should display different random messages");
    });
  });
});
