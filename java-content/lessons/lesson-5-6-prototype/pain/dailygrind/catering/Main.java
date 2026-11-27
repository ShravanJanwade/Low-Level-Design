package dailygrind.catering;

import java.util.List;

/** Plans an offsite from the Team breakfast package, then prints the offsite and the package. */
public class Main {
    public static void main(String[] args) {
        CateringPackages packages = new CateringPackages();
        List<CateringLine> breakfast =
                List.of(new CateringLine("croissants", 10), new CateringLine("coffees", 10));
        packages.add(new CateringOrder("Team breakfast", 10, breakfast));

        CateringOrder offsite = packages.copyOf("Team breakfast");
        offsite.setTitle("Northwind offsite");
        offsite.setHeadcount(30);
        offsite.line("croissants").setQuantity(30);

        System.out.println(offsite.summary());
        System.out.println(packages.copyOf("Team breakfast").summary());
    }
}
