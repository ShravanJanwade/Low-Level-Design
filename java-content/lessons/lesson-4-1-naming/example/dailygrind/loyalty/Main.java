package dailygrind.loyalty;

/** Ana buys three lattes with her student discount, then eight more at full price. */
public class Main {
    public static void main(String[] args) {
        LoyaltyCard anasCard = new LoyaltyCard("Ana");
        Till till = new Till();
        Receipt receipt = new Receipt();
        System.out.println(receipt.footer(anasCard, till.ringUpStudentLattes(anasCard, 3)));
        System.out.println(receipt.footer(anasCard, till.ringUpLattes(anasCard, 8)));
        System.out.println("free drink waiting: " + anasCard.hasFreeDrink());
    }
}
