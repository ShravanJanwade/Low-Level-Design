package dailygrind.board;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicReference;

/** The board redraws on its own thread; main waits for the first frame, then stops it. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        AtomicReference<String> firstFrame = new AtomicReference<>();
        CountDownLatch drawn = new CountDownLatch(1);
        Display screen =
                frame -> {
                    firstFrame.compareAndSet(null, frame);
                    drawn.countDown();
                };
        BoardRefresher board = new BoardRefresher(screen, new BoardSettings("Ready for pickup", 3));
        Thread boardThread = new Thread(board, "board");
        boardThread.setDaemon(true);
        boardThread.start();

        drawn.await();
        board.stop();
        boardThread.join(1_000);
        System.out.println("First frame: " + firstFrame.get());
        System.out.println("Board thread stopped: " + !boardThread.isAlive());
    }
}
