package dailygrind.shows;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;

/** Four tills ask for the same seat chart at the same moment; it is drawn once. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        SeatCharts charts = new SeatCharts();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> tills = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            Thread till = new Thread(() -> askForJazz(charts, start));
            till.start();
            tills.add(till);
        }
        start.countDown();
        for (Thread till : tills) {
            till.join();
        }

        System.out.println(charts.chartFor("jazz"));
        System.out.println("Charts drawn after four tills asked at once: " + charts.drawn());
        System.out.println(FloorPlan.instance().describe());
        boolean same = FloorPlan.instance() == FloorPlan.instance();
        System.out.println("Same floor plan every time: " + same);
    }

    private static void askForJazz(SeatCharts charts, CountDownLatch start) {
        try {
            start.await();
            charts.chartFor("jazz");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
