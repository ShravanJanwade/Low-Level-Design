package dailygrind.menu;

import java.util.Map;

/** Two managers raise prices at the same moment, and no raise is lost. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        MenuBoard board = new MenuBoard(new Menu(Map.of("latte", 450L, "mocha", 500L)));
        System.out.println("Before: " + board.current());

        Thread latte = new Thread(() -> raiseOneCentAtATime(board, "latte"));
        Thread mocha = new Thread(() -> raiseOneCentAtATime(board, "mocha"));
        latte.start();
        mocha.start();
        latte.join();
        mocha.join();

        System.out.println("After 200 raises at once: " + board.current());
    }

    private static void raiseOneCentAtATime(MenuBoard board, String item) {
        for (int i = 0; i < 100; i++) {
            board.raise(item, 1);
        }
    }
}
