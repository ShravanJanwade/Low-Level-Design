package dailygrind.counter;

import java.util.List;

/** Rings up three counter orders and quotes one phone order. */
public class Main {
    public static void main(String[] args) {
        Till till = new Till();
        PhoneOrders phone = new PhoneOrders();
        List<String> oatAndEspresso = List.of("LATTE+OAT", "ESPRESSO");
        List<String> threeDrinks = List.of("LATTE", "LATTE", "ESPRESSO");
        System.out.println("oat latte and espresso: " + till.total(oatAndEspresso, false));
        System.out.println("member, three drinks: " + till.total(threeDrinks, true));
        System.out.println("chai, not on the menu: " + till.total(List.of("CHAI"), false));
        System.out.println("phone quote: " + phone.quote(oatAndEspresso, false));
    }
}
