package dailygrind.orders;

/** Ben repeats Monday's paid order on Tuesday and asks for three lattes. Watch Monday. */
public class Main {
    public static void main(String[] args) {
        Order monday = new Order();
        monday.getLines().add(new OrderLine("latte", 1, 450));
        monday.setStatus(OrderStatus.PAID);

        Order tuesday = new Reorder().repeat(monday);
        tuesday.getLines().get(0).setQuantity(3);
        System.out.println("Tuesday: " + tuesday.totalCents() + " cents");
        System.out.println("Monday, paid 450: " + monday.totalCents() + " cents");

        monday.setStatus(OrderStatus.OPEN);
        System.out.println("Monday's status: " + monday.getStatus());
    }
}
