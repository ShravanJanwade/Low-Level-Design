package dailygrind.ordering;

/** Takes two drinks the only way OrderTaker knows: three strings and a number per drink. */
public class Main {
    public static void main(String[] args) {
        OrderTaker taker = new OrderTaker();
        taker.add("latte", "MEDIUM", 380);
        taker.add("mocha", "SMALL", 420);
        System.out.println(taker.sizeOf(0) + " " + taker.drinkOf(0));
        System.out.println("Total: " + taker.totalCents());
    }
}
