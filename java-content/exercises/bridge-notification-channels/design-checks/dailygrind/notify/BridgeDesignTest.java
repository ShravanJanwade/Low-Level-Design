package dailygrind.notify;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class BridgeDesignTest {
    private static final List<String> PAIR_CLASSES = List.of("OrderReadyEmail", "OrderReadySms", "PromoEmail", "PromoSms");

    @Test
    @DisplayName("Notification is an abstract class, not an interface")
    void notificationIsAbstractClass() {
        assertFalse(Notification.class.isInterface(), "Turn Notification into an abstract class so it can hold the channel");
        assertTrue(Modifier.isAbstract(Notification.class.getModifiers()), "Make Notification abstract");
    }

    @Test
    @DisplayName("Notification holds its Channel in a private final field")
    void notificationHoldsAChannel() {
        boolean holdsChannel = Arrays.stream(Notification.class.getDeclaredFields())
                .filter(field -> field.getType() == Channel.class)
                .map(Field::getModifiers)
                .anyMatch(modifiers -> Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers));
        assertTrue(holdsChannel, "Give Notification a private final Channel field: that field is the bridge");
    }

    @Test
    @DisplayName("Notification types depend on the Channel interface, not on concrete channels")
    void notificationsDependOnTheInterface() {
        noClasses()
                .that().areAssignableTo(Notification.class)
                .should().dependOnClassesThat().implement(Channel.class)
                .because("a notification should work with every channel, including ones written later")
                .check(classes());
    }

    @Test
    @DisplayName("Channels know nothing about notification types")
    void channelsIgnoreNotifications() {
        noClasses()
                .that().implement(Channel.class)
                .should().dependOnClassesThat().areAssignableTo(Notification.class)
                .because("a channel only delivers a recipient, a subject and a body")
                .check(classes());
    }

    @Test
    @DisplayName("The four type-and-channel classes are gone")
    void pairClassesAreGone() {
        for (String name : PAIR_CLASSES) {
            assertFalse(exists("dailygrind.notify." + name), "Delete " + name + ": its type and its channel now live in separate classes");
        }
    }

    private static JavaClasses classes() {
        return new ClassFileImporter().importPackagesOf(Notification.class);
    }

    private static boolean exists(String className) {
        try {
            Class.forName(className);
            return true;
        } catch (ClassNotFoundException e) {
            return false;
        }
    }
}
