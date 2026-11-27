package dailygrind.espresso;

/** Runs the monitor for a moment, then asks it to stop, as the café does at closing time. */
public class Main {
    private static final long RUN_MILLIS = 300;
    private static final long PATIENCE_MILLIS = 1_000;

    public static void main(String[] args) throws InterruptedException {
        TemperatureMonitor monitor = new TemperatureMonitor(new BoilerSensor());
        Thread worker = new Thread(monitor, "temperature");
        worker.setDaemon(true);
        worker.start();

        Thread.sleep(RUN_MILLIS);
        monitor.stop();
        worker.join(PATIENCE_MILLIS);

        System.out.println("Worker stopped within a second of stop(): " + !worker.isAlive());
        System.out.println(
                "Highest temperature: "
                        + monitor.summary()
                                .map(s -> s.highestCelsius() + " degrees Celsius")
                                .orElse("no summary, the worker is still running"));
    }
}
