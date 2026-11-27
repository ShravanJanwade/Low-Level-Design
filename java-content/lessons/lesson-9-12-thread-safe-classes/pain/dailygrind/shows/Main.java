package dailygrind.shows;

/** The till and the website sell seats for two shows. */
public class Main {
    public static void main(String[] args) {
        BoxOffice boxOffice = new BoxOffice("jazz", "poetry");
        Till till = new Till(boxOffice);
        WebShop web = new WebShop(boxOffice);
        String ben = "ben@mail.test";

        System.out.println("Till, jazz seat 1 for Ana: " + till.sell("jazz", 1, "Ana"));
        System.out.println("Web, jazz seat 1 for Ben: " + web.order("jazz", 1, ben));
        System.out.println("Web, poetry seat 1 for Ben: " + web.order("poetry", 1, ben));
        String holder = boxOffice.holderOf("jazz", 1).orElse("no one");
        System.out.println("Jazz seat 1 belongs to " + holder);
    }
}
