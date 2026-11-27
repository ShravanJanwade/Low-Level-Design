package dailygrind.catering;

import java.util.List;

/** Plans an offsite from a copy of the Team breakfast package; the package stays as it was. */
public class Main {
    public static void main(String[] args) {
        CateringOrder breakfast =
                new CateringOrder(
                        "Team breakfast",
                        10,
                        List.of(new CateringLine("croissants", 10), new CateringLine("coffees", 10)));
        CateringPackages packages = new CateringPackages();
        packages.add(breakfast);

        CateringOrder offsite = packages.copyOf("Team breakfast");
        offsite.setTitle("Northwind offsite");
        offsite.setHeadcount(30);
        offsite.line("croissants").setQuantity(30);

        System.out.println(offsite.summary());
        System.out.println(packages.copyOf("Team breakfast").summary());
        System.out.println(offsite.line("coffees") == breakfast.line("coffees"));
    }
}
