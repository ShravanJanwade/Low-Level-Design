package dailygrind.orders;

/** Constant-specific bodies behave like the switch version, with one surprise about getClass. */
public class Main {
    public static void main(String[] args) {
        System.out.println(OrderStatus.PLACED.allowedNext());
        System.out.println(OrderStatus.PAID.canMoveTo(OrderStatus.COLLECTED));
        System.out.println(OrderStatus.READY.getClass() == OrderStatus.class);
        System.out.println(OrderStatus.READY.getDeclaringClass() == OrderStatus.class);
    }
}
