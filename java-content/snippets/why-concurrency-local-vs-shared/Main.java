public class Main {
    static class Counter {
        private int count;

        synchronized void add() {
            count++;
        }

        synchronized int count() {
            return count;
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Counter shared = new Counter();
        int[] perTill = new int[2];
        Thread[] tills = new Thread[2];
        for (int t = 0; t < tills.length; t++) {
            int slot = t;
            tills[t] =
                    new Thread(
                            () -> {
                                int sales = 0;
                                for (int i = 0; i < 1000; i++) {
                                    sales++;
                                    shared.add();
                                }
                                perTill[slot] = sales;
                            });
            tills[t].start();
        }
        for (Thread till : tills) {
            till.join();
        }
        System.out.println(perTill[0] + " " + perTill[1]);
        System.out.println(shared.count());
    }
}
