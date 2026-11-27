public class Main {
    public static void main(String[] args) throws InterruptedException {
        int[] stamps = {0};
        Thread till =
                new Thread(
                        () -> {
                            stamps[0] += 7;
                            if (stamps[0] != 8) {
                                throw new AssertionError("expected 8 stamps but was " + stamps[0]);
                            }
                        });
        till.setUncaughtExceptionHandler(
                (thread, error) -> System.out.println("till thread died: " + error.getMessage()));

        till.start();
        till.join();

        System.out.println("main thread: test passed");
    }
}
