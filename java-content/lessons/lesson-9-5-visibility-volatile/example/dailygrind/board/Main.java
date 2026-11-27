package dailygrind.board;

import java.util.concurrent.TimeUnit;

/** Main changes the board's settings and then stops it, while the board redraws on its own thread. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        LatestScreen screen = new LatestScreen();
        BoardRefresher board = new BoardRefresher(screen, new BoardSettings("Ready for pickup", 3));
        Thread boardThread = new Thread(board, "board");
        boardThread.start();

        screen.awaitTitle("Ready for pickup");
        System.out.println("Showing: " + screen.latest());
        board.apply(new BoardSettings("Last orders", 5));
        screen.awaitTitle("Last orders");
        System.out.println("Showing: " + screen.latest());

        board.stop();
        boardThread.join(TimeUnit.SECONDS.toMillis(5));
        System.out.println("Board thread stopped: " + !boardThread.isAlive());
    }
}
