package dailygrind.prices;

import java.util.List;

/** Queues tonight's price changes, runs them at opening, then runs, undoes and redoes happy hour. */
public class Main {
    public static void main(String[] args) {
        PriceBoard board = new PriceBoard();
        board.set("Latte", 450);
        board.set("Mocha", 475);
        BoardEditor editor = new BoardEditor();

        editor.queue(new SetPrice(board, "Latte", 500));
        editor.queue(new SetPrice(board, "Chai", 400));
        System.out.println("Queued: " + editor.queued());
        editor.runQueued();
        System.out.println("Opening: " + board);
        editor.undo();
        System.out.println("Undo: " + board);

        Command happyHour = new MacroCommand("happy hour",
                List.of(new SetPrice(board, "Latte", 350), new SetPrice(board, "Mocha", 375)));
        editor.run(happyHour);
        System.out.println("Happy hour: " + board);
        editor.undo();
        System.out.println("Undo: " + board);
        editor.redo();
        System.out.println("Redo: " + board);
        System.out.println("Log: " + editor.log());
    }
}
