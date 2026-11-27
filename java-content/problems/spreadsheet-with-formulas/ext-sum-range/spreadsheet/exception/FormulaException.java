package spreadsheet.exception;

/** Thrown when a formula cannot be read, such as "=A1+" or "=a1". */
public final class FormulaException extends RuntimeException {
    public FormulaException(String formula, String problem) {
        super("Cannot read " + formula + ": " + problem);
    }
}
