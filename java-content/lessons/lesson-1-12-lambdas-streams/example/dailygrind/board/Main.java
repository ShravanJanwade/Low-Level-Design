package dailygrind.board;

import java.util.Comparator;
import java.util.List;
import java.util.function.Predicate;

/** Asks the board new questions with lambdas and method references; the board never changes. */
public class Main {
    public static void main(String[] args) {
        OrderBoard board = new OrderBoard(List.of(
                new Order("Ana", "latte", 450, true),
                new Order("Ben", "oat latte", 2_400, false),
                new Order("Chloe", "mocha", 520, false),
                new Order("Dev", "oat cappuccino", 480, true)));

        System.out.println("Unpaid orders: " + board.matching(order -> !order.paid()).size());

        Predicate<Order> oatMilk = order -> order.drink().startsWith("oat");
        System.out.println("Oat-milk orders: " + board.matching(oatMilk).size());

        Comparator<Order> biggestFirst = Comparator.comparingLong(Order::totalCents).reversed();
        System.out.println("Biggest order: " + board.sortedBy(biggestFirst).get(0).customer());
        System.out.println("Still to pay: " + board.unpaidCustomers());

        board.announce(order -> order.customer() + ", your " + order.drink(), System.out::println);
    }
}
