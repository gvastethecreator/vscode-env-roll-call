import * as vscode from "vscode";
import { isEnvKey } from "../core/model.ts";
import { COMMANDS } from "../commands.ts";
import { readSettings } from "../workspace/configuration.ts";
import { DIAGNOSTIC_CODES } from "./diagnostics.ts";

export class EnvCodeActionProvider implements vscode.CodeActionProvider {
  static readonly metadata: vscode.CodeActionProviderMetadata = Object.freeze({
    providedCodeActionKinds: Object.freeze([vscode.CodeActionKind.QuickFix]),
  });

  provideCodeActions(
    document: vscode.TextDocument,
    _range: vscode.Range | vscode.Selection,
    context: vscode.CodeActionContext,
    _token: vscode.CancellationToken,
  ): vscode.CodeAction[] {
    const settings = readSettings(document.uri);
    const actions: vscode.CodeAction[] = [];
    // Only the source side has a range that identifies a specific key.
    const example = document.uri.path.endsWith(`/${settings.exampleFile}`);
    const code = example ? DIAGNOSTIC_CODES.missingFromEnvironment : DIAGNOSTIC_CODES.missingFromExample;
    for (const diagnostic of context.diagnostics) {
      if (diagnostic.source !== "Env Roll Call" || String(diagnostic.code) !== code) {
        continue;
      }
      const key = document.getText(diagnostic.range);
      if (!isEnvKey(key)) {
        continue;
      }
      const title = example ? `Add "${key}" to an environment…` : `Add "${key}" to ${settings.exampleFile}`;
      const action = new vscode.CodeAction(title, vscode.CodeActionKind.QuickFix);
      action.diagnostics = [diagnostic];
      action.isPreferred = true;
      action.command = {
        command: example ? COMMANDS.addMissingKeysToEnvironment : COMMANDS.addMissingKeysToExample,
        title,
        arguments: [document.uri, [key]],
      };
      actions.push(action);
    }
    return actions;
  }
}
