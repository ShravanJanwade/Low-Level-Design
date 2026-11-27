package dailygrind.catering;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Catering orders")
class CateringOrderTest {
    private static CateringOrder teamBreakfast() {
        return new CateringOrder(
                "Team breakfast",
                10,
                List.of(new CateringLine("croissants", 10), new CateringLine("coffees", 10)));
    }

    @Test
    @DisplayName("a summary lists the title, the headcount and every line")
    void summary() {
        assertEquals("Team breakfast for 10: 10 croissants, 10 coffees", teamBreakfast().summary());
    }

    @Test
    @DisplayName("a package copy starts with the package's lines")
    void packageCopy() {
        CateringPackages packages = new CateringPackages();
        packages.add(teamBreakfast());

        assertEquals(teamBreakfast().summary(), packages.copyOf("Team breakfast").summary());
    }

    @Test
    @DisplayName("an event planned from a package leaves the package alone")
    void packageIsSeparate() {
        CateringPackages packages = new CateringPackages();
        packages.add(teamBreakfast());

        packages.copyOf("Team breakfast").line("croissants").setQuantity(30);

        assertEquals(10, packages.copyOf("Team breakfast").line("croissants").quantity());
    }

    @Test
    @DisplayName("next week's standing order can change without touching last week's")
    void standingOrderIsSeparate() {
        CateringOrder lastWeek = teamBreakfast();

        CateringOrder nextWeek = new StandingOrders().repeat(lastWeek);
        nextWeek.line("coffees").setQuantity(12);

        assertEquals(10, lastWeek.line("coffees").quantity());
    }

    @Test
    @DisplayName("package copies and standing orders keep the dietary notes")
    void notesAreCopied() {
        CateringOrder breakfast = teamBreakfast();
        breakfast.addNote("2 vegan");
        CateringPackages packages = new CateringPackages();
        packages.add(breakfast);

        assertEquals(List.of("2 vegan"), packages.copyOf("Team breakfast").notes());
        assertEquals(List.of("2 vegan"), new StandingOrders().repeat(breakfast).notes());
    }
}
