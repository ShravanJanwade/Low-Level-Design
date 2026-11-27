package dev.blueprintlld.sandbox.analysis;

/**
 * One workspace file sent for analysis.
 *
 * @param path the relative path, such as {@code shop/Cart.java}
 * @param source the current text, unsaved edits included
 * @param role {@code main} or {@code test}
 * @param readOnly whether the learner may edit it (renames and fixes never touch read-only files)
 */
record SourceFile(String path, String source, String role, boolean readOnly) {}
