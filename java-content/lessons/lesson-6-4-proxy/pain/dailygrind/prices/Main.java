package dailygrind.prices;

import java.util.Map;

/** The board and the till each keep their own saved prices, so the same price is fetched twice. */
public class Main {
    public static void main(String[] args) {
        SupplierPriceService supplier = new SupplierPriceService(Map.of("latte", 450L, "mocha", 480L));
        MenuBoard board = new MenuBoard(supplier);
        Till till = new Till(supplier);

        System.out.println(board.line("latte"));
        System.out.println(board.line("latte"));
        System.out.println("rang up " + till.ring("latte"));
        System.out.println("supplier calls: " + supplier.calls());
    }
}
