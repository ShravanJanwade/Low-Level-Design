package dailygrind.orders;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class EventDesignTest {
    private final JavaClasses classes = new ClassFileImporter().importPackagesOf(Cafe.class);

    @Test
    @DisplayName("OrderService depends on neither KitchenQueue nor LoyaltyStamps")
    void serviceKnowsNoListener() {
        noClasses()
                .that().haveSimpleName("OrderService")
                .should().dependOnClassesThat().haveSimpleName("KitchenQueue")
                .orShould().dependOnClassesThat().haveSimpleName("LoyaltyStamps")
                .because("the service announces OrderPlaced and lets the listeners react")
                .check(classes);
    }

    @Test
    @DisplayName("OrderService publishes through the EventBus")
    void servicePublishes() {
        classes()
                .that().haveSimpleName("OrderService")
                .should().dependOnClassesThat().haveSimpleName("EventBus")
                .because("placeOrder should publish an OrderPlaced event on the bus")
                .check(classes);
    }

    @Test
    @DisplayName("KitchenQueue and LoyaltyStamps never call OrderService")
    void listenersKnowNoService() {
        noClasses()
                .that().haveSimpleName("KitchenQueue")
                .or().haveSimpleName("LoyaltyStamps")
                .should().dependOnClassesThat().haveSimpleName("OrderService")
                .because("listeners know only the event, not who published it")
                .check(classes);
    }
}
