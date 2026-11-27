package dailygrind.raffle;

import java.util.List;

/** The demo. The winner and today's date change on every run, so it can only print vague facts. */
public class Main {
    public static void main(String[] args) {
        Raffle raffle = new Raffle();
        List<String> members = List.of("Maya", "Sam", "Ada", "Ben");

        Voucher voucher = raffle.draw(members);
        System.out.println("Someone won: " + members.contains(voucher.winner()));
        System.out.println("Redeem now: " + raffle.redeem(voucher.code()));
        System.out.println("Redeem again: " + raffle.redeem(voucher.code()));
    }
}
