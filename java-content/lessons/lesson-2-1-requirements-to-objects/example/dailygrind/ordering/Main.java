package dailygrind.ordering;

/** Ana orders a medium oat latte and a large mocha; the barista marks the order ready. */
public class Main {
    public static void main(String[] args) {
        MenuItem latte = new MenuItem("latte", 380);
        MenuItem mocha = new MenuItem("mocha", 420);

        Order order = new Order("Ana");
        order.add(latte, Size.MEDIUM, true);
        order.add(mocha, Size.LARGE, false);
        for (OrderLine line : order.lines()) {
            System.out.println(describe(line) + ": " + line.priceCents());
        }
        System.out.println("Total for " + order.customerName() + ": " + order.totalCents());

        order.markReady();
        System.out.println("Ready: " + order.isReady());
    }

    private static String describe(OrderLine line) {
        String milk = line.oatMilk() ? " with oat milk" : "";
        return line.size() + " " + line.item().name() + milk;
    }
}
