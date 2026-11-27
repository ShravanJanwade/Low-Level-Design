public class Main {
    public static void main(String[] args) throws InterruptedException {
        Runnable brew = () -> System.out.println("brewing on " + Thread.currentThread().getName());
        Thread barista = new Thread(brew, "barista");

        barista.run();
        barista.start();
        barista.join();
        System.out.println("done on " + Thread.currentThread().getName());
    }
}
