package dailygrind.prices;

/** Runs happy hour through the editor, then tries to undo it. */
public class Main {
    public static void main(String[] args) {
        PriceBoard board = new PriceBoard();
        board.set("Latte", 450);
        board.set("Mocha", 475);
        BoardEditor editor = new BoardEditor(board);

        editor.setPrice("Latte", 500);
        editor.happyHour();
        System.out.println("Happy hour: " + board);
        editor.undo();
        System.out.println("After one undo: " + board);
    }
}
