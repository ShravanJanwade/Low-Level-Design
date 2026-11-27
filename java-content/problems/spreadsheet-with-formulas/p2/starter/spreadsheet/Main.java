package spreadsheet;

import spreadsheet.exception.FormulaException;
import spreadsheet.sheet.Spreadsheet;

/** Runs parts 1 and 2: numbers in cells, then formulas that follow the cells they read. */
public final class Main {
    public static void main(String[] args) {
        Spreadsheet sheet = new Spreadsheet();
        sheet.set("A1", "120");
        sheet.set("A2", "45");
        sheet.set("A3", "=A1+A2");
        sheet.set("A4", "=A3-100+B9");
        show(sheet, "A1", "A2", "A3", "A4");

        sheet.set("A1", "200");
        sheet.set("B9", "5");
        System.out.println("After A1 = 200 and B9 = 5:");
        show(sheet, "A3", "A4");
        try {
            sheet.set("A5", "=A1+");
        } catch (FormulaException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
    }

    private static void show(Spreadsheet sheet, String... cells) {
        for (String cell : cells) {
            System.out.println("  " + cell + " = " + sheet.get(cell) + " (contents \"" + sheet.contents(cell) + "\")");
        }
    }
}
