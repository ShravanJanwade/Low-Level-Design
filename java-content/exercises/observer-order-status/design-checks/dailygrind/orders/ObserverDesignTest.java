package dailygrind.orders;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.Arrays;
import java.util.Collection;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class ObserverDesignTest {
    @Test
    @DisplayName("Order keeps its listeners in a collection of OrderListener")
    void orderHoldsListeners() {
        boolean holdsListeners = Arrays.stream(Order.class.getDeclaredFields()).anyMatch(ObserverDesignTest::isListenerCollection);
        assertTrue(holdsListeners, "Give Order a field such as Set<OrderListener> listeners to remember who subscribed");
    }

    @Test
    @DisplayName("Order depends on the OrderListener interface, not on the screens")
    void orderIgnoresTheScreens() {
        noClasses()
                .that().haveSimpleName("Order")
                .should().dependOnClassesThat().implement(OrderListener.class)
                .because("the order should work with any listener, including ones written later")
                .check(classes());
    }

    @Test
    @DisplayName("The kitchen screen and the customer app know nothing about each other")
    void screensAreIndependent() {
        noClasses()
                .that().haveSimpleName("KitchenScreen")
                .should().dependOnClassesThat().haveSimpleName("CustomerApp")
                .check(classes());
        noClasses()
                .that().haveSimpleName("CustomerApp")
                .should().dependOnClassesThat().haveSimpleName("KitchenScreen")
                .check(classes());
    }

    private static boolean isListenerCollection(Field field) {
        if (!Collection.class.isAssignableFrom(field.getType())) {
            return false;
        }
        Type type = field.getGenericType();
        return type instanceof ParameterizedType parameterized
                && parameterized.getActualTypeArguments()[0] == OrderListener.class;
    }

    private static JavaClasses classes() {
        return new ClassFileImporter().importPackagesOf(Order.class);
    }
}
