package dailygrind.payments;

/** Takes a card payment and a wallet payment, then refunds each one. */
public class Main {
    public static void main(String[] args) {
        PaymentDesk cards = new PaymentDesk(new CardProvider());
        String cardCharge = cards.pay("4000123412341234", 450);
        System.out.println(cardCharge);
        System.out.println(cards.refund(cardCharge, 450));

        PaymentDesk wallets = new PaymentDesk(new WalletProvider());
        String walletCharge = wallets.pay("W12345678", 450);
        System.out.println(walletCharge);
        System.out.println(wallets.refund(walletCharge, 450));
    }
}
