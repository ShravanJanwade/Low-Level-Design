package dailygrind.orders;

/** Runs the same order code on two kinds of storage: the café's database and the stall's memory. */
public class Main {
    public static void main(String[] args) {
        OrderRepository cafeDatabase = new SqlOrderRepository();
        OrderService cafe = new OrderService(cafeDatabase);
        cafe.placeOrder("latte", 450);
        cafe.placeOrder("mocha", 500);
        print("Cafe", new DailyReport(cafeDatabase));

        OrderRepository stallMemory = new InMemoryOrderRepository();
        OrderService stall = new OrderService(stallMemory);
        stall.placeOrder("flat white", 400);
        print("Stall", new DailyReport(stallMemory));
    }

    private static void print(String place, DailyReport report) {
        System.out.println(place + " orders: " + report.orderCount() + ", total " + report.totalCents() + " cents");
    }
}
