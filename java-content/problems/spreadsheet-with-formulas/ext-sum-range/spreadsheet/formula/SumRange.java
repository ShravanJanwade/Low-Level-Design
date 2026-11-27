package spreadsheet.formula;

import java.util.Collections;
import java.util.Set;
import java.util.TreeSet;
import java.util.function.ToLongFunction;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** SUM(A1:B3): the total of every cell in a rectangle, listed one by one as the cells it reads. */
public record SumRange(String from, String to) implements Expression {
    private static final Pattern PARTS = Pattern.compile("([A-Z]+)([1-9][0-9]*)");

    public SumRange {
        CellRef.requireCellName(from);
        CellRef.requireCellName(to);
    }

    @Override
    public long evaluate(ToLongFunction<String> cellValues) {
        return references().stream().mapToLong(cellValues).sum();
    }

    @Override
    public Set<String> references() {
        int[] a = columnAndRow(from);
        int[] b = columnAndRow(to);
        Set<String> cells = new TreeSet<>();
        for (int column = Math.min(a[0], b[0]); column <= Math.max(a[0], b[0]); column++) {
            for (int row = Math.min(a[1], b[1]); row <= Math.max(a[1], b[1]); row++) {
                cells.add(letters(column) + row);
            }
        }
        return Collections.unmodifiableSet(cells);
    }

    /** A1 is column 1, row 1; Z1 is column 26; AA1 is column 27. */
    private static int[] columnAndRow(String cell) {
        Matcher parts = PARTS.matcher(cell);
        parts.matches();
        int column = 0;
        for (char letter : parts.group(1).toCharArray()) {
            column = column * 26 + (letter - 'A' + 1);
        }
        return new int[] {column, Integer.parseInt(parts.group(2))};
    }

    private static String letters(int column) {
        StringBuilder name = new StringBuilder();
        for (int left = column; left > 0; left = (left - 1) / 26) {
            name.insert(0, (char) ('A' + (left - 1) % 26));
        }
        return name.toString();
    }
}
