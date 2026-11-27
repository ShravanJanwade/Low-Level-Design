package dailygrind.specials;

import java.util.Map;

/** Maya opens the board on her phone; Sam and the kitchen are locked out until she is done. */
public class Main {
    public static void main(String[] args) {
        Map<String, Long> prices = Map.of("latte", 450L, "scone", 300L);
        SpecialsBoard specials = new SpecialsBoard(new Board(1, prices));

        Board mayas = specials.checkOut("Maya");
        tryToEdit(specials, "Sam");
        tryToEdit(specials, "Kitchen display");
        specials.checkIn("Maya", mayas.withPrice("latte", 475));

        System.out.println("Board: " + specials.current());
    }

    private static void tryToEdit(SpecialsBoard specials, String editor) {
        try {
            specials.checkOut(editor);
        } catch (IllegalStateException busy) {
            System.out.println(editor + ": " + busy.getMessage());
        }
    }
}
