package dailygrind.terminal;

import java.util.List;

/** Charges three cards and prints each receipt line with what the barista does next. */
public class Main {
    public static void main(String[] args) {
        CardTerminal terminal = new CardTerminal();
        Receipts receipts = new Receipts();
        for (String card : List.of("4111111111111111", "4111111111110000", "4111111111119999")) {
            PaymentResult result = terminal.charge(card, 450);
            String step = result.canBrew() ? "start the drink" : "hold the drink";
            System.out.println(receipts.line(result) + " -> " + step);
        }
    }
}
