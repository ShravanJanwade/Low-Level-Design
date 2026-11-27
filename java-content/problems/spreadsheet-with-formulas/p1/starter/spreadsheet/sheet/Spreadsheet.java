package spreadsheet.sheet;

/** A grid of cells named like A1 or AB12. Each holds a whole number, and an empty cell reads as 0. */
public final class Spreadsheet {

    /** Stores a whole number in the cell, or clears the cell when the input is empty. */
    public void set(String cell, String input) {
        throw new UnsupportedOperationException("Part 1: check the cell name and the number, then store it");
    }

    /** The cell's value; an empty cell reads as 0. */
    public long get(String cell) {
        throw new UnsupportedOperationException("Part 1: return the cell's number, or 0 when it is empty");
    }

    /** Exactly what was set in the cell, or "" for an empty cell. */
    public String contents(String cell) {
        throw new UnsupportedOperationException("Part 1: return what was set, or an empty string");
    }
}
