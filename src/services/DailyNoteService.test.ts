import { App, TFile } from "obsidian";
import { describe, expect, it, vi } from "vitest";
import { DailyNoteService } from "./DailyNoteService";

describe("DailyNoteService", () => {
  it("returns the full structured source error when the requested daily note is missing", () => {
    const app = new App();
    app.workspace.getActiveFile = vi
      .fn()
      .mockReturnValue(new TFile("Diary/2026.09.04.md"));
    app.vault.getMarkdownFiles = vi.fn().mockReturnValue([]);

    const result = new DailyNoteService(app).resolveDailyNote("2026.09.03");

    expect(result).toEqual({
      file: null,
      selectedDate: "2026.09.03",
      error: {
        category: "source",
        code: "daily_note_not_found",
        productName: "2026.09.03",
        reason: "Daily note 2026.09.03.md was not found.",
        sourcePath: "2026.09.03.md",
        lineNumber: 0,
        rawEntry: "2026.09.03",
      },
    });
  });

  it("uses any active note when no date is requested", () => {
    const app = new App();
    const recipeFile = new TFile("Recipes/Pancakes.md");
    app.workspace.getActiveFile = vi.fn().mockReturnValue(recipeFile);
    app.vault.getMarkdownFiles = vi.fn().mockReturnValue([recipeFile]);

    const result = new DailyNoteService(app).resolveDailyNote("");

    expect(result).toEqual({
      file: recipeFile,
      selectedDate: null,
      error: null,
    });
  });

  it("keeps the date as selectedDate when the active note is a daily note", () => {
    const app = new App();
    const dailyFile = new TFile("Diary/2026.09.04.md");
    app.workspace.getActiveFile = vi.fn().mockReturnValue(dailyFile);

    const result = new DailyNoteService(app).resolveDailyNote("  ");

    expect(result).toEqual({
      file: dailyFile,
      selectedDate: "2026.09.04",
      error: null,
    });
  });

  it("returns a structured error when the active file is not a Markdown note", () => {
    const app = new App();
    const pdfFile = new TFile("Attachments/recipe.pdf");
    app.workspace.getActiveFile = vi.fn().mockReturnValue(pdfFile);

    const result = new DailyNoteService(app).resolveDailyNote("");

    expect(result).toEqual({
      file: null,
      selectedDate: null,
      error: {
        category: "source",
        code: "daily_note_not_found",
        productName: "Active note",
        reason: "Active file recipe.pdf is not a Markdown note.",
        sourcePath: "Attachments/recipe.pdf",
        lineNumber: 0,
        rawEntry: "",
      },
    });
  });

  it("returns a structured error when no note is active and no date is requested", () => {
    const app = new App();
    app.workspace.getActiveFile = vi.fn().mockReturnValue(null);

    const result = new DailyNoteService(app).resolveDailyNote("");

    expect(result).toEqual({
      file: null,
      selectedDate: null,
      error: {
        category: "source",
        code: "daily_note_not_found",
        productName: "Active note",
        reason: "There is no active note and no date override was provided.",
        sourcePath: "",
        lineNumber: 0,
        rawEntry: "",
      },
    });
  });
});
