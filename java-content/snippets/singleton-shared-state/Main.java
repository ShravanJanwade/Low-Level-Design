/** Two parts of a program each ask for the order-number singleton. */
public class Main {
    static final class OrderNumbers {
        private static final OrderNumbers INSTANCE = new OrderNumbers();

        private int last;

        private OrderNumbers() {}

        static OrderNumbers getInstance() {
            return INSTANCE;
        }

        int next() {
            last++;
            return last;
        }
    }

    public static void main(String[] args) {
        OrderNumbers register = OrderNumbers.getInstance();
        System.out.println(register.next());
        System.out.println(register.next());
        OrderNumbers kiosk = OrderNumbers.getInstance();
        System.out.println(kiosk.next());
        System.out.println(register == kiosk);
    }
}
