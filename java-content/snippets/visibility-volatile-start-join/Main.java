public class Main {
    private static int orders = 1;
    private static boolean ready;

    public static void main(String[] args) throws InterruptedException {
        Thread barista =
                new Thread(
                        () -> {
                            System.out.println("barista sees " + orders);
                            orders = 42;
                            ready = true;
                        });
        orders = 7;
        barista.start();
        barista.join();
        System.out.println("main sees " + orders + ", ready " + ready);
    }
}
