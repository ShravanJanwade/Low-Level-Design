package spreadsheet.exception;

/** Thrown when a formula would make a cell depend on itself, directly or through other cells. */
public final class CycleException extends RuntimeException {
    public CycleException(String cell, String formula) {
        super(cell + " = " + formula + " would make " + cell + " depend on itself");
    }
}
