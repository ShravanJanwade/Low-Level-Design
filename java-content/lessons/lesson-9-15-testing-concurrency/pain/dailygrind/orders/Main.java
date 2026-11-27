package dailygrind.orders;

/** One till takes three orders. Every number is different, so all looks well. */
public class Main {
    public static void main(String[] args) {
        OrderNumbers numbers = new OrderNumbers();

        for (int order = 1; order <= 3; order++) {
            System.out.println("Order for table " + order + " gets number " + numbers.next());
        }
    }
}
