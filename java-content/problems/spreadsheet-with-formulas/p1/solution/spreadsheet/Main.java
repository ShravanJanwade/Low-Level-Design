package spreadsheet;

import spreadsheet.sheet.Spreadsheet;

/** Runs part 1: set whole numbers in cells, read them back, replace one and clear another. */
public final class Main {
    public static void main(String[] args) {
        Spreadsheet sheet = new Spreadsheet();
        sheet.set("A1", "120");
        sheet.set("A2", "-45");
        sheet.set("B1", "7");
        show(sheet, "A1", "A2", "B1", "C9");

        sheet.set("A1", "150");
        sheet.set("B1", "");
        System.out.println("After A1 = 150 and clearing B1:");
        show(sheet, "A1", "B1");
        try {
            sheet.set("A3", "12.5");
        } catch (IllegalArgumentException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
    }

    private static void show(Spreadsheet sheet, String... cells) {
        for (String cell : cells) {
            System.out.println("  " + cell + " = " + sheet.get(cell) + " (contents \"" + sheet.contents(cell) + "\")");
        }
    }
}
