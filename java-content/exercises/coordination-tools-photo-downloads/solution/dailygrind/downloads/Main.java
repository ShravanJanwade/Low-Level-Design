package dailygrind.downloads;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/** Four menu photos start downloading through a two-slot downloader, and a fifth asks for a slot. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        CountDownLatch serverBusy = new CountDownLatch(1);
        PhotoServer server =
                name -> {
                    if (!name.equals("cake.jpg")) {
                        awaitQuietly(serverBusy); // the big photos take a while
                    }
                    return ("photo:" + name).getBytes(StandardCharsets.UTF_8);
                };
        PhotoDownloader downloader = new PhotoDownloader(server, 2);

        List<Thread> downloads = new ArrayList<>();
        for (String name : List.of("latte.jpg", "mocha.jpg", "tea.jpg", "chai.jpg")) {
            downloads.add(startDaemon(() -> downloadQuietly(downloader, name)));
        }
        waitForBusySlots(downloader);
        System.out.println("Free slots with four downloads started: " + downloader.freeSlots());
        boolean fifth = downloader.tryDownload("cake.jpg", 10, TimeUnit.MILLISECONDS).isPresent();
        System.out.println("A fifth download gets a slot within 10 ms: " + fifth);

        serverBusy.countDown();
        for (Thread download : downloads) {
            download.join(5_000);
        }
        System.out.println("Free slots once they finish: " + downloader.freeSlots());
    }

    /** Waits up to a second for every slot to be taken. */
    private static void waitForBusySlots(PhotoDownloader downloader) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(1);
        while (downloader.freeSlots() > 0 && System.nanoTime() < deadline) {
            Thread.sleep(1);
        }
    }

    private static Thread startDaemon(Runnable work) {
        Thread thread = new Thread(work);
        thread.setDaemon(true);
        thread.start();
        return thread;
    }

    private static void downloadQuietly(PhotoDownloader downloader, String name) {
        try {
            downloader.download(name);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private static void awaitQuietly(CountDownLatch latch) {
        try {
            latch.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
