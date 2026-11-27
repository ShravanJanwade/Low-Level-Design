package spreadsheet.sheet;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.regex.Pattern;

/** A grid of cells named like A1 or AB12. Each holds a whole number, and an empty cell reads as 0. */
public final class Spreadsheet {
    private static final Pattern CELL_NAME = Pattern.compile("[A-Z]+[1-9][0-9]*");

    private final Map<String, String> contents = new HashMap<>();

    /** Stores a whole number in the cell, or clears the cell when the input is empty. */
    public void set(String cell, String input) {
        requireCellName(cell);
        Objects.requireNonNull(input, "input");
        if (input.isEmpty()) {
            contents.remove(cell);
            return;
        }
        parseNumber(cell, input);
        contents.put(cell, input);
    }

    /** The cell's value; an empty cell reads as 0. */
    public long get(String cell) {
        requireCellName(cell);
        String input = contents.get(cell);
        return input == null ? 0 : parseNumber(cell, input);
    }

    /** Exactly what was set in the cell, or "" for an empty cell. */
    public String contents(String cell) {
        requireCellName(cell);
        return contents.getOrDefault(cell, "");
    }

    private static long parseNumber(String cell, String input) {
        try {
            return Long.parseLong(input);
        } catch (NumberFormatException notANumber) {
            throw new IllegalArgumentException(cell + " needs a whole number, not " + input);
        }
    }

    private static void requireCellName(String cell) {
        if (cell == null || !CELL_NAME.matcher(cell).matches()) {
            throw new IllegalArgumentException("A cell name is capital letters and a row from 1, such as A1, not " + cell);
        }
    }
}
