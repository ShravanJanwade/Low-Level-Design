package dailygrind.receipts;

import java.util.List;

/** Ana's order: the screen shows a total, the till checks out, and the archive files one copy. */
public class Main {
    public static void main(String[] args) {
        BillCalculator calculator = new BillCalculator();
        ReceiptArchive archive = new ReceiptArchive();
        Till till = new Till(calculator, new ReceiptFormatter(), archive);
        List<OrderLine> order = List.of(new OrderLine("latte", 450, 2), new OrderLine("croissant", 325, 1));

        System.out.println("kiosk screen: " + calculator.bill(order).totalCents() + " cents");
        System.out.print(till.checkout(41, order));
        System.out.println("receipts filed: " + archive.size());
    }
}
