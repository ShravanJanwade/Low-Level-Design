public class Main {
    static final class Counter {
        private int count;

        void add() {
            count++;
        }

        int count() {
            return count;
        }
    }

    static final class Till {
        private final Counter sales;

        Till(Counter sales) {
            this.sales = sales;
        }

        Till() {
            this(new Counter());
        }

        void sell() {
            sales.add();
        }

        int salesSeen() {
            return sales.count();
        }
    }

    public static void main(String[] args) {
        Counter shared = new Counter();
        Till front = new Till(shared);
        Till kiosk = new Till(shared);
        Till patio = new Till();

        front.sell();
        kiosk.sell();
        kiosk.sell();
        patio.sell();

        System.out.println(front.salesSeen() + " " + kiosk.salesSeen() + " " + patio.salesSeen());
    }
}
