package dailygrind.till;

/** Does all the work for orders, using data it pulls out of Order and OrderLine. */
public class OrderManager {
    public void addLine(Order order, MenuItem item, Size size) {
        OrderLine line = new OrderLine();
        line.setItem(item);
        line.setSize(size);
        order.getLines().add(line);
    }

    public long lineTotal(OrderLine line) {
        return line.getItem().basePriceCents() + line.getSize().extraCents();
    }

    public long orderTotal(Order order) {
        long total = 0;
        for (OrderLine line : order.getLines()) {
            total += lineTotal(line);
        }
        if (order.getLines().size() >= 5) {
            total = total * 90 / 100;
        }
        return total;
    }
}
