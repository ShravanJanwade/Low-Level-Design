package spreadsheet;

import java.util.ArrayList;
import java.util.List;
import spreadsheet.exception.CycleException;
import spreadsheet.exception.FormulaException;
import spreadsheet.sheet.Spreadsheet;

/** Runs every part: numbers and formulas, then recalculation of only what depends on a change. */
public final class Main {
    public static void main(String[] args) {
        List<String> evaluated = new ArrayList<>();
        Spreadsheet sheet = new Spreadsheet(evaluated::add);
        set(sheet, evaluated, "A1", "10");
        set(sheet, evaluated, "A2", "20");
        set(sheet, evaluated, "B1", "=A1+A2");
        set(sheet, evaluated, "B2", "=A1+5");
        set(sheet, evaluated, "C1", "=B1+B2-A2");
        set(sheet, evaluated, "D1", "=A2+1");
        show(sheet, "B1", "B2", "C1", "D1");

        set(sheet, evaluated, "A1", "100");
        show(sheet, "B1", "B2", "C1", "D1");
        evaluated.clear();
        sheet.get("C1");
        System.out.println("Reading C1 evaluated " + evaluated.size() + " formulas");

        for (String bad : List.of("=C1+1", "=A1+")) {
            try {
                set(sheet, evaluated, "A1", bad);
            } catch (CycleException | FormulaException refused) {
                System.out.println("Refused: " + refused.getMessage() + "; A1 is still " + sheet.contents("A1"));
            }
        }
    }

    private static void set(Spreadsheet sheet, List<String> evaluated, String cell, String input) {
        evaluated.clear();
        sheet.set(cell, input);
        System.out.println(cell + " = " + input + (evaluated.isEmpty() ? "" : ", evaluated " + evaluated));
    }

    private static void show(Spreadsheet sheet, String... cells) {
        StringBuilder line = new StringBuilder(" ");
        for (String cell : cells) {
            line.append(' ').append(cell).append('=').append(sheet.get(cell));
        }
        System.out.println(line);
    }
}
