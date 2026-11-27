package dailygrind.board;

import java.util.List;

/** Prints three views of the morning's orders, each built by its own hand-written loop. */
public class Main {
    public static void main(String[] args) {
        OrderBoard board = new OrderBoard(List.of(
                new Order("Ana", "latte", 450, true),
                new Order("Ben", "oat latte", 2_400, false),
                new Order("Chloe", "mocha", 520, false)));
        System.out.println("Unpaid orders: " + board.unpaid().size());
        System.out.println("Large orders: " + board.largeOrders().size());
        System.out.println("Biggest order: " + board.biggestFirst().get(0).customer());
    }
}
