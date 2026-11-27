package dailygrind.orders;

/** Places two orders and prints the day's report. */
public class Main {
    public static void main(String[] args) {
        SqlOrderDatabase database = new SqlOrderDatabase("jdbc:mysql://grind-db/cafe");
        OrderService orders = new OrderService(database);
        DailyReport report = new DailyReport(database);

        orders.placeOrder("latte", 450);
        orders.placeOrder("mocha", 500);
        System.out.println(report.orderCount() + " orders, " + report.totalCents() + " cents");
    }
}
