package dailygrind.kitchen;

/** Makes the drinks and moves orders along the bar by setting their status directly. */
public class Barista {
    public void make(Order order) {
        order.setStatus(OrderStatus.BREWING);
        order.setStatus(OrderStatus.READY);
    }
}
