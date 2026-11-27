package spreadsheet.sheet;

import spreadsheet.formula.Expression;

/** What one cell holds: the text as typed, and the expression parsed from it once. */
record Cell(String contents, Expression expression) {
    boolean isFormula() {
        return contents.startsWith("=");
    }
}
